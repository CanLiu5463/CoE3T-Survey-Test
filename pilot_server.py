"""Local shared-ID pilot server. Stores completion IDs only."""
import argparse
import json
import re
import sqlite3
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent


class PilotHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_GET(self):
        if self.path.split("?", 1)[0] not in {
            "/", "/index.html", "/style.css", "/participant.js", "/survey.js",
            "/survey.config.js", "/survey-flow.js", "/scenarios.js",
        }:
            self.send_error(404)
            return
        super().do_GET()

    def do_POST(self):
        if self.path not in {"/api/participants/check", "/api/participants/complete"}:
            self.send_error(404)
            return
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if not 0 < size <= 1024:
                raise ValueError
            payload = json.loads(self.rfile.read(size))
            participant_id = payload.get("id") if isinstance(payload, dict) else None
            if not isinstance(participant_id, str) or not re.fullmatch(r"[1-9][0-9]{0,2}", participant_id):
                raise ValueError
        except (ValueError, UnicodeDecodeError):
            self.send_error(400)
            return

        status = 204
        try:
            with sqlite3.connect(self.server.database) as database:
                if self.path.endswith("/complete"):
                    database.execute("INSERT INTO completed_ids (id) VALUES (?)", (participant_id,))
                elif database.execute("SELECT 1 FROM completed_ids WHERE id = ?", (participant_id,)).fetchone():
                    status = 409
        except sqlite3.IntegrityError:
            status = 409
        self.send_response(status)
        self.send_header("Cache-Control", "no-store")
        self.end_headers()


def initialize_database(path):
    with sqlite3.connect(path) as database:
        database.execute("CREATE TABLE IF NOT EXISTS completed_ids (id TEXT PRIMARY KEY NOT NULL)")
        database.executemany(
            "INSERT OR IGNORE INTO completed_ids (id) VALUES (?)",
            [("123",), ("321",)],
        )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8000)
    parser.add_argument("--database", type=Path, required=True)
    options = parser.parse_args()
    initialize_database(options.database)
    with ThreadingHTTPServer(("127.0.0.1", options.port), PilotHandler) as server:
        server.database = options.database
        print(f"Open http://127.0.0.1:{options.port}/?shared=1", flush=True)
        server.serve_forever()


if __name__ == "__main__":
    main()
