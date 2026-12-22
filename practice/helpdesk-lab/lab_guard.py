"""Safety rails for helpdesk-lab. NOT part of the exercises: leave this file as it is.

The lab has real bugs, so this file limits what they can reach: requests must name a loopback host (which also
stops DNS rebinding from a web page), file access stays inside the lab folder, and the link preview can only
reach the lab itself and its small fake "internal" service.
"""
import http.server
import json
import os
import threading
import urllib.error
import urllib.request
from pathlib import Path
from urllib.parse import urlsplit

from flask import abort

_ports = set()


def check_host(host_header):
    host = urlsplit("//" + host_header).hostname
    allowed = {"127.0.0.1", "localhost", "::1"}
    if os.environ.get("HELPDESK_ALLOW_DOCKER") == "1":  # Lesson 14.4: ZAP in a container on this computer
        allowed.add("host.docker.internal")
    if host not in allowed:
        abort(400)


def check_path(path, root):
    if not Path(path).resolve().is_relative_to(Path(root).resolve()):
        abort(400, "lab guard: that path is outside the lab folder")


def allow_ports(*ports):
    _ports.update(ports)


def _check_url(url):
    u = urlsplit(url)
    if u.scheme != "http" or u.hostname not in ("127.0.0.1", "localhost") or u.port not in _ports:
        abort(400, "lab guard: the preview only reaches this lab and its internal service")


class _Redirects(urllib.request.HTTPRedirectHandler):
    def __init__(self, follow):
        self.follow = follow

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if not self.follow:
            return None
        _check_url(newurl)
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def fetch(url, follow_redirects):
    """Fetch a page of the lab. Returns (status, text)."""
    _check_url(url)
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}), _Redirects(follow_redirects))
    try:
        with opener.open(url, timeout=5) as r:
            return r.status, r.read(65536).decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        return e.code, ""


class _Internal(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        body = json.dumps({"service": "internal-metadata", "note": "sample data: only the lab's own server should read this"}).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):
        pass


def start_internal_service():
    """A tiny service on a free loopback port that stands in for a cloud metadata endpoint. Returns the port."""
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), _Internal)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv.server_address[1]
