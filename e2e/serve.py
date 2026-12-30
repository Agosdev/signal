"""Serve the exported tree at the same prefix as a project Pages site."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from pathlib import Path
from tempfile import TemporaryDirectory

export = Path(__file__).resolve().parents[1] / "out"
if not (export / "index.html").exists():
    raise SystemExit("Run npm run build:pages first.")
with TemporaryDirectory() as root:
    Path(root, "signal").symlink_to(export, target_is_directory=True)
    handler = partial(SimpleHTTPRequestHandler, directory=root)
    with ThreadingHTTPServer(("127.0.0.1", 4381), handler) as server:
        server.serve_forever()
