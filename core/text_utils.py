"""Manipulations de flux de lettres, en préservant la mise en page originale."""


def extract(text, alphabet):
    """Retourne seulement les caractères chiffrables, dans leur ordre."""
    return "".join(character for character in text if character in alphabet)


def rebuild(original, letters, alphabet):
    """Réinsère le flux transformé aux positions des lettres uniquement."""
    if len(extract(original, alphabet)) != len(letters):
        raise ValueError("Le flux de lettres ne correspond pas au texte à reconstruire.")
    iterator = iter(letters)
    return "".join(next(iterator) if character in alphabet else character for character in original)
