import pytest

from config.alphabets import ARABIC, LATIN
from core.text_utils import extract, rebuild
from crypto.caesar import encrypt as caesar_encrypt
from crypto.rail_fence import encrypt as rail_fence_encrypt
from services.analysis_service import analyse


def _caesar_then_rail(plain, shift, alphabet):
    letters = extract(plain, alphabet)
    return rebuild(plain, rail_fence_encrypt(caesar_encrypt(letters, shift, alphabet), 3), alphabet)


@pytest.mark.parametrize(
    ("plain", "alphabet", "shift"),
    [
        (("BRUMES VIOLETTES GLISSENT DERRIERE LES VITRES DU PHARE ISOLE " * 180)[:10_000], LATIN, 5),
        (("MOSSY LANTERNS QUIVER BESIDE THE SILENT QUARRY AT MIDNIGHT " * 200)[:10_000], LATIN, 4),
        (("تراقب الغربان الضباب البنفسجي فوق ممر صخري مهجور " * 240)[:10_000], ARABIC, 3),
    ],
)
def test_ten_thousand_characters_stay_within_acceptance_limit(plain, alphabet, shift):
    report = analyse(_caesar_then_rail(plain, shift, alphabet))
    assert report["duree"] < 15
    assert report["resultats"][0]["texte"] == plain
