from config.alphabets import ARABIC, LATIN
from crypto.caesar import decrypt, encrypt


def test_caesar_inverse_latin():
    assert decrypt("KHOOR", 3, LATIN) == "HELLO"
    assert decrypt(encrypt("HELLO, 2026!", 3, LATIN), 3, LATIN) == "HELLO, 2026!"


def test_official_arabic_caesar_example():
    assert encrypt("أ ب ت، ى", 2, ARABIC) == "آ ث ج، ب"
