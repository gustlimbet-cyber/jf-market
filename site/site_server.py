import io
import json
import os
import re
import time
import urllib.parse
import webbrowser
import zipfile
from http.server import HTTPServer, SimpleHTTPRequestHandler
import requests

PORT = int(os.environ.get("PORT", 8080))
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(BASE_DIR)
CONFIG_FILE = os.path.join(BASE_DIR, "site_config.json")

ADMIN_PASSWORD = "jf777"
ACTIVE_VISITORS = {}
PRICE_CACHE = {}
IMG_CACHE = {}

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/128.0.0.0 Safari/537.36"
}

DEFAULT_CONFIG = {
    "ny_mode": True,
    "snow_on": True,
    "logo_style": "",
    "theme": "theme-oled-purple",
    "server_ip": "127.0.0.1:27015",
    "banner_text": "🎄 Новогоднее обновление JF Market! Осматривай любые ножи и скины бесплатно.",
    "items": [
        {"hash_name": "AK-47 | Redline (Field-Tested)", "base_name": "AK-47 | Redline", "type": "Rifle • Classified", "price_text": "745.00 ₴", "price_num": 745.0},
        {"hash_name": "AWP | Asiimov (Field-Tested)", "base_name": "AWP | Asiimov", "type": "Sniper Rifle • Covert", "price_text": "4 120.00 ₴", "price_num": 4120.0},
        {"hash_name": "M4A1-S | Printstream (Minimal Wear)", "base_name": "M4A1-S | Printstream", "type": "Rifle • Covert", "price_text": "8 350.00 ₴", "price_num": 8350.0},
        {"hash_name": "★ Karambit | Doppler (Factory New)", "base_name": "★ Karambit | Doppler", "type": "Knife • Covert", "price_text": "49 800.00 ₴", "price_num": 49800.0},
        {"hash_name": "★ Butterfly Knife | Fade (Factory New)", "base_name": "★ Butterfly Knife | Fade", "type": "Knife • Covert", "price_text": "112 500.00 ₴", "price_num": 112500.0},
        {"hash_name": "★ Sport Gloves | Vice (Field-Tested)", "base_name": "★ Sport Gloves | Vice", "type": "Gloves • Extraordinary", "price_text": "64 000.00 ₴", "price_num": 64000.0}
    ]
}

def load_config():
    if os.path.exists(CONFIG_FILE):
        try:
            with open(CONFIG_FILE, "r", encoding="utf-8") as f:
                return {**DEFAULT_CONFIG, **json.load(f)}
        except Exception:
            pass
    return dict(DEFAULT_CONFIG)

def save_config(cfg):
    with open(CONFIG_FILE, "w", encoding="utf-8") as f:
        json.dump(cfg, f, ensure_ascii=False, indent=2)

def get_live_steam_data(hash_name: str):
    if hash_name in PRICE_CACHE:
        return PRICE_CACHE[hash_name]
    res = {"price_text": None, "price_num": 0, "image": ""}
    enc = urllib.parse.quote(hash_name)
    try:
        u1 = "https://steamcommunity.com" + enc
        r = requests.get(u1, headers=HEADERS, timeout=5)
        if r.status_code == 200:
            d = r.json()
            if d.get("success") and d.get("lowest_price"):
                txt = d["lowest_price"]
                clean = re.sub(r"[^\d.,]", "", txt).replace(",", ".")
                if clean.count(".") > 1:
                    pts = clean.split(".")
                    clean = "".join(pts[:-1]) + "." + pts[-1]
                res["price_text"] = txt
                res["price_num"] = float(clean)
    except Exception:
        pass
    try:
        u2 = "https://steamcommunity.com" + enc
        pr = requests.get(u2, headers=HEADERS, timeout=6)
        if pr.status_code == 200:
            m = re.search(r'"icon_url_large"\s*:\s*"([^"]+)"', pr.text) or re.search(r'"icon_url"\s*:\s*"([^"]+)"', pr.text)
            if m:
                cdn = "https://steamstatic.com" + m.group(1) + "/360fx360f"
                res["image"] = "/api/img?u=" + urllib.parse.quote(cdn)
    except Exception:
        pass
    if res["price_num"] > 0 or res["image"]:
        PRICE_CACHE[hash_name] = res
    return res

def build_app_zip():
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as zf:
        for fname in ["main.py", "database.py", "charts.py", "locales.py", "updater.py", "icon.png"]:
            fpath = os.path.join(ROOT_DIR, fname)
            if os.path.exists(fpath):
                zf.write(fpath, arcname=f"JF_Market_App/{fname}")
        bat = "@echo off\npip install customtkinter requests matplotlib pillow\npython main.py\npause\n"
        zf.writestr("JF_Market_App/START_JF_MARKET.bat", bat)
    return buf.getvalue()

class JFHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        qs = urllib.parse.parse_qs(parsed.query)

        if parsed.path == "/api/ping":
            sid = qs.get("sid", ["anon"])[0]
            now = time.time()
            ACTIVE_VISITORS[sid] = now
            for k in list(ACTIVE_VISITORS.keys()):
                if now - ACTIVE_VISITORS[k] > 6:
                    del ACTIVE_VISITORS[k]
            self._send_json({"online_users": len(ACTIVE_VISITORS)})

        elif parsed.path == "/api/download-app":
            raw = build_app_zip()
            self.send_response(200)
            self.send_header("Content-Type", "application/zip")
            self.send_header("Content-Disposition", 'attachment; filename="JF_Market_Desktop.zip"')
            self.send_header("Content-Length", str(len(raw)))
            self.end_headers()
            self.wfile.write(raw)

        elif parsed.path == "/api/state":
            cfg = load_config()
            q = qs.get("q", [""])[0].strip().lower()
            items = []
            for it in cfg["items"]:
                if q and q not in it["hash_name"].lower() and q not in it.get("type", "").lower():
                    continue
                copy_it = dict(it)
                live = get_live_steam_data(copy_it["hash_name"])
                if live.get("price_text"):
                    copy_it["price_text"] = live["price_text"]
                    copy_it["price_num"] = live["price_num"]
                if live.get("image"):
                    copy_it["image"] = live["image"]
                items.append(copy_it)
            self._send_json({
                "ny_mode": cfg["ny_mode"],
                "snow_on": cfg.get("snow_on", True),
                "logo_style": cfg.get("logo_style", ""),
                "theme": cfg["theme"],
                "server_ip": cfg["server_ip"],
                "banner_text": cfg["banner_text"],
                "items": items
            })

        elif parsed.path == "/api/img":
            u = qs.get("u", [""])[0]
            if u and u not in IMG_CACHE:
                try:
                    ir = requests.get(u, headers=HEADERS, timeout=8)
                    if ir.status_code == 200:
                        IMG_CACHE[u] = ir.content
                except Exception:
                    pass
            content = IMG_CACHE.get(u)
            if content:
                self.send_response(200)
                self.send_header("Content-Type", "image/png")
                self.end_headers()
                self.wfile.write(content)
            else:
                self.send_error(404)
        else:
            super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        length = int(self.headers.get("Content-Length", 0))
        body = json.loads(self.rfile.read(length).decode("utf-8")) if length else {}

        if parsed.path == "/api/admin/login":
            self._send_json({"ok": body.get("password") == ADMIN_PASSWORD})
        elif parsed.path == "/api/admin/save":
            if body.get("password") != ADMIN_PASSWORD:
                self._send_json({"ok": False})
                return
            cfg = load_config()
            for key in ["ny_mode", "snow_on", "logo_style", "theme", "server_ip", "banner_text", "items"]:
                if key in body:
                    cfg[key] = body[key]
            save_config(cfg)
            self._send_json({"ok": True})

    def _send_json(self, payload):
        raw = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

if __name__ == "__main__":
    server = HTTPServer(("0.0.0.0", PORT), JFHandler)
    print(f"JF Market запущен: http://127.0.0.1:{PORT}/index.html")
    if "PORT" not in os.environ:
        webbrowser.open(f"http://127.0.0.1:{PORT}/index.html")
    server.serve_forever()
