from core.normalizer import normalize
from language.scoring import load, word_score


def test_latin_normalization_expands_and_uppercases():
    assert normalize("L'été à l'œuvre : æ") == "L'ETE A L'OEUVRE : AE"


def test_arabic_normalization_keeps_distinct_letters_and_removes_only_marks():
    assert normalize("أـَ إً آُ ة ى") == "أ إ آ ة ى"


def test_arabic_lexicon_uses_the_forms_preserved_by_normalization():
    words = load("arabic")["words"]
    assert "على" in words
    assert "إلى" in words
    assert word_score(normalize("على إلى"), words) == 1.0
