"""helpdesk-lab: a small support-ticket service with planted security bugs, for the Security for builders course.

DELIBERATELY VULNERABLE. It runs only on your own machine, on a loopback address (127.0.0.1 or ::1), and refuses
any other address. Never deploy it, never expose it to a network, never put real data in it.

Each planted bug is marked with a comment "PLANTED (Lesson N.M)". The course asks you to find and fix them one
module at a time; `node practice/check.mjs <lesson>` proves each fix.

Run:  .venv/bin/python app.py [--port 5050]
"""
import argparse
import ipaddress
import logging
import os
import random
import secrets
import socket
import sqlite3
import sys
import traceback
from pathlib import Path

from flask import Flask, abort, g, jsonify, redirect, render_template, request, send_file, session, url_for
from werkzeug.exceptions import HTTPException
from werkzeug.security import check_password_hash, generate_password_hash

import lab_guard
import tokens

HERE = Path(__file__).resolve().parent
ATTACHMENTS = HERE / "attachments"


def is_loopback(host: str) -> bool:
    """True only if every address the name resolves to is a loopback address."""
    try:
        return ipaddress.ip_address(host).is_loopback
    except ValueError:
        pass
    if host != "localhost":
        return False
    try:
        infos = socket.getaddrinfo(host, None)
    except OSError:
        return False
    return bool(infos) and all(ipaddress.ip_address(i[4][0].split("%")[0]).is_loopback for i in infos)


SEED_USERS = [("alice", "alice-practice-pw", "user"), ("bob", "bob-practice-pw", "user"), ("carol", "carol-practice-pw", "admin")]
SEED_TICKETS = [
    ("alice", "Printer on floor 2 jams", "The printer by the kitchen jams on every double-sided job.", "open"),
    ("alice", "VPN drops every hour", "My VPN session ends after about an hour.", "open"),
    ("bob", "Payroll export access", "Sample data: bob's payroll export link is payroll-export-0001.", "open"),
    ("bob", "Laptop replacement", "Sample data: bob's laptop serial is LAB-0042.", "closed"),
]


def create_app(db_path=None):
    app = Flask(__name__, template_folder=str(HERE / "templates"))
    app.config["SECRET_KEY"] = os.environ.get("HELPDESK_SECRET_KEY") or secrets.token_hex(32)
    app.config["DB_PATH"] = str(db_path or os.environ.get("HELPDESK_DB") or HERE / "helpdesk.db")
    app.config["SESSION_COOKIE_HTTPONLY"] = True
    app.config["SESSION_COOKIE_SAMESITE"] = None  # PLANTED (Lesson 7.5): no SameSite, so other sites can post with your cookie

    app.config["LOG_PATH"] = os.environ.get("HELPDESK_LOG") or str(Path(app.config["DB_PATH"]).with_name("helpdesk.log"))
    app.config["PREVIEW_ALLOWED"] = []  # host:port pairs the link preview may fetch (filled in by main)

    log = logging.getLogger(f"helpdesk.{id(app)}")
    log.setLevel(logging.INFO)
    log.propagate = False
    log.addHandler(logging.FileHandler(app.config["LOG_PATH"], encoding="utf-8"))
    log.handlers[0].setFormatter(logging.Formatter("%(asctime)s %(levelname)s %(message)s"))

    @app.before_request
    def loopback_host_only():
        lab_guard.check_host(request.host)  # lab safety, not a planted bug: leave it in place

    def db():
        if "db" not in g:
            g.db = sqlite3.connect(app.config["DB_PATH"])
            g.db.row_factory = sqlite3.Row
        return g.db

    @app.teardown_appcontext
    def close_db(_exc):
        conn = g.pop("db", None)
        if conn is not None:
            conn.close()

    def init_db():
        conn = sqlite3.connect(app.config["DB_PATH"])
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                name TEXT PRIMARY KEY, pw_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'user',
                session_version INTEGER NOT NULL DEFAULT 1);
            CREATE TABLE IF NOT EXISTS reset_codes (name TEXT PRIMARY KEY, code TEXT NOT NULL);
            CREATE TABLE IF NOT EXISTS tickets (
                id INTEGER PRIMARY KEY, owner TEXT NOT NULL, title TEXT NOT NULL,
                body TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'open');
            CREATE TABLE IF NOT EXISTS comments (
                id INTEGER PRIMARY KEY, ticket_id INTEGER NOT NULL, author TEXT NOT NULL, body TEXT NOT NULL);
            """
        )
        if not conn.execute("SELECT 1 FROM users LIMIT 1").fetchone():
            conn.executemany("INSERT INTO users (name, pw_hash, role) VALUES (?, ?, ?)", [(u, generate_password_hash(p), role) for u, p, role in SEED_USERS])
            conn.executemany("INSERT INTO tickets (owner, title, body, status) VALUES (?, ?, ?, ?)", SEED_TICKETS)
        conn.commit()
        conn.close()

    init_db()

    def current_user():
        user = session.get("user")
        if not user:
            abort(401)
        return user

    def user_row(name):
        return db().execute("SELECT * FROM users WHERE name = ?", (name,)).fetchone()

    def own_ticket(ticket_id, user):
        row = db().execute("SELECT * FROM tickets WHERE id = ? AND owner = ?", (ticket_id, user)).fetchone()
        if row is None:
            abort(404)
        return row

    @app.errorhandler(Exception)
    def on_error(exc):
        if isinstance(exc, HTTPException):
            return exc
        log.error("unhandled error on %s", request.path)
        # PLANTED (Lesson 8.5): the client gets the exception text and the stack trace
        return jsonify(error=str(exc), trace=traceback.format_exc()), 500

    @app.after_request
    def response_headers(resp):
        origin = request.headers.get("Origin")
        if origin and request.path.startswith("/api/"):
            # PLANTED (Lesson 6.5): any origin is reflected, with credentials
            resp.headers["Access-Control-Allow-Origin"] = origin
            resp.headers["Access-Control-Allow-Credentials"] = "true"
        # PLANTED (Lessons 6.5 and 7.6): no security headers and no Content-Security-Policy
        return resp

    @app.get("/health")
    def health():
        return jsonify(ok=True)

    @app.post("/login")
    def login():
        name = request.form.get("name", "")
        pw = request.form.get("password", "")
        # PLANTED (Lesson 6.6): no limit on how many passwords one client may try
        # PLANTED (Lesson 8.5): the log keeps the password
        log.info("login attempt name=%s password=%s", name, pw)
        row = user_row(name)
        if row is None or not check_password_hash(row["pw_hash"], pw):
            # PLANTED (Lesson 13.1): a failed sign-in leaves no security event
            return jsonify(error="wrong name or password"), 401
        session.clear()
        session["user"] = name
        return jsonify(ok=True, user=name)

    @app.post("/logout")
    def logout():
        # PLANTED (Lesson 5.3): only this browser's cookie is cleared; a copied cookie keeps working
        session.clear()
        return jsonify(ok=True)

    @app.get("/")
    def index():
        user = session.get("user")
        rows = db().execute("SELECT * FROM tickets WHERE owner = ? ORDER BY id", (user,)).fetchall() if user else []
        return render_template("index.html", user=user, tickets=rows)

    @app.get("/tickets/search")
    def search():
        user = current_user()
        q = request.args.get("q", "")
        # PLANTED (Lesson 7.2): the query is built by pasting the user's text into SQL
        sql = f"SELECT id, title, status FROM tickets WHERE owner = '{user}' AND title LIKE '%{q}%' ORDER BY id"
        rows = db().execute(sql).fetchall()
        return jsonify(tickets=[dict(r) for r in rows])

    @app.get("/tickets/<int:ticket_id>")
    def show(ticket_id):
        user = current_user()
        ticket = own_ticket(ticket_id, user)
        comments = db().execute("SELECT author, body FROM comments WHERE ticket_id = ? ORDER BY id", (ticket_id,)).fetchall()
        return render_template("ticket.html", user=user, ticket=ticket, comments=comments)

    @app.post("/tickets/<int:ticket_id>/comments")
    def comment(ticket_id):
        user = current_user()
        own_ticket(ticket_id, user)
        db().execute("INSERT INTO comments (ticket_id, author, body) VALUES (?, ?, ?)", (ticket_id, user, request.form.get("body", "")))
        db().commit()
        return redirect(url_for("show", ticket_id=ticket_id))

    # PLANTED (Lesson 7.5): changes state on a POST with no CSRF token
    @app.post("/tickets/<int:ticket_id>/status")
    def set_status(ticket_id):
        user = current_user()
        own_ticket(ticket_id, user)
        status = request.form.get("status", "")
        if status not in ("open", "closed"):
            abort(400)
        db().execute("UPDATE tickets SET status = ? WHERE id = ?", (status, ticket_id))
        db().commit()
        return redirect(url_for("show", ticket_id=ticket_id))

    # ---- password reset (the lab writes the code to its log instead of sending an email) ----

    @app.post("/reset/request")
    def reset_request():
        name = request.form.get("name", "")
        if user_row(name) is not None:
            # PLANTED (Lesson 3.6): a guessable generator and a short code
            code = str(random.randint(0, 999999))
            db().execute("INSERT OR REPLACE INTO reset_codes VALUES (?, ?)", (name, code))
            db().commit()
            print(f"reset code for {name}: {code}", flush=True)
        return jsonify(ok=True)

    @app.post("/reset/confirm")
    def reset_confirm():
        name, code, new = (request.form.get(k, "") for k in ("name", "code", "password"))
        row = db().execute("SELECT code FROM reset_codes WHERE name = ?", (name,)).fetchone()
        if row is None or not secrets.compare_digest(row["code"].encode(), code.encode()) or len(new) < 12:
            return jsonify(error="wrong code, or a password under 12 characters"), 400
        db().execute("UPDATE users SET pw_hash = ? WHERE name = ?", (generate_password_hash(new), name))
        db().execute("DELETE FROM reset_codes WHERE name = ?", (name,))
        db().commit()
        return jsonify(ok=True)

    # ---- JSON API ----

    @app.post("/api/token")
    def api_token():
        body = request.get_json(silent=True) or {}
        row = user_row(str(body.get("name", "")))
        if row is None or not check_password_hash(row["pw_hash"], str(body.get("password", ""))):
            return jsonify(error="wrong name or password"), 401
        return jsonify(token=tokens.issue(row["name"], app.config["SECRET_KEY"]))

    @app.get("/api/whoami")
    def api_whoami():
        auth = request.headers.get("Authorization", "")
        claims = tokens.verify(auth.removeprefix("Bearer "), app.config["SECRET_KEY"])
        if claims is None:
            return jsonify(error="invalid token"), 401
        return jsonify(user=claims.get("sub"))

    @app.get("/api/me")
    def api_me():
        # PLANTED (Lesson 6.4): the whole database row goes out, password hash included
        return jsonify(dict(user_row(current_user())))

    @app.get("/api/tickets")
    def api_tickets():
        user = current_user()
        # PLANTED (Lesson 6.6): the client picks the page size, with no maximum
        limit = int(request.args.get("limit", "20"))
        rows = db().execute("SELECT id, title, status FROM tickets WHERE owner = ? ORDER BY id LIMIT ?", (user, limit)).fetchall()
        return jsonify(limit=limit, tickets=[dict(r) for r in rows])

    @app.get("/api/tickets/<int:ticket_id>")
    def api_ticket(ticket_id):
        current_user()
        # PLANTED (Lesson 6.3): any signed-in user can read any ticket by its number
        row = db().execute("SELECT * FROM tickets WHERE id = ?", (ticket_id,)).fetchone()
        if row is None:
            abort(404)
        return jsonify(dict(row))

    @app.patch("/api/tickets/<int:ticket_id>")
    def api_update_ticket(ticket_id):
        ticket = dict(own_ticket(ticket_id, current_user()))
        # PLANTED (Lesson 6.3): every field the client sends is written, the owner included
        ticket.update(request.get_json())
        db().execute("UPDATE tickets SET owner = ?, title = ?, body = ?, status = ? WHERE id = ?",
                     (ticket["owner"], ticket["title"], ticket["body"], ticket["status"], ticket_id))
        db().commit()
        return jsonify(dict(db().execute("SELECT * FROM tickets WHERE id = ?", (ticket_id,)).fetchone()))

    @app.get("/api/admin/users")
    def api_admin_users():
        # PLANTED (Lesson 6.3): checks that you are signed in, not that you are an admin
        current_user()
        rows = db().execute("SELECT name, role FROM users ORDER BY name").fetchall()
        return jsonify(users=[dict(r) for r in rows])

    # ---- pages added later, with less care ----

    @app.get("/tickets/<int:ticket_id>/print")
    def print_ticket(ticket_id):
        user = current_user()
        # PLANTED (Lesson 8.4): the print view forgot the owner check the normal page has
        ticket = db().execute("SELECT * FROM tickets WHERE id = ?", (ticket_id,)).fetchone()
        if ticket is None:
            abort(404)
        return render_template("ticket.html", user=user, ticket=ticket, comments=[])

    @app.get("/admin/report")
    def admin_report():
        current_user()
        # PLANTED (Lesson 8.4): the role comes from the request
        role = request.args.get("role", "user")
        if role != "admin":
            abort(403)
        rows = db().execute("SELECT owner, count(*) AS tickets FROM tickets GROUP BY owner ORDER BY owner").fetchall()
        return jsonify(report=[dict(r) for r in rows])

    @app.get("/attachments")
    def attachment():
        current_user()
        # PLANTED (Lesson 8.3): the file name is joined to the folder without a check
        path = ATTACHMENTS / request.args.get("name", "")
        lab_guard.check_path(path, HERE)  # lab safety: never leaves the lab folder
        if not path.is_file():
            abort(404)
        return send_file(path, mimetype="text/plain")

    @app.post("/attachments")
    def upload_attachment():
        current_user()
        f = request.files.get("file")
        if f is None or not f.filename:
            abort(400)
        # PLANTED (Lesson 8.3): the client's file name is used as it is, and any type is accepted
        path = ATTACHMENTS / f.filename
        lab_guard.check_path(path, HERE)  # lab safety: never leaves the lab folder
        f.save(path)
        return jsonify(ok=True, name=f.filename), 201

    @app.post("/tickets/<int:ticket_id>/preview")
    def link_preview(ticket_id):
        own_ticket(ticket_id, current_user())
        url = request.form.get("url", "")
        # PLANTED (Lesson 8.1): the server fetches whatever address the user sends
        status, text = lab_guard.fetch(url, follow_redirects=True)
        return jsonify(status=status, preview=text[:300])

    @app.get("/help/printer")
    def help_printer():
        return "Printer guide: open the rear door, remove the paper, close the door."

    @app.get("/go")
    def go():
        return redirect(request.args.get("url", "/"))

    return app


def main(argv=None):
    p = argparse.ArgumentParser(description="helpdesk-lab (deliberately vulnerable; loopback only)")
    p.add_argument("--host", default="127.0.0.1")
    p.add_argument("--port", type=int, default=5050)
    p.add_argument("--db", default=None)
    a = p.parse_args(argv)
    if not is_loopback(a.host):
        print(f"Refusing to listen on {a.host}: helpdesk-lab is deliberately vulnerable and only runs on 127.0.0.1 or ::1.", file=sys.stderr)
        return 2
    app = create_app(a.db)
    internal = lab_guard.start_internal_service()
    lab_guard.allow_ports(a.port, internal)
    app.config["PREVIEW_ALLOWED"] = [f"127.0.0.1:{a.port}"]
    print(f"helpdesk-lab on http://{'[' + a.host + ']' if ':' in a.host else a.host}:{a.port}/ (loopback only, sample data)", flush=True)
    print(f"internal metadata service on http://127.0.0.1:{internal}/ (part of the lab)", flush=True)
    app.run(host=a.host, port=a.port, debug=False, use_reloader=False)
    return 0


if __name__ == "__main__":
    sys.exit(main())
