"""Classement de textes distincts et indicateur de confiance interprétable."""

from core.text_utils import rebuild
from config.settings import MIN_CONFIDENT_LETTERS
from language.scoring import assess


LANGUAGE_LABELS = {"french": "Français", "english": "Anglais", "arabic": "Arabe"}


def _confidence(best, second):
    letter_count = sum(character.isalpha() for character in best["texte"])
    if letter_count < MIN_CONFIDENT_LETTERS:
        return (
            "Confiance faible",
            f"Le message ne contient que {letter_count} lettre(s) : il est trop court pour une conclusion fiable.",
        )
    gap = best["score"] - second["score"] if second else best["score"]
    alternatives = len(best["hypotheses"])
    coverage = best["couverture_mots"]
    if coverage >= 0.55 and gap >= 2.0:
        return "Confiance élevée", "Le vocabulaire reconnu et l'écart avec le suivant sont nets."
    if coverage >= 0.25 and gap >= 0.6:
        return "Confiance moyenne", "Le texte est plausible, mais une autre lecture reste possible."
    if alternatives > 1:
        return "Résultat ambigu", "Plusieurs hypothèses cryptographiques mènent au même texte ; l'ordre n'est pas prouvé."
    return "Confiance faible", "Le signal linguistique ne permet pas de distinguer sûrement les meilleurs candidats."


def rank(results, original, alphabet, models, top=8):
    rows = []
    for letters, entry in results.items():
        text = rebuild(original, letters, alphabet)
        assessment = assess(text, models)
        rows.append(
            {
                "texte": text,
                "langue": LANGUAGE_LABELS[assessment["language"]],
                "score": assessment["score"],
                "score_statistique": assessment["statistical_score"],
                "couverture_mots": assessment["word_coverage"],
                "hypotheses": entry["hypotheses"],
                "hypothese_equivalente": len(entry["hypotheses"]) > 1,
            }
        )
    rows.sort(key=lambda row: row["score"], reverse=True)
    if rows:
        confidence, explanation = _confidence(rows[0], rows[1] if len(rows) > 1 else None)
        rows[0]["confiance"] = confidence
        rows[0]["explication_confiance"] = explanation
    return rows[:top]
