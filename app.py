from flask import Flask, send_from_directory, request, jsonify
from flask_cors import CORS
from pathlib import Path
import json
import time
import os

ROOT = Path(__file__).parent.resolve()
SESSIONS_DIR = ROOT / "sessions"
SESSIONS_DIR.mkdir(exist_ok=True)

# Разрешённые статические файлы
ALLOWED_FILES = {"index.html", "styles.css", "script.js", "README.md"}

app = Flask(
    __name__,
    static_folder=str(ROOT),
    static_url_path=""
)

# Включаем CORS для всех доменов
CORS(app)


@app.get("/")
def index():
    return send_from_directory(ROOT, "index.html")


@app.get("/<path:path>")
def static_proxy(path: str):
    # Валидация пути - запрет на directory traversal
    if ".." in path or os.path.isabs(path) or "/" in path:
        return "Forbidden", 403
    
    # Проверка разрешённых файлов
    if path not in ALLOWED_FILES:
        return "Forbidden", 403
    
    return send_from_directory(ROOT, path)


@app.post("/api/session")
def save_session():
    print(f"[DEBUG] POST /api/session received from {request.remote_addr}")
    
    try:
        data = request.get_json(force=True, silent=False)
        print(f"[DEBUG] JSON data: {data}")
    except Exception as e:
        print(f"[DEBUG] JSON error: {e}")
        return jsonify({"ok": False, "error": "invalid_json"}), 400

    # Валидация размера JSON (максимум 1MB)
    payload_size = len(request.get_data())
    print(f"[DEBUG] Payload size: {payload_size} bytes")
    if payload_size > 1024 * 1024:
        return jsonify({"ok": False, "error": "payload_too_large"}), 413

    ts = int(time.time() * 1000)
    alias = (data.get("alias") or "anon")
    
    # Строгая валидация alias - только буквы, цифры, дефисы, подчёркивания
    import re
    if not re.match(r'^[a-zA-Z0-9_-]+$', alias) or len(alias) > 50:
        print(f"[DEBUG] Invalid alias '{alias}', using 'anon'")
        alias = "anon"
    
    fname = f"{ts}_{alias}.json"
    print(f"[DEBUG] Creating file: {fname}")
    
    # Проверка, что файл будет создан только в sessions директории
    path = SESSIONS_DIR / fname
    if not str(path).startswith(str(SESSIONS_DIR)):
        print(f"[DEBUG] Invalid path: {path}")
        return jsonify({"ok": False, "error": "invalid_path"}), 400
    
    try:
        path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"[DEBUG] File saved successfully: {path}")
    except Exception as e:
        print(f"[DEBUG] Write error: {e}")
        return jsonify({"ok": False, "error": "write_failed"}), 500
    return jsonify({"ok": True, "file": fname})


if __name__ == "__main__":
    # For development only. In production use a real WSGI server (e.g., gunicorn)
    # SECURITY: Отключен debug, ограничен доступ
    app.run(host="192.168.1.59", port=5000, debug=False)



