from functools import lru_cache

from config import settings
from config.alphabets import ARABIC
from core.normalizer import alphabet_of, normalize
from core.text_utils import extract
from cryptanalysis.combinations import ordered_pairs
from cryptanalysis.key_generator import generate
from cryptanalysis.search_engine import search
from language.language_detector import candidates
from language.scoring import load, score_letters
from services.ranking_service import rank
from services.timer import Timer


def analyse(message, limit=settings.TIME_LIMIT, on_progress=None, cancel_event=None):
    timer = Timer(limit)
    text = normalize(message)
    alphabet = alphabet_of(text)
    cipher = extract(text, alphabet)
    if not cipher:
        raise ValueError("Aucune lettre à analyser.")

    if on_progress is not None:
        on_progress(
            {
                "stage": "normalization",
                "alphabet": "arabic" if alphabet == ARABIC else "latin",
                "letter_count": len(cipher),
                "char_count": len(text),
                "elapsed": timer.elapsed(),
            }
        )

    if cancel_event is not None and cancel_event.is_set():
        return {
            "resultats": [],
            "testes": 0,
            "complet": False,
            "annule": True,
            "duree": timer.elapsed(),
            "texte_normalise": text,
        }

    models = {language: load(language) for language in candidates(alphabet)}
    space = generate(alphabet)
    pairs = ordered_pairs(space)
    total_hypotheses = sum(len(space[a]) * len(space[b]) for a, b in pairs)

    if on_progress is not None:
        on_progress(
            {
                "stage": "key_generation",
                "method_counts": {name: len(entries) for name, entries in space.items()},
                "total_pairs": len(pairs),
                "total_hypotheses": total_hypotheses,
                "languages": list(models.keys()),
                "elapsed": timer.elapsed(),
            }
        )

    @lru_cache(maxsize=50_000)
    def score(candidate):
        return max(score_letters(candidate, model) for model in models.values())

    results, tested, complete = search(
        cipher,
        space,
        score,
        timer,
        on_progress=on_progress,
        cancel_event=cancel_event,
    )

    if cancel_event is not None and cancel_event.is_set():
        return {
            "resultats": [],
            "testes": tested,
            "complet": False,
            "annule": True,
            "duree": timer.elapsed(),
            "texte_normalise": text,
        }

    if on_progress is not None:
        on_progress(
            {
                "stage": "candidate_ranking",
                "distinct_candidates": len(results),
                "elapsed": timer.elapsed(),
            }
        )

    ranked = rank(results, text, alphabet, models)
    return {
        "resultats": ranked,
        "testes": tested,
        "total_hypotheses": total_hypotheses,
        "complet": complete,
        "annule": False,
        "duree": timer.elapsed(),
        "texte_normalise": text,
        "alphabet": "arabic" if alphabet == ARABIC else "latin",
        "letter_count": len(cipher),
    }
