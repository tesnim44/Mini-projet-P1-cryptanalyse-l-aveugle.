from config.alphabets import LATIN
from crypto.vigenere import decrypt, encrypt


def test_vigenere_standard_inverse():
    assert decrypt("LXFOPVEFRNHR", "LEMON", LATIN) == "ATTACKATDAWN"


def test_official_numeric_key_skips_punctuation():
    assert encrypt("AB CD!", (1, 2, 3), LATIN) == "BD FE!"
