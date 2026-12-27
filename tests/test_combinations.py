from cryptanalysis.combinations import ordered_pairs


def test_only_distinct_ordered_pairs_are_allowed_by_default():
    space = {"a": [1], "b": [1]}
    assert len(ordered_pairs(space)) == 2
    assert len(ordered_pairs(space, allow_repeated=False)) == 2
    assert len(ordered_pairs(space, allow_repeated=True)) == 4


def test_five_methods_make_twenty_ordered_distinct_pairs():
    space = {name: [1] for name in "abcde"}
    assert len(ordered_pairs(space)) == 20
