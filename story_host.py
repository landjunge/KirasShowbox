"""One fixed incoming and outgoing marker. No user-supplied path or content."""
import os
from pathlib import Path
import re
import uuid


def chapter_request(handler, product, target):
    base = Path.home() / "Library/Application Support/KirasShowbox"
    origin = f"http://{handler.headers.get('Host')}"
    port = handler.server.server_port
    if (origin not in {f"http://127.0.0.1:{port}", f"http://localhost:{port}"}
            or handler.headers.get("Origin") != origin
            or handler.headers.get("Content-Length", "0") != "0"
            or handler.headers.get("Transfer-Encoding")):
        handler.send_error(403)
        return
    token = ""
    try:
        if handler.headers.get("X-Story") == "read":
            with (base / product).open("rb") as stream:
                raw = stream.read(37)
            if re.fullmatch(rb"[0-9a-fA-F-]{1,36}", raw):
                token = raw.decode("ascii")
        elif handler.headers.get("X-Story") == "complete":
            base.mkdir(parents=True, exist_ok=True)
            stamp = uuid.uuid4().hex
            temp = base / stamp
            with temp.open("x", encoding="ascii") as stream:
                stream.write(stamp)
            os.replace(temp, base / target)
        else:
            handler.send_error(400)
            return
    except OSError:
        pass
    handler.send_response(200)
    handler.send_header("Content-Type","text/plain")
    handler.send_header("Cache-Control","no-store")
    handler.send_header("Content-Length",str(len(token)))
    handler.end_headers()
    handler.wfile.write(token.encode("ascii"))


if __name__ == "__main__":
    from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
    from urllib.parse import unquote, urlsplit

    class Market(SimpleHTTPRequestHandler):
        def do_POST(self):
            if self.path != "/api/story-chapter":
                self.send_error(404)
                return
            chapter_request(self, "kirasshowbox", "kirabridge")

        def send_head(self):
            path = unquote(urlsplit(self.path).path)
            local = Path(self.translate_path(self.path)).resolve()
            if (self.headers.get("Host") not in {"127.0.0.1:8000", "localhost:8000"}
                    or any(p.startswith(".") for p in path.split("/"))
                    or (local != Path.cwd() and Path.cwd() not in local.parents) or local.suffix == ".py"):
                self.send_error(403)
                return None
            return super().send_head()

        def list_directory(self, path):
            self.send_error(403)
            return None

    os.chdir(Path(__file__).resolve().parent)
    with ThreadingHTTPServer(("127.0.0.1", 8000), Market) as host:
        host.serve_forever()
