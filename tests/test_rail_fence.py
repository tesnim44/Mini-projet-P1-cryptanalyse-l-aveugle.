import pytest

from crypto.rail_fence import decrypt, encrypt


def test_official_rail_fence_example():
    assert encrypt("ABCDEFGHIJ", 3) == "AEIBDFHJCG"
    assert decrypt("AEIBDFHJCG", 3) == "ABCDEFGHIJ"


def test_invalid_rail_count_is_rejected():
    with pytest.raises(ValueError):
        decrypt("ABC", 6)
