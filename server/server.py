#!/usr/bin/env python3
"""
VaultCheck — servidor local HIBP
Uso: python3 server.py
"""

import hashlib
import urllib.request
import json
import os
from http.server import HTTPServer, BaseHTTPRequestHandler
from pathlib import Path

BASE_DIR = Path(__file__).parent
STATIC_DIR = BASE_DIR / "static"
TEMPLATES_DIR = BASE_DIR / "templates"

MIME_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".css":  "text/css",
    ".js":   "application/javascript",
    ".ico":  "image/x-icon",
}


class Handler(BaseHTTPRequestHandler):

    def log_message(self, format, *args):
        print(f"  {self.address_string()} {self.command} {self.path} → {format % args}")

    # ------------------------------------------------------------------ GET --
    def do_GET(self):
        if self.path in ('/', '/index.html'):
            self._serve_file(TEMPLATES_DIR / "index.html")
        elif self.path.startswith('/static/'):
            rel = self.path[len('/static/'):]
            self._serve_file(STATIC_DIR / rel)
        else:
            self._json(404, {"error": "Not found"})

    # ----------------------------------------------------------------- POST --
    def do_POST(self):
        if self.path == '/check':
            self._handle_check()
        else:
            self._json(404, {"error": "Not found"})

    # --------------------------------------------------------- route helpers --
    def _handle_check(self):
        try:
            length = int(self.headers.get('Content-Length', 0))
            body   = self.rfile.read(length)
            data   = json.loads(body)
            password = data.get('password', '').strip()

            if not password:
                raise ValueError('Senha vazia')

            sha1   = hashlib.sha1(password.encode('utf-8')).hexdigest().upper()
            prefix = sha1[:5]
            suffix = sha1[5:]

            count = self._query_hibp(prefix, suffix)

            self._json(200, {
                "hash":   sha1,
                "prefix": prefix,
                "suffix": suffix,
                "count":  count,
                "found":  count > 0,
            })

        except Exception as e:
            self._json(400, {"error": str(e)})

    def _query_hibp(self, prefix: str, suffix: str) -> int:
        url = f"https://api.pwnedpasswords.com/range/{prefix}"
        req = urllib.request.Request(
            url,
            headers={"User-Agent": "VaultCheck/1.0", "Add-Padding": "true"}
        )
        with urllib.request.urlopen(req, timeout=10) as resp:
            raw = resp.read().decode("utf-8")

        for line in raw.splitlines():
            if ":" not in line:
                continue
            h, c = line.strip().split(":", 1)
            if h.upper() == suffix:
                return int(c.strip())
        return 0

    # ------------------------------------------------------- static helpers --
    def _serve_file(self, path: Path):
        if not path.exists():
            self._json(404, {"error": f"File not found: {path.name}"})
            return
        mime = MIME_TYPES.get(path.suffix, "application/octet-stream")
        content = path.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", len(content))
        self.end_headers()
        self.wfile.write(content)

    def _json(self, status: int, data: dict):
        body = json.dumps(data).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", len(body))
        self.end_headers()
        self.wfile.write(body)


# --------------------------------------------------------------------------- #
if __name__ == "__main__":
    PORT = int(os.environ.get("PORT", 5000))
    server = HTTPServer(("0.0.0.0", PORT), Handler)
    print(f"""
  ██╗   ██╗ █████╗ ██╗   ██╗██╗  ████████╗
  ██║   ██║██╔══██╗██║   ██║██║  ╚══██╔══╝
  ██║   ██║███████║██║   ██║██║     ██║
  ╚██╗ ██╔╝██╔══██║██║   ██║██║     ██║
   ╚████╔╝ ██║  ██║╚██████╔╝███████╗██║
    ╚═══╝  ╚═╝  ╚═╝ ╚═════╝ ╚══════╝╚═╝

  ✅  http://localhost:{PORT}
  🔒  SHA-1 calculado no servidor
  📡  Apenas 5 chars do hash vão ao HIBP
  ⏹   Ctrl+C para parar
    """)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n  Servidor encerrado.")
