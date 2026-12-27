"""Normalisation strictement conforme aux conventions du sujet."""

import unicodedata

from config.alphabets import ARABIC, LATIN

ARABIC_DIACRITICS = {chr(codepoint) for codepoint in range(0x064B, 0x0653)} | {"\u0670"}


def alphabet_of(text):
    """Choisit l'alphabet arabe dès qu'une lettre arabe officielle est présente."""
    return ARABIC if any(character in ARABIC for character in text) else LATIN


def normalize_latin(text):
    text = unicodedata.normalize("NFC", text)
    text = text.replace("Œ", "OE").replace("œ", "oe")
    text = text.replace("Æ", "AE").replace("æ", "ae")
    decomposed = unicodedata.normalize("NFD", text)
    return "".join(character for character in decomposed if not unicodedata.combining(character)).upper()


def normalize_arabic(text):
    """Retire seulement les signes explicitement interdits par la spécification."""
    text = unicodedata.normalize("NFC", text)
    return "".join(
        character
        for character in text
        if character != "\u0640" and character not in ARABIC_DIACRITICS
    )


def normalize(text):
    """Normalise sans modifier les espaces, chiffres ni signes de ponctuation."""
    nfc_text = unicodedata.normalize("NFC", text)
    return normalize_arabic(nfc_text) if alphabet_of(nfc_text) == ARABIC else normalize_latin(nfc_text)
