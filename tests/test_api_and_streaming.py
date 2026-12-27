import threading

from config.alphabets import ARABIC, LATIN
from core.text_utils import extract, rebuild
from crypto.caesar import encrypt as caesar_encrypt
from crypto.rail_fence import encrypt as rail_fence_encrypt
from server import _serialize_report, _sse_event, _system_metadata
from services.analysis_service import analyse


def _caesar_then_rail(plain: str, shift: int, alphabet: str) -> str:
    letters = extract(plain, alphabet)
    return rebuild(plain, rail_fence_encrypt(caesar_encrypt(letters, shift, alphabet), 3), alphabet)


def test_progress_hooks_emit_all_five_stages():
    stages = []
    plain = "THE SECRET MESSAGE IS IN THE BOX AND WE WILL NOT TELL"
    cipher = _caesar_then_rail(plain, 3, LATIN)
    report = analyse(cipher, limit=10, on_progress=lambda info: stages.append(info["stage"]))
    assert report["resultats"][0]["texte"] == plain
    for expected in (
        "normalization",
        "key_generation",
        "cryptanalysis",
        "language_evaluation",
        "candidate_ranking",
    ):
        assert expected in stages


def test_cancel_event_stops_search_cleanly():
    event = threading.Event()
    plain = "MOSSY LANTERNS QUIVER BESIDE THE SILENT QUARRY AT MIDNIGHT"
    cipher = _caesar_then_rail(plain, 4, LATIN)

    def cancel_early(info):
        if info["stage"] == "cryptanalysis" and info.get("tested", 0) > 0:
            event.set()

    report = analyse(cipher, limit=10, on_progress=cancel_early, cancel_event=event)
    assert report["annule"] is True
    assert report["complet"] is False
    assert report["resultats"] == []


def test_system_metadata_matches_cryptographic_spec():
    data = _system_metadata()
    assert data["status"] == "ready"
    assert data["externalApiRequired"] is False
    assert data["orderedPairs"] == 20
    assert len(data["methods"]) == 5
    assert data["supportedLanguages"] == ["French", "English", "Arabic"]
    assert data["totalHypotheses"]["latin"] == 20436
    assert data["totalHypotheses"]["arabic"] == 29536


def test_serialize_report_and_sse_formatting_for_arabic():
    plain = "تراقب الغربان الضباب البنفسجي فوق ممر صخري مهجور"
    cipher = _caesar_then_rail(plain, 3, ARABIC)
    report = analyse(cipher, limit=10)
    serialized = _serialize_report(report)

    best = serialized["candidates"][0]
    assert best["text"] == plain
    assert best["language"] == "Arabic"
    assert best["direction"] == "rtl"
    assert serialized["targetMet"] is True
    assert serialized["hypothesesEvaluated"] > 0

    sse = _sse_event("result", serialized)
    assert sse.startswith("event: result\ndata: ")
    assert sse.endswith("\n\n")
