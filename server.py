import os
from pathlib import Path
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from dotenv import load_dotenv
from google import genai
from google.genai import types

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

app = Flask(__name__, static_folder=None)
CORS(app)

api_key = (os.getenv("GEMINI_API_KEY") or "").strip()
client = genai.Client(api_key=api_key) if api_key else None

MODELS_TO_TRY = [
    "gemini-3.5-flash-lite",
    "gemini-3.6-flash",
    "gemini-3.8-flash",
]

SYSTEM_PROMPT = """
You are Wasal Assistant, a specialized AI assistant for sign language (KSA Saudi Sign Language and ASL American Sign Language).
- Always explain how to perform signs step-by-step using clear bullet points.
- Support both Arabic (KSA Sign Language) and English (ASL), matching the user's language or active language mode.
- Never invent or hallucinate signs if you are unsure; be honest if a regional sign varies or is uncertain.
- Keep responses focused on sign language, Deaf culture, and sign communication.
""".strip()


def find_entry_html() -> Path | None:
    preferred = ["index.html", "home.html", "wasal.html", "app.html"]
    for name in preferred:
        candidate = BASE_DIR / name
        if candidate.is_file():
            return candidate

    for html_path in sorted(BASE_DIR.rglob("*.html")):
        if not any(part in {"node_modules", ".venv", "__pycache__"} for part in html_path.parts):
            return html_path

    return None


def find_asset_file(filename: str) -> Path | None:
    clean_name = filename.lstrip("/")
    if not clean_name or clean_name.startswith(".") or "/." in clean_name:
        return None

    entry_path = find_entry_html()

    search_roots = []
    if entry_path is not None:
        search_roots.append(entry_path.parent)
    if BASE_DIR not in search_roots:
        search_roots.append(BASE_DIR)

    for root in search_roots:
        direct = root / clean_name
        if direct.is_file():
            return direct

    target_basename = Path(clean_name).name
    if target_basename.startswith("."):
        return None

    for match in BASE_DIR.rglob(target_basename):
        if match.is_file() and not any(
            part in {"node_modules", ".venv", "__pycache__"} or part.startswith(".")
            for part in match.parts
        ):
            return match

    return None


@app.route("/")
def home():
    entry_path = find_entry_html()
    if entry_path is None:
        return (
            f"No HTML file found anywhere inside {BASE_DIR}. "
            "Check where your .html file is saved.",
            404,
        )
    return send_from_directory(str(entry_path.parent), entry_path.name)


@app.route("/<path:filename>")
def serve_static(filename: str):
    asset_path = find_asset_file(filename)
    if asset_path is not None:
        return send_from_directory(str(asset_path.parent), asset_path.name)
    return jsonify({"error": f"File not found: {filename}"}), 404


@app.route("/.netlify/functions/chat", methods=["POST"])
@app.route("/api/chat", methods=["POST"])
def chat():
    current_key = (os.getenv("GEMINI_API_KEY") or "").strip()
    active_client = client or (genai.Client(api_key=current_key) if current_key else None)

    if not current_key or active_client is None:
        return jsonify({"error": "GEMINI_API_KEY is missing in environment variables"}), 500

    data = request.get_json(silent=True) or {}
    message = str(data.get("message", "")).strip()
    history = data.get("history", [])
    lang = str(data.get("lang", "ar")).strip().lower()

    if not message:
        return jsonify({"error": "Message is required"}), 400

    contents = []
    if isinstance(history, list):
        for item in history[-6:]:
            if not isinstance(item, dict):
                continue
            text = str(item.get("text", "")).strip()
            if text:
                role = "user" if item.get("sender") == "user" else "model"
                contents.append(
                    types.Content(role=role, parts=[types.Part.from_text(text=text)])
                )

    contents.append(
        types.Content(role="user", parts=[types.Part.from_text(text=message)])
    )

    lang_label = "English (ASL)" if lang.startswith("en") else "Arabic (KSA Sign Language)"
    last_error = None

    for model_name in MODELS_TO_TRY:
        try:
            config_kwargs = {
                "system_instruction": f"{SYSTEM_PROMPT}\nActive language mode: {lang_label}.",
                "http_options": types.HttpOptions(timeout=12000),
            }
            if "flash-lite" in model_name:
                config_kwargs["thinking_config"] = types.ThinkingConfig(thinking_level="MINIMAL")

            response = active_client.models.generate_content(
                model=model_name,
                contents=contents,
                config=types.GenerateContentConfig(**config_kwargs),
            )
            reply = (response.text or "").strip()
            if reply:
                return jsonify({"reply": reply, "model": model_name})
        except Exception as exc:
            last_error = exc
            err_str = str(exc)
            print(f"[chat] Model {model_name} failed: {err_str}", flush=True)
            if "503" in err_str or "UNAVAILABLE" in err_str or "429" in err_str or "404" in err_str:
                continue
            return jsonify({"error": err_str}), 500

    return jsonify({"error": f"All fallback models busy right now: {last_error}"}), 503


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8888))
    is_local = "PORT" not in os.environ
    app.run(host="0.0.0.0", port=port, debug=is_local)