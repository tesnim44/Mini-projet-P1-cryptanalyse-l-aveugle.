"""Chiffrement affine et son inverse."""

from math import gcd


def _validate(a, b, alphabet):
    if a not in (5, 7, 11) or gcd(a, len(alphabet)) != 1:
        raise ValueError("Le multiplicateur affine n'est pas autorisé pour cet alphabet.")
    if not 0 <= b < len(alphabet):
        raise ValueError("Le paramètre affine b est hors de l'intervalle autorisé.")


def encrypt(text, a, b, alphabet):
    _validate(a, b, alphabet)
    positions = {letter: index for index, letter in enumerate(alphabet)}
    return "".join(
        alphabet[(a * positions[letter] + b) % len(alphabet)] if letter in positions else letter
        for letter in text
    )


def decrypt(text, a, b, alphabet):
    _validate(a, b, alphabet)
    inverse = pow(a, -1, len(alphabet))
    positions = {letter: index for index, letter in enumerate(alphabet)}
    return "".join(
        alphabet[inverse * (positions[letter] - b) % len(alphabet)] if letter in positions else letter
        for letter in text
    )
