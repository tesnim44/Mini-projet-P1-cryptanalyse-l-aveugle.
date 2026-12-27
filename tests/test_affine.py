import pytest

from config.alphabets import LATIN
from crypto.affine import decrypt, encrypt


def test_official_affine_example():
    assert encrypt("AFFINE CIPHER", 5, 8, LATIN) == "IHHWVC SWFRCP"
    assert decrypt("IHHWVC SWFRCP", 5, 8, LATIN) == "AFFINE CIPHER"


def test_invalid_affine_parameter_is_rejected():
    with pytest.raises(ValueError):
        encrypt("ABC", 2, 3, LATIN)
