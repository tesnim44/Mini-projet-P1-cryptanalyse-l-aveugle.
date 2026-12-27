"""Réglages explicites de la recherche exhaustive autorisée."""

TIME_LIMIT = 14.5
TOP_N = 8
SHORTLIST_SIZE = 80
SCORE_SAMPLE_SIZE = 320
MIN_CONFIDENT_LETTERS = 20

# Le sujet demande deux procédés distincts : César → César, par exemple,
# n'est donc pas une hypothèse autorisée.
ALLOW_REPEATED_METHODS = False

VIGENERE_SHIFTS = (1, 2, 3, 4)
RAIL_COUNTS = (2, 3, 4, 5)
COLUMN_WIDTHS = (3, 4)
AFFINE_MULTIPLIERS = (5, 7, 11)
