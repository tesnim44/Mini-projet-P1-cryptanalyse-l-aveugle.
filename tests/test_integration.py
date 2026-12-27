from config.alphabets import ARABIC, LATIN
from crypto.caesar import encrypt as caesar_encrypt
from crypto.rail_fence import encrypt as rail_fence_encrypt
from crypto.vigenere import encrypt as vigenere_encrypt
from core.text_utils import extract, rebuild
from services.analysis_service import analyse


def _caesar_then_rail(plain, shift, alphabet):
    letters = extract(plain, alphabet)
    cipher_letters = rail_fence_encrypt(caesar_encrypt(letters, shift, alphabet), 3)
    return rebuild(plain, cipher_letters, alphabet)


def test_two_distinct_methods_recover_cleartext():
    plain = "THE SECRET MESSAGE IS IN THE BOX AND WE WILL NOT TELL"
    cipher = _caesar_then_rail(plain, 3, LATIN)
    report = analyse(cipher, limit=10)
    assert report["resultats"][0]["texte"] == plain
    assert report["resultats"][0]["hypotheses"]


def test_order_is_not_presented_as_proof_for_commuting_caesar_vigenere():
    plain = "THE SECRET MESSAGE IS IN THE BOX"
    cipher = vigenere_encrypt(caesar_encrypt(plain, 2, LATIN), (1, 3), LATIN)
    report = analyse(cipher, limit=10)
    assert any(row["texte"] == plain for row in report["resultats"])


def test_unknown_messages_are_recovered_in_all_three_languages():
    cases = [
        ("BRUMES VIOLETTES GLISSENT DERRIERE LES VITRES DU PHARE ISOLE", LATIN, 5, "Français"),
        ("MOSSY LANTERNS QUIVER BESIDE THE SILENT QUARRY AT MIDNIGHT", LATIN, 4, "Anglais"),
        ("تراقب الغربان الضباب البنفسجي فوق ممر صخري مهجور", ARABIC, 3, "Arabe"),
    ]
    for plain, alphabet, shift, language in cases:
        report = analyse(_caesar_then_rail(plain, shift, alphabet), limit=10)
        assert report["resultats"][0]["texte"] == plain
        assert report["resultats"][0]["langue"] == language


def test_very_short_messages_always_have_low_confidence():
    for plain in ("OUI", "DEF"):
        cipher = vigenere_encrypt(caesar_encrypt(plain, 2, LATIN), (1, 3), LATIN)
        report = analyse(cipher, limit=10)
        assert report["resultats"][0]["confiance"] == "Confiance faible"
