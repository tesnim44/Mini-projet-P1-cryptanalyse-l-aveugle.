"""Chiffrement de César sur un flux composé exclusivement de lettres."""


def _translate(text, shift, alphabet):
    positions = {letter: index for index, letter in enumerate(alphabet)}
    return "".join(
        alphabet[(positions[letter] + shift) % len(alphabet)] if letter in positions else letter
        for letter in text
    )


def encrypt(text, shift, alphabet):
    if not 1 <= shift < len(alphabet):
        raise ValueError("Le décalage de César doit être compris dans l'espace autorisé.")
    return _translate(text, shift, alphabet)


def decrypt(text, shift, alphabet):
    if not 1 <= shift < len(alphabet):
        raise ValueError("Le décalage de César doit être compris dans l'espace autorisé.")
    return _translate(text, -shift, alphabet)
