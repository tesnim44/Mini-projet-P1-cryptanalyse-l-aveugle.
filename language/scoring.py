"""Scorage linguistique local : fréquences, n-grammes et mots courants."""

import json
import math
import re
from collections import Counter
from pathlib import Path


def load(language):
    return json.loads(
        (Path(__file__).parent.parent / "models" / f"{language}.json").read_text(encoding="utf-8")
    )


def _ngram_score(text, weights, size):
    if len(text) < size:
        return 0.0
    fallback = weights.get("_floor", -3.0)
    return sum(weights.get(text[index : index + size], fallback) for index in range(len(text) - size + 1)) / (len(text) - size + 1)


def _frequency_score(text, frequencies):
    if not text:
        return float("-inf")
    counts = Counter(text)
    observed = {character: count / len(text) for character, count in counts.items()}
    # Similarité cosinus : robuste sur les messages assez courts.
    numerator = sum(observed.get(letter, 0.0) * value for letter, value in frequencies.items())
    observed_norm = math.sqrt(sum(value * value for value in observed.values()))
    model_norm = math.sqrt(sum(value * value for value in frequencies.values()))
    return numerator / (observed_norm * model_norm) if observed_norm and model_norm else 0.0


def score_letters(text, model):
    """Score générique utilisable pendant l'énumération, sans ponctuation."""
    return (
        3.0 * _frequency_score(text, model["frequencies"])
        + 1.2 * _ngram_score(text, model["bigrams"], 2)
        + 2.2 * _ngram_score(text, model["trigrams"], 3)
    )


def word_score(text, words):
    found = re.findall(r"[^\W\d_]+", text.upper(), flags=re.UNICODE)
    total = sum(len(word) for word in found)
    if not total:
        return 0.0
    dictionary = set(words)
    return sum(len(word) for word in found if word in dictionary) / total


def assess(text, models):
    """Retourne langue et score ; les mots départagent les candidats proches."""
    letters_only = "".join(character for character in text if character.isalpha())
    assessments = []
    for language, model in models.items():
        statistical = score_letters(letters_only, model)
        lexical = word_score(text, model["words"])
        assessments.append((language, statistical + 8.0 * lexical, statistical, lexical))
    language, score, statistical, lexical = max(assessments, key=lambda item: item[1])
    return {
        "language": language,
        "score": score,
        "statistical_score": statistical,
        "word_coverage": lexical,
    }
