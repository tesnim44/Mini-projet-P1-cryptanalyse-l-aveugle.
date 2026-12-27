from itertools import product

from config.settings import ALLOW_REPEATED_METHODS


def ordered_pairs(space, allow_repeated=ALLOW_REPEATED_METHODS):
    """Paires de procédés distincts, dans l'ordre du chiffrement."""
    pairs = product(space, repeat=2)
    if not allow_repeated:
        pairs = (pair for pair in pairs if pair[0] != pair[1])
    return sorted(pairs, key=lambda pair: len(space[pair[0]]) * len(space[pair[1]]))
