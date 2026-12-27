"""Alphabets officiels Studrz 2026.1 et métadonnées associées."""

LATIN = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
# L'ordre est contractuel : il ne faut ni le trier ni fusionner les hamzas.
ARABIC = "ابتثجحخدذرزسشصضطظعغفقكلمنهويءأإآؤئةى"

ALPHABETS = {"latin": LATIN, "arabic": ARABIC}
LATIN_INDEX = {letter: index for index, letter in enumerate(LATIN)}
ARABIC_INDEX = {letter: index for index, letter in enumerate(ARABIC)}
