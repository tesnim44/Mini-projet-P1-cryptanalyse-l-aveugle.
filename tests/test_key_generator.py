from config.alphabets import ARABIC, LATIN
from cryptanalysis.key_generator import generate


def test_authorized_key_spaces_are_complete_and_limited():
    latin = generate(LATIN)
    arabic = generate(ARABIC)
    assert len(latin["César"]) == 25
    assert len(arabic["César"]) == 35
    assert len(latin["Vigenère"]) == 36
    assert len(latin["Affine"]) == 3 * 26
    assert len(arabic["Affine"]) == 3 * 36
    assert len(latin["Rail Fence"]) == 4
    assert len(latin["Transposition par colonnes"]) == 5 + 23
