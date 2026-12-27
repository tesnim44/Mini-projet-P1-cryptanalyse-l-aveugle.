"""Transposition par colonnes sans bourrage, avec permutation 1-indexée."""


def _validate(perm):
    perm = tuple(perm)
    if len(perm) not in (3, 4) or set(perm) != set(range(1, len(perm) + 1)):
        raise ValueError("La permutation doit être non ambiguë et de largeur 3 ou 4.")
    return perm


def encrypt(text, perm):
    perm = _validate(perm)
    width = len(perm)
    return "".join(text[column - 1 :: width] for column in perm)


def decrypt(text, perm):
    """Reconstruit les colonnes, y compris lorsque la dernière ligne est incomplète."""
    perm = _validate(perm)
    width, cursor = len(perm), 0
    columns = [""] * width
    for column in perm:
        column_index = column - 1
        size = len(range(column_index, len(text), width))
        columns[column_index] = text[cursor : cursor + size]
        cursor += size
    return "".join(
        columns[column][row]
        for row in range((len(text) + width - 1) // width)
        for column in range(width)
        if row < len(columns[column])
    )
