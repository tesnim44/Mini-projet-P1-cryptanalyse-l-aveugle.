from itertools import permutations

from config import settings
from crypto import affine, caesar, columnar, rail_fence, vigenere


def _vigenere_keys():
    """Toutes les clés ordonnées de 2 ou 3 décalages distincts dans {1,2,3,4}."""
    return tuple(
        key
        for size in (2, 3)
        for key in permutations(settings.VIGENERE_SHIFTS, size)
    )


def _columnar_permutations(width):
    identity = tuple(range(1, width + 1))
    return tuple(permutation for permutation in permutations(identity) if permutation != identity)


def generate(alphabet):
    """Génère exactement les paramètres autorisés et leurs fonctions inverses."""
    n = len(alphabet)
    return {
        "César": [(f"décalage {shift}", lambda text, shift=shift: caesar.decrypt(text, shift, alphabet)) for shift in range(1, n)],
        "Vigenère": [
            ("[" + ", ".join(map(str, key)) + "]", lambda text, key=key: vigenere.decrypt(text, key, alphabet))
            for key in _vigenere_keys()
        ],
        "Affine": [
            (f"a={a}, b={b}", lambda text, a=a, b=b: affine.decrypt(text, a, b, alphabet))
            for a in settings.AFFINE_MULTIPLIERS
            for b in range(n)
        ],
        "Rail Fence": [
            (f"{rails} rails", lambda text, rails=rails: rail_fence.decrypt(text, rails))
            for rails in settings.RAIL_COUNTS
        ],
        "Transposition par colonnes": [
            ("[" + ", ".join(map(str, permutation)) + "]", lambda text, permutation=permutation: columnar.decrypt(text, permutation))
            for width in settings.COLUMN_WIDTHS
            for permutation in _columnar_permutations(width)
        ],
    }
