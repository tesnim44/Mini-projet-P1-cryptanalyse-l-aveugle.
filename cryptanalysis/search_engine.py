import heapq
from time import perf_counter

from cryptanalysis import equivalence
from cryptanalysis.combinations import ordered_pairs
from config import settings


POSITIONAL_METHODS = {"Rail Fence", "Transposition par colonnes"}
_PROGRESS_INTERVAL = 0.08


def _offer(shortlist, score, order, first, first_parameter, inverse_first,
           second, second_parameter, inverse_second):
    """Conserve les meilleures hypothèses sans garder leurs textes complets."""
    item = (
        score,
        order,
        first,
        first_parameter,
        inverse_first,
        second,
        second_parameter,
        inverse_second,
    )
    if len(shortlist) < settings.SHORTLIST_SIZE:
        heapq.heappush(shortlist, item)
    elif score > shortlist[0][0]:
        heapq.heapreplace(shortlist, item)


def _scoring_text(cipher, first, inverse_first, second, inverse_second, intermediate=None):
    """Retourne un extrait clair sûr pour la présélection.

    Une transposition réorganise des positions éloignées : son inverse doit donc
    toujours recevoir le flux entier avant que l'extrait ne soit prélevé.
    """
    if first in POSITIONAL_METHODS:
        # Le premier inverse est une transposition : il a besoin du flux
        # complet produit par le second inverse, même si seul son début sera
        # ensuite évalué.
        if intermediate is None:
            intermediate = inverse_second(cipher)
        return inverse_first(intermediate)[: settings.SCORE_SAMPLE_SIZE]
    if second in POSITIONAL_METHODS:
        # La transposition a déjà été inversée sur tout le texte. César,
        # Vigenère et Affine peuvent ensuite se limiter à son extrait.
        return inverse_first(intermediate[: settings.SCORE_SAMPLE_SIZE])
    excerpt = cipher[: settings.SCORE_SAMPLE_SIZE]
    return inverse_first(inverse_second(excerpt))


def _emit(on_progress, payload):
    if on_progress is not None:
        on_progress(payload)


def _is_cancelled(cancel_event):
    return cancel_event is not None and cancel_event.is_set()


def search(cipher, space, score, timer, on_progress=None, cancel_event=None):
    """Présélectionne puis déchiffre entièrement les meilleures hypothèses.

    Les deux inverses restent appliqués dans l'ordre exact opposé au
    chiffrement. Le score coûteux n'est calculé que sur un extrait borné ; les
    meilleurs candidats sont ensuite reconstruits intégralement avant le
    classement linguistique final.
    """
    pairs = ordered_pairs(space)
    total_pairs = len(pairs)
    total_hypotheses = sum(len(space[first]) * len(space[second]) for first, second in pairs)

    shortlist, tested, order = [], 0, 0
    best_score = None
    last_emit = 0.0
    # La seconde phase doit encore reconstruire et classer les textes complets.
    # On lui réserve la moitié du budget plutôt que de dépasser la limite
    # pendant le classement final.
    shortlist_deadline = timer.limit * 0.50

    for pair_index, (first, second) in enumerate(pairs, start=1):
        # Si le chiffrement est P --first--> I --second--> C, il faut bien
        # appliquer second⁻¹ puis first⁻¹ ici.
        for second_parameter, inverse_second in space[second]:
            if _is_cancelled(cancel_event):
                return {}, tested, False
            if timer.elapsed() >= shortlist_deadline:
                results, _ = _decrypt_shortlist(
                    cipher, shortlist, timer, on_progress=on_progress, cancel_event=cancel_event
                )
                return results, tested, False
            needs_full_intermediate = first in POSITIONAL_METHODS or second in POSITIONAL_METHODS
            intermediate = inverse_second(cipher) if needs_full_intermediate else None
            for first_parameter, inverse_first in space[first]:
                if cancel_event is not None and (tested & 255) == 0 and cancel_event.is_set():
                    return {}, tested, False
                excerpt = _scoring_text(
                    cipher, first, inverse_first, second, inverse_second, intermediate
                )
                candidate_score = score(excerpt)
                tested += 1
                if best_score is None or candidate_score > best_score:
                    best_score = candidate_score
                _offer(
                    shortlist, candidate_score, order, first, first_parameter,
                    inverse_first, second, second_parameter, inverse_second,
                )
                order += 1
            if on_progress is not None:
                now = perf_counter()
                if now - last_emit >= _PROGRESS_INTERVAL:
                    last_emit = now
                    _emit(
                        on_progress,
                        {
                            "stage": "cryptanalysis",
                            "tested": tested,
                            "total_hypotheses": total_hypotheses,
                            "elapsed": timer.elapsed(),
                            "best_score": round(best_score, 4) if best_score is not None else None,
                            "current_pair": f"{first} → {second}",
                            "pair_index": pair_index,
                            "total_pairs": total_pairs,
                            "shortlist_size": len(shortlist),
                        },
                    )
    _emit(
        on_progress,
        {
            "stage": "cryptanalysis",
            "tested": tested,
            "total_hypotheses": total_hypotheses,
            "elapsed": timer.elapsed(),
            "best_score": round(best_score, 4) if best_score is not None else None,
            "current_pair": f"{pairs[-1][0]} → {pairs[-1][1]}" if pairs else "",
            "pair_index": total_pairs,
            "total_pairs": total_pairs,
            "shortlist_size": len(shortlist),
        },
    )
    results, complete = _decrypt_shortlist(
        cipher, shortlist, timer, on_progress=on_progress, cancel_event=cancel_event
    )
    return results, tested, complete


def _decrypt_shortlist(cipher, shortlist, timer, on_progress=None, cancel_event=None):
    """Déchiffre intégralement, puis regroupe les candidats présélectionnés."""
    results = {}
    items = heapq.nlargest(len(shortlist), shortlist, key=lambda item: item[0])
    total = len(items)
    last_emit = 0.0
    for index, (
        candidate_score, _, first, first_parameter, inverse_first,
        second, second_parameter, inverse_second,
    ) in enumerate(items, start=1):
        if _is_cancelled(cancel_event) or timer.expired():
            return results, False
        plain = inverse_first(inverse_second(cipher))
        hypothesis = {
            "premiere_methode": first,
            "premier_parametre": first_parameter,
            "seconde_methode": second,
            "second_parametre": second_parameter,
        }
        equivalence.add(results, plain, candidate_score, hypothesis)
        if on_progress is not None:
            now = perf_counter()
            if index == 1 or index == total or now - last_emit >= _PROGRESS_INTERVAL:
                last_emit = now
                _emit(
                    on_progress,
                    {
                        "stage": "language_evaluation",
                        "shortlist_processed": index,
                        "shortlist_total": total,
                        "distinct_candidates": len(results),
                        "elapsed": timer.elapsed(),
                    },
                )
    return results, True
