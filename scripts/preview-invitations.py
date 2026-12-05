"""Serve invitation samples with the same media routes as the deployed site."""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import copyfileobj
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


MEDIA_ROUTES = {
    "/wedding-sample-media/assets/": "https://assets.saath.studio/",
    "/wedding-sample-media/showcase/": "https://saath.studio/showcase/",
    "/wedding-sample-media/monogram/": "https://logo.saath.studio/",
}


class InvitationHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        for prefix, origin in MEDIA_ROUTES.items():
            if self.path.startswith(prefix):
                self.serve_media(origin + self.path[len(prefix):])
                return
        super().do_GET()

    def serve_media(self, url):
        request = Request(url, headers={"User-Agent": "Mozilla/5.0"})
        if "Range" in self.headers:
            request.add_header("Range", self.headers["Range"])
        try:
            response = urlopen(request, timeout=20)
        except HTTPError as error:
            self.send_error(error.code)
            return
        except (URLError, TimeoutError):
            self.send_error(502, "Media could not be loaded")
            return
        with response:
            self.send_response(response.status)
            for name in ("Content-Type", "Content-Length", "Content-Range", "Cache-Control"):
                if name in response.headers:
                    self.send_header(name, response.headers[name])
            self.end_headers()
            try:
                copyfileobj(response, self.wfile)
            except (BrokenPipeError, ConnectionResetError):
                pass


if __name__ == "__main__":
    public = Path(__file__).resolve().parents[1] / "public"
    handler = partial(InvitationHandler, directory=str(public))
    with ThreadingHTTPServer(("127.0.0.1", 8766), handler) as server:
        server.serve_forever()
