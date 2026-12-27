"""Rail Fence selon le zigzag du haut vers le bas demandé par le sujet."""


def _rail_indices(length, rails):
    if rails not in (2, 3, 4, 5):
        raise ValueError("Le nombre de rails autorisé est 2, 3, 4 ou 5.")
    if not length:
        return []
    rail, direction, indices = 0, 1, []
    for _ in range(length):
        indices.append(rail)
        if rail == 0:
            direction = 1
        elif rail == rails - 1:
            direction = -1
        rail += direction
    return indices


def encrypt(text, rails):
    indices = _rail_indices(len(text), rails)
    return "".join("".join(letter for letter, rail in zip(text, indices) if rail == current) for current in range(rails))


def decrypt(text, rails):
    indices = _rail_indices(len(text), rails)
    counts = [indices.count(rail) for rail in range(rails)]
    segments, cursor = [], 0
    for count in counts:
        segments.append(iter(text[cursor : cursor + count]))
        cursor += count
    return "".join(next(segments[rail]) for rail in indices)
