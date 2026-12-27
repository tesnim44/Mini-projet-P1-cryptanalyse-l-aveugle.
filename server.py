"""Local ASGI API & static host for the DOUBLE CHIFFRE web application.

Uses Starlette (already installed with Streamlit/Uvicorn) so no additional
Python dependencies are required. The cryptanalysis engine remains untouched
in ``services/`` and ``cryptanalysis/`` as the single source of truth.
"""

from __future__ import annotations

import asyncio
import json
import threading
import uuid
from pathlib import Path
from typing import Any

import uvicorn
from starlette.applications import Starlette
from starlette.middleware import Middleware
from starlette.middleware.cors import CORSMiddleware
from starlette.requests import Request
from starlette.responses import FileResponse, JSONResponse, Response, StreamingResponse
from starlette.routing import Mount, Route
from starlette.staticfiles import StaticFiles

from config import settings
from config.alphabets import ARABIC, LATIN
from cryptanalysis.combinations import ordered_pairs
from cryptanalysis.key_generator import generate
from services.analysis_service import analyse


MAX_INPUT_LENGTH = 10_000
ROOT_DIR = Path(__file__).parent
DIST_DIR = ROOT_DIR / "frontend" / "dist"

_ACTIVE_JOBS: dict[str, threading.Event] = {}
_JOBS_LOCK = threading.Lock()


LANGUAGE_MAP = {
    "Français": "French",
    "Anglais": "English",
    "Arabe": "Arabic",
}

CONFIDENCE_MAP = {
    "Confiance élevée": "High",
    "Confiance moyenne": "Medium",
    "Confiance faible": "Low",
    "Résultat ambigu": "Ambiguous",
}

METHOD_MAP = {
    "César": "Caesar",
    "Vigenère": "Vigenère",
    "Affine": "Affine",
    "Rail Fence": "Rail Fence",
    "Transposition par colonnes": "Columnar Transposition",
}

CONFIDENCE_EXPLANATION_MAP = {
    "Le vocabulaire reconnu et l'écart avec le suivant sont nets.": (
        "Recognized vocabulary coverage and margin over the next candidate are strong."
    ),
    "Le texte est plausible, mais une autre lecture reste possible.": (
        "The recovered plaintext is plausible, though an alternative reading remains possible."
    ),
    "Plusieurs hypothèses cryptographiques mènent au même texte ; l'ordre n'est pas prouvé.": (
        "Multiple cryptographic hypotheses yield the same plaintext; encryption order is not proven."
    ),
    "Le signal linguistique ne permet pas de distinguer sûrement les meilleurs candidats.": (
        "Linguistic signals are too weak to reliably separate the leading candidates."
    ),
}


def _translate_parameter(param: str) -> str:
    return param.replace("décalage ", "shift ")


def _translate_confidence_explanation(text: str) -> str:
    if text in CONFIDENCE_EXPLANATION_MAP:
        return CONFIDENCE_EXPLANATION_MAP[text]
    if "ne contient que" in text:
        digits = "".join(ch for ch in text if ch.isdigit())
        return (
            f"The message contains only {digits} letter(s): "
            "too short for a reliable conclusion."
        )
    return text


def _serialize_report(report: dict[str, Any]) -> dict[str, Any]:
    candidates = []
    for index, row in enumerate(report.get("resultats", []), start=1):
        hypotheses = [
            {
                "firstMethod": METHOD_MAP.get(h["premiere_methode"], h["premiere_methode"]),
                "firstParameter": _translate_parameter(h["premier_parametre"]),
                "secondMethod": METHOD_MAP.get(h["seconde_methode"], h["seconde_methode"]),
                "secondParameter": _translate_parameter(h["second_parametre"]),
                "rawFirstMethod": h["premiere_methode"],
                "rawSecondMethod": h["seconde_methode"],
            }
            for h in row.get("hypotheses", [])
        ]
        raw_confidence = row.get("confiance")
        raw_explanation = row.get("explication_confiance")
        candidates.append(
            {
                "rank": index,
                "text": row["texte"],
                "language": LANGUAGE_MAP.get(row["langue"], row["langue"]),
                "direction": "rtl" if row["langue"] == "Arabe" else "ltr",
                "score": round(float(row["score"]), 4),
                "statisticalScore": round(float(row["score_statistique"]), 4),
                "wordCoverage": round(float(row["couverture_mots"]), 4),
                "confidence": CONFIDENCE_MAP.get(raw_confidence, raw_confidence) if raw_confidence else None,
                "confidenceExplanation": (
                    _translate_confidence_explanation(raw_explanation) if raw_explanation else None
                ),
                "hasEquivalentHypotheses": bool(row.get("hypothese_equivalente", False)),
                "hypothesisCount": len(hypotheses),
                "hypotheses": hypotheses,
            }
        )

    duration = float(report.get("duree", 0.0))
    return {
        "candidates": candidates,
        "hypothesesEvaluated": int(report.get("testes", 0)),
        "totalHypotheses": int(report.get("total_hypotheses", report.get("testes", 0))),
        "complete": bool(report.get("complet", False)),
        "cancelled": bool(report.get("annule", False)),
        "durationSeconds": round(duration, 4),
        "targetMet": duration <= 15.0,
        "targetSeconds": 15.0,
        "timeBudgetSeconds": settings.TIME_LIMIT,
        "alphabet": report.get("alphabet"),
        "letterCount": int(report.get("letter_count", 0)),
        "normalizedText": report.get("texte_normalise", ""),
    }


def _sse_event(event: str, payload: dict[str, Any]) -> str:
    return f"event: {event}\ndata: {json.dumps(payload, ensure_ascii=False)}\n\n"


def _translate_pair(pair: str) -> str:
    for fr, en in METHOD_MAP.items():
        pair = pair.replace(fr, en)
    return pair


def _system_metadata() -> dict[str, Any]:
    latin_space = generate(LATIN)
    arabic_space = generate(ARABIC)
    latin_pairs = ordered_pairs(latin_space)
    arabic_pairs = ordered_pairs(arabic_space)
    return {
        "status": "ready",
        "mode": "local",
        "externalApiRequired": False,
        "supportedLanguages": ["French", "English", "Arabic"],
        "alphabets": {
            "latin": len(LATIN),
            "arabic": len(ARABIC),
        },
        "methods": [
            {
                "id": "caesar",
                "name": "Caesar",
                "type": "Substitution",
                "parameters": f"Shifts 1..{len(LATIN) - 1} (Latin) / 1..{len(ARABIC) - 1} (Arabic)",
                "latinKeys": len(latin_space["César"]),
                "arabicKeys": len(arabic_space["César"]),
            },
            {
                "id": "vigenere",
                "name": "Vigenère",
                "type": "Polyalphabetic substitution",
                "parameters": "2 or 3 distinct shifts from {1, 2, 3, 4}",
                "latinKeys": len(latin_space["Vigenère"]),
                "arabicKeys": len(arabic_space["Vigenère"]),
            },
            {
                "id": "affine",
                "name": "Affine",
                "type": "Substitution",
                "parameters": "a ∈ {5, 7, 11}, b ∈ [0, m−1]",
                "latinKeys": len(latin_space["Affine"]),
                "arabicKeys": len(arabic_space["Affine"]),
            },
            {
                "id": "rail_fence",
                "name": "Rail Fence",
                "type": "Transposition",
                "parameters": "2, 3, 4, or 5 rails",
                "latinKeys": len(latin_space["Rail Fence"]),
                "arabicKeys": len(arabic_space["Rail Fence"]),
            },
            {
                "id": "columnar",
                "name": "Columnar Transposition",
                "type": "Transposition",
                "parameters": "Width 3 or 4, non-identity permutations",
                "latinKeys": len(latin_space["Transposition par colonnes"]),
                "arabicKeys": len(arabic_space["Transposition par colonnes"]),
            },
        ],
        "orderedPairs": len(latin_pairs),
        "allowRepeatedMethods": settings.ALLOW_REPEATED_METHODS,
        "totalHypotheses": {
            "latin": sum(len(latin_space[a]) * len(latin_space[b]) for a, b in latin_pairs),
            "arabic": sum(len(arabic_space[a]) * len(arabic_space[b]) for a, b in arabic_pairs),
        },
        "timeBudgetSeconds": settings.TIME_LIMIT,
        "targetSeconds": 15.0,
        "shortlistSize": settings.SHORTLIST_SIZE,
        "scoreSampleSize": settings.SCORE_SAMPLE_SIZE,
        "minConfidentLetters": settings.MIN_CONFIDENT_LETTERS,
        "maxInputLength": MAX_INPUT_LENGTH,
    }


async def status_endpoint(_request: Request) -> JSONResponse:
    return JSONResponse(_system_metadata())


async def cancel_endpoint(request: Request) -> JSONResponse:
    job_id = request.path_params["job_id"]
    with _JOBS_LOCK:
        cancel_event = _ACTIVE_JOBS.get(job_id)
    if cancel_event is None:
        return JSONResponse({"status": "not_found", "jobId": job_id}, status_code=404)
    cancel_event.set()
    return JSONResponse({"status": "cancelling", "jobId": job_id})


async def analyze_stream_endpoint(request: Request) -> Response:
    try:
        body = await request.json()
    except Exception:
        return JSONResponse({"error": "Invalid JSON request body."}, status_code=400)

    ciphertext = body.get("ciphertext", "")
    if not isinstance(ciphertext, str) or not ciphertext.strip():
        return JSONResponse(
            {"error": "Paste an encrypted message before starting analysis."},
            status_code=400,
        )
    if len(ciphertext) > MAX_INPUT_LENGTH:
        return JSONResponse(
            {"error": f"Message exceeds the {MAX_INPUT_LENGTH:,}-character limit."},
            status_code=400,
        )

    job_id = uuid.uuid4().hex
    cancel_event = threading.Event()
    loop = asyncio.get_running_loop()
    queue: asyncio.Queue[tuple[str, dict[str, Any]] | None] = asyncio.Queue()

    with _JOBS_LOCK:
        _ACTIVE_JOBS[job_id] = cancel_event

    def push(event: str, payload: dict[str, Any]) -> None:
        loop.call_soon_threadsafe(queue.put_nowait, (event, payload))

    def on_progress(info: dict[str, Any]) -> None:
        clean = dict(info)
        if "current_pair" in clean:
            clean["currentPair"] = _translate_pair(clean.pop("current_pair"))
        if "method_counts" in clean:
            clean["methodCounts"] = {
                METHOD_MAP.get(k, k): v for k, v in clean.pop("method_counts").items()
            }
        if "total_hypotheses" in clean:
            clean["totalHypotheses"] = clean.pop("total_hypotheses")
        if "total_pairs" in clean:
            clean["totalPairs"] = clean.pop("total_pairs")
        if "pair_index" in clean:
            clean["pairIndex"] = clean.pop("pair_index")
        if "best_score" in clean:
            clean["bestScore"] = clean.pop("best_score")
        if "shortlist_size" in clean:
            clean["shortlistSize"] = clean.pop("shortlist_size")
        if "shortlist_processed" in clean:
            clean["shortlistProcessed"] = clean.pop("shortlist_processed")
        if "shortlist_total" in clean:
            clean["shortlistTotal"] = clean.pop("shortlist_total")
        if "distinct_candidates" in clean:
            clean["distinctCandidates"] = clean.pop("distinct_candidates")
        if "letter_count" in clean:
            clean["letterCount"] = clean.pop("letter_count")
        if "char_count" in clean:
            clean["charCount"] = clean.pop("char_count")
        clean["jobId"] = job_id
        push("progress", clean)

    def worker() -> None:
        try:
            push("started", {"jobId": job_id, "timeBudgetSeconds": settings.TIME_LIMIT})
            report = analyse(
                ciphertext.strip(),
                on_progress=on_progress,
                cancel_event=cancel_event,
            )
            serialized = _serialize_report(report)
            serialized["jobId"] = job_id
            if serialized["cancelled"]:
                push("cancelled", serialized)
            else:
                push("result", serialized)
        except ValueError as exc:
            message = str(exc)
            if "Aucune lettre" in message:
                message = "No encryptable Latin or Arabic letters were found in this message."
            push("error", {"jobId": job_id, "message": message})
        except Exception:
            push("error", {"jobId": job_id, "message": "An unexpected analysis error occurred."})
        finally:
            with _JOBS_LOCK:
                _ACTIVE_JOBS.pop(job_id, None)
            loop.call_soon_threadsafe(queue.put_nowait, None)

    thread = threading.Thread(target=worker, daemon=True)
    thread.start()

    async def event_generator():
        try:
            while True:
                if await request.is_disconnected():
                    cancel_event.set()
                    break
                try:
                    item = await asyncio.wait_for(queue.get(), timeout=0.5)
                except asyncio.TimeoutError:
                    yield ": keep-alive\n\n"
                    continue
                if item is None:
                    break
                event_name, payload = item
                yield _sse_event(event_name, payload)
        finally:
            cancel_event.set()

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache, no-transform",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


async def spa_index(_request: Request) -> Response:
    index_path = DIST_DIR / "index.html"
    if index_path.is_file():
        return FileResponse(index_path)
    return JSONResponse(
        {
            "name": "DOUBLE CHIFFRE API",
            "status": "ready",
            "message": "Frontend bundle not built yet. Run `npm run build` in frontend/.",
            "endpoints": ["/api/status", "/api/analyze/stream", "/api/analyze/{job_id}/cancel"],
        }
    )


routes: list[Any] = [
    Route("/api/status", status_endpoint, methods=["GET"]),
    Route("/api/analyze/stream", analyze_stream_endpoint, methods=["POST"]),
    Route("/api/analyze/{job_id}/cancel", cancel_endpoint, methods=["POST"]),
]

if (DIST_DIR / "assets").is_dir():
    routes.append(Mount("/assets", app=StaticFiles(directory=str(DIST_DIR / "assets")), name="assets"))

routes.append(Route("/", spa_index, methods=["GET"]))
routes.append(Route("/{path:path}", spa_index, methods=["GET"]))

app = Starlette(
    routes=routes,
    middleware=[
        Middleware(
            CORSMiddleware,
            allow_origins=["*"],
            allow_methods=["GET", "POST", "OPTIONS"],
            allow_headers=["Content-Type"],
        )
    ],
)


if __name__ == "__main__":
    uvicorn.run("server:app", host="127.0.0.1", port=8000, reload=False)
