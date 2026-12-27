import pytest

from crypto.columnar import decrypt, encrypt


def test_official_columnar_example_with_uneven_last_row():
    assert encrypt("ABCDEFGHIJ", (3, 1, 2)) == "CFIADGJBEH"
    assert decrypt("CFIADGJBEH", (3, 1, 2)) == "ABCDEFGHIJ"


def test_invalid_columnar_permutation_is_rejected():
    with pytest.raises(ValueError):
        decrypt("ABCD", (1, 1, 2))
