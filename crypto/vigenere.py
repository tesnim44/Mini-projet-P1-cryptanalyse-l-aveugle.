"""Vigenère avec clés numériques officielles (et compatibilité texte en test)."""


def _shifts(key, alphabet):
    if not key:
        raise ValueError("Une clé Vigenère ne peut pas être vide.")
    if isinstance(key, str):
        positions = {letter: index for index, letter in enumerate(alphabet)}
        try:
            return tuple(positions[letter] for letter in key)
        except KeyError as error:
            raise ValueError("La clé Vigenère contient une lettre hors alphabet.") from error
    shifts = tuple(key)
    if any(not isinstance(shift, int) for shift in shifts):
        raise ValueError("La clé Vigenère doit contenir des décalages entiers.")
    return shifts


def _transform(text, key, alphabet, direction):
    shifts = _shifts(key, alphabet)
    positions = {letter: index for index, letter in enumerate(alphabet)}
    output, key_index = [], 0
    for letter in text:
        if letter in positions:
            output.append(alphabet[(positions[letter] + direction * shifts[key_index % len(shifts)]) % len(alphabet)])
            key_index += 1
        else:
            output.append(letter)
    return "".join(output)


def encrypt(text, key, alphabet):
    return _transform(text, key, alphabet, 1)


def decrypt(text, key, alphabet):
    return _transform(text, key, alphabet, -1)
