# Lesson 7.5 · Cross-site request forgery (CSRF)

**Covers:** what cross-site request forgery is and why cookies make it possible; the `SameSite` cookie setting and what it does not cover; anti-forgery tokens; which requests need them and how APIs differ; adding both to your own lab and proving it. **Does not cover:** how cookies and CORS work (the API Design course, [Lesson 1.5](https://naguipinetta.github.io/api-design-course/learn/modules/m01-http-essentials/1-5-cookies-and-cors)); reflecting any origin in CORS ([Lesson 6.5](../m06-api-security/6-5-security-headers-and-cors.md)); sessions and sign-out ([Lesson 5.3](../m05-identity-and-access/5-3-sessions-and-tokens-keeping-someone-signed-in.md)); scripts inside your own pages ([Lesson 7.4](7-4-cross-site-scripting-xss.md)).

## 1 · The idea

Picture a signature stamp that your assistant applies to every letter leaving your desk. A visitor slips a letter of their own into the outgoing tray. It goes out stamped, and the bank sees your stamp.

The stamp is your **session cookie**, the value your browser stores after you sign in and attaches by itself to requests for that site. **Cross-site request forgery (CSRF)** is a page on another site making your browser send a request to your service. The other page can't read the answer. It doesn't need to: the change has happened.

All it takes is a form, submitted by the page itself. The lab's status route accepts it:

```python
# PLANTED (Lesson 7.5): changes state on a POST with no CSRF token
@app.post("/tickets/<int:ticket_id>/status")
def set_status(ticket_id):
    user = current_user()
```

It asks who you are, which the cookie answers. It never asks whether you meant to do this.

**CORS does not stop it.** CORS decides whether another origin may read a response. A plain form post is sent without asking first.

**Layer 1: `SameSite`.** A cookie attribute that says when the browser attaches the cookie to requests started by another **site**. `Strict` never does. `Lax` does so only when you navigate to the site at top level with a safe method, such as following a link. `None` always does, and requires `Secure`. The lab sets the option to Python's `None`, which sends **no attribute at all**. Some browsers, Chromium-based ones among them, then apply `Lax` with an exception that lets a `POST` through for two minutes after the cookie is set; others may send the cookie. Say what you mean: set `Lax`.

`SameSite` is not the whole answer. A "site" is wider than an origin: ports are ignored, and sibling subdomains such as `blog.example.com` and `app.example.com` share a site. `Lax` also lets top-level `GET` navigations through, so a `GET` must never change anything.

**Layer 2: a token.** The server creates a random value, keeps it in the session, and writes it into each of its own forms:

```html
<input type="hidden" name="csrf_token" value="{{ csrf_token }}">
```

A request that changes something must send it back, and the server compares the two. The other site can make your browser send the cookie, but it can't read your pages, so it can't learn the token. Most frameworks have this built in (Django does; Flask has extensions such as Flask-WTF). Prefer the built-in one. In the lab you write the few lines yourself to see them work.

**APIs.** A client that sends a token in an `Authorization` header is not exposed in this way, because the browser never adds that header by itself. An API that accepts the session cookie is exposed. In the lab, the `/api` routes that change data accept only `PATCH` with JSON; another origin must ask permission with a **preflight** request before sending that, so CORS does guard it. That holds only while CORS is strict, and the lab's is not until [Lesson 6.5](../m06-api-security/6-5-security-headers-and-cors.md).

**What a token does not stop.** A script injected into your own page can read the token, so XSS defeats it. Fix both.

## 2 · Why it matters

- **The logs look normal.** The request comes from the real user's browser, address and session.
- **State changes are the target.** Change an email address, add an admin, approve a payment.
- **Defaults differ.** Relying on whatever the browser does when you say nothing leaves your users with different protection.
- **It is cheap to close.** One cookie setting and one check in one place cover every form.

## 3 · Try it

Twenty-five minutes, on your own lab. Use two terminals.

1. Start the lab in the first terminal:

```bash
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py
```

2. In the second, sign in as alice and look at the cookie and the tickets:

```bash
cd ~/security-practice/helpdesk-lab
curl -s -i -c jar.txt -d name=alice -d password=alice-practice-pw http://127.0.0.1:5050/login
curl -s -b jar.txt http://127.0.0.1:5050/api/tickets
```

3. Play the forged request: only the cookie, an `Origin` header naming another site, and no proof that alice meant it:

```bash
curl -s -i -b jar.txt -H "Origin: http://elsewhere.example" -d status=closed http://127.0.0.1:5050/tickets/2/status
curl -s -b jar.txt http://127.0.0.1:5050/api/tickets
```

4. In `app.py`, change the `SESSION_COOKIE_SAMESITE` line to:

```python
    app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
```

5. In `app.py`, find `loopback_host_only` and add below it, at the same indentation:

```python
    @app.before_request
    def csrf_protect():
        if request.method in ("GET", "HEAD", "OPTIONS") or request.path == "/login" or request.path.startswith("/api/"):
            return
        if "user" not in session:
            return  # no session, so there is nothing for a forged request to borrow
        sent = request.form.get("csrf_token", "")
        if not sent or not secrets.compare_digest(sent.encode(), session.get("csrf_token", "").encode()):
            abort(400, "missing or wrong CSRF token")

    @app.context_processor
    def csrf_value():
        if "user" in session:
            session.setdefault("csrf_token", secrets.token_urlsafe(32))
        return {"csrf_token": session.get("csrf_token", "")}
```

6. Add the hidden `csrf_token` field from section 1 inside both forms in `templates/ticket.html`. In `templates/index.html`, add this below the "Tickets for" heading:

```html
<form action="/logout" method="post"><input type="hidden" name="csrf_token" value="{{ csrf_token }}"> <button>Sign out</button></form>
```

7. Restart the lab, sign in again with the first command of step 2, and repeat step 3 with `status=open`. Then make an honest request. The page view stores the token in the session, so keep the cookie with `-c`:

```bash
TOKEN=$(curl -s -c jar.txt -b jar.txt http://127.0.0.1:5050/ | sed -n 's/.*name="csrf_token" value="\([^"]*\)".*/\1/p')
curl -s -b jar.txt -o /dev/null -w '%{http_code}\n' -d status=open -d "csrf_token=$TOKEN" http://127.0.0.1:5050/tickets/2/status
```

8. Check your work, then commit:

```bash
node ~/security-course/practice/check.mjs 7.5
git commit -am "Require a CSRF token and set SameSite=Lax"
```

**What you should see:** (2) A `Set-Cookie` line ending `HttpOnly; Path=/`, with no `SameSite`, and two open tickets. (3) `302 FOUND`, and ticket 2 is now `closed`. (7) The repeat of step 3 gives `400 BAD REQUEST` with `missing or wrong CSRF token`. The honest request prints `302`. A new login shows `SameSite=Lax`. (8) Five ✓ lines and `5 of 5 checks pass.`

From now on, a `POST` with a signed-in cookie needs the token, also in your own `curl` commands: fetch it as in step 7.

## 4 · On your service

Read-only first.

1. Look at the `Set-Cookie` header of your sign-in response. Which `SameSite` value does it name?
2. Find out whether your framework's CSRF protection is on, and list every route that opts out.
3. List routes that change state on `GET`. Each is a finding.
4. Decide how your API authenticates browsers: cookie or header. If cookie, name its CSRF defence.
5. On a test copy, send one state-changing request without the token and confirm the refusal.

A token added to a live service can break forms, scripts and integrations, so agree the rollout with your team first.

Questions to bring to the team: Which routes are exempt, and who decided? Do we trust every subdomain of our site? Is sign-in itself protected, so nobody can log our user into someone else's account?

## 5 · Check yourself

1. Why does the server accept a forged request? **The browser attaches the session cookie by itself, and the route checks only who the user is.**
2. Why can't the other site send the right token? **It can't read your pages, so it never learns the value.**
3. Name one thing `SameSite=Lax` leaves open. **Requests from a sibling subdomain, or a top-level GET that changes state.**
4. When is an API free of CSRF? **When it takes credentials only from a header the client adds itself, such as `Authorization`, and never from a cookie.**
5. Does a CSRF token help against XSS? **No. A script in your page can read the token.**

## 6 · Record note

In section 7 of your [Security record](../../kit/security-record.md), write how state-changing requests are protected: the `SameSite` value, the token mechanism, every exempt route and why. Mark each line decided, guess (?) or open. The lab's sign-in form is still exempt: note how your service handles its own.

<details>

<summary>Sources and further reading</summary>

- MDN, Set-Cookie, `SameSite`: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie (checked 2026-12-22).
- MDN, the meaning of "site": https://developer.mozilla.org/en-US/docs/Glossary/Site
- MITRE CWE-352, cross-site request forgery: https://cwe.mitre.org/data/definitions/352.html
- OWASP Cheat Sheet Series, Cross-Site Request Forgery Prevention: https://cheatsheetseries.owasp.org/

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

Picture a stamp with your signature that goes on every letter leaving your desk. A visitor slips their own letter into the tray, and the bank sees your stamp.

The stamp is your session cookie. Your browser attaches it by itself. Cross-site request forgery is a page on another site making your browser send a request to your service. It can't read the answer, and it doesn't need to. The change has happened.

In our lab, the status route asks who you are, and never asks whether you meant it. Cross-origin rules don't help: they decide who may read a response, and a plain form post is sent anyway.

Because the request comes from the real user's browser and session, the logs look normal.

The first layer is the same site cookie setting. Strict never sends the cookie from another site. Lax allows only safe top level navigation, like following a link. None always sends it. The lab says nothing at all, and browsers differ in what they do then. So set lax. It is not the whole answer: subdomains count as the same site, and a get request must never change anything.

The second layer is a token. The server puts a random value in the session and in each of its own forms, and a request that changes something must send it back. The other site can't read your pages, so it can't learn the value.

Most frameworks have this protection built in, and you should prefer the built-in one.

An API that takes a token in a header isn't exposed this way. An API that takes your cookie is. And a script injected into your own page can read the token, so fix cross-site scripting too.

In the lab you first send a request that carries only the cookie, and the ticket closes. Then you set lax, add one check that runs before requests, and put the token in each form. Now the same request is refused, and an honest one with the token still works. Your own command line requests need the token from now on too.

On your own service, start read only. Look at the cookie, the framework setting, the exempt routes and any change made by a get request. And agree a rollout with your team, because a new token can break forms, scripts and integrations.

</details>
