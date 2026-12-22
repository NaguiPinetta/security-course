# Lesson 6.5 · Security headers and CORS

**Covers:** four response headers and what each one stops; what CORS permits and how reflecting any origin with credentials gives a stranger's page your users' data; the fix in helpdesk-lab, built so that more headers can be added. **Does not cover:** how CORS and cookies work (the API Design course, [Lesson 1.5](https://naguipinetta.github.io/api-design-course/learn/modules/m01-http-essentials/1-5-cookies-and-cors)); Content-Security-Policy, which [Lesson 7.6](../m07-secure-coding-injection-and-the-browser/7-6-output-encoding-and-content-security-policy.md) adds to the same function; cross-site request forgery ([Lesson 7.5](../m07-secure-coding-injection-and-the-browser/7-5-cross-site-request-forgery-csrf.md)).

## 1 · The idea

A parcel carries labels: fragile, this way up, do not leave outside. The labels do not change what is inside. They tell the person handling it what not to do. **Response headers** are labels for the browser. Without them, the browser falls back to its old, more forgiving habits.

Each header closes one browser behaviour:

| Header and value | What it tells the browser |
|---|---|
| `X-Content-Type-Options: nosniff` | Believe the declared content type; do not guess that a text file is a script. |
| `X-Frame-Options: DENY` | Do not show this page inside a frame, so another site cannot lay invisible controls over it (**clickjacking**). |
| `Referrer-Policy: no-referrer` | Do not tell the next site which address the user came from. |
| `Cache-Control: no-store` | Keep no copy. Right for personal data; wrong for files that should be cached. |

Two more belong on the list. `Strict-Transport-Security` (HSTS) tells the browser to use only HTTPS for this site; add it where the service really is on HTTPS, which the lab on plain `127.0.0.1` is not. `Content-Security-Policy` limits what a page may load and run; it needs its own lesson, 7.6. Its `frame-ancestors` rule is the newer way to control framing, and `X-Frame-Options` still works for older browsers.

**CORS** (cross-origin resource sharing) is different. An **origin** is scheme, host and port together. By default a browser does not let a page from one origin read responses from another. CORS is a permission the server gives to lift that rule for a named origin. Here is what the lab does:

```python
origin = request.headers.get("Origin")
if origin and request.path.startswith("/api/"):
    resp.headers["Access-Control-Allow-Origin"] = origin
    resp.headers["Access-Control-Allow-Credentials"] = "true"
```

Whatever origin asks is echoed back, with **credentials** (cookies) allowed. It reads as "anyone may read this, as the signed-in user". If a user visits a hostile page and their browser sends the lab's cookie with that page's request, the page reads their data. Browsers differ in which cookies they send across sites, and a page on a sibling subdomain or another local port already counts as the same site, so do not rely on the cookie setting alone.

Browsers refuse the shortcut `*` together with credentials. Echoing the origin gets around that protection, which is why it is worse than it looks. The fix is a short list you wrote:

```python
TRUSTED_ORIGINS = {"http://localhost:5173"}  # example: the address of your own front end
...
if origin in TRUSTED_ORIGINS and request.path.startswith("/api/"):
```

Compare the whole origin exactly. "Ends with `example.com`" also matches a domain someone else registered. Add `Vary: Origin`, so a shared cache does not give one origin's answer to another. If your front end is served from the same origin as the API, you need no CORS headers at all.

CORS controls which pages may **read** a response in a browser. It does not stop `curl`, a server or a script, so it is never a replacement for authentication.

**Set headers in one place.** The lab has one function that runs after every request, errors included. Keep the headers in a dictionary there, so the next one is one line:

```python
SECURITY_HEADERS = {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    "Cache-Control": "no-store",
}
```

## 2 · Why it matters

- **A reflected origin undoes a browser protection.** The same-origin rule is one reason a random web page cannot read your account.
- **Headers are cheap.** A few lines, set once, cover every route, including ones written later.
- **They are easy to lose.** A new proxy or framework upgrade can drop a header silently, so test for them.

## 3 · Try it

Twenty minutes, against your own lab on `127.0.0.1`, under the [rules of engagement](../m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md).

1. Start the lab in the first terminal:

```bash
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py
```

2. In the second terminal, sign in as alice:

```bash
cd ~/security-practice/helpdesk-lab
curl -s -c jar.txt -d name=alice -d password=alice-practice-pw http://127.0.0.1:5050/login
```

3. Ask for your record while claiming to come from another site. `-D -` prints the response headers:

```bash
curl -s -D - -o /dev/null -b jar.txt -H "Origin: http://other.example" http://127.0.0.1:5050/api/me
```

4. Fix `app.py`:
   - above `@app.after_request`, add the `TRUSTED_ORIGINS` and `SECURITY_HEADERS` definitions;
   - as the first lines inside `response_headers`, add `resp.headers.update(SECURITY_HEADERS)` and `resp.vary.add("Origin")`;
   - change the condition to `if origin in TRUSTED_ORIGINS and request.path.startswith("/api/"):`.

   Leave the `PLANTED (Lessons 6.5 and 7.6)` comment and `return resp` where they are.

5. Stop the lab, start it again, sign in again, and repeat step 3. Then send your trusted origin, and look at a page with no sign-in:

```bash
curl -s -D - -o /dev/null -b jar.txt -H "Origin: http://localhost:5173" http://127.0.0.1:5050/api/me
curl -s -D - -o /dev/null http://127.0.0.1:5050/health
```

6. Paste the output of the `/health` request and of the step 3 request into this lesson's two check cards.

7. Check your work, then commit:

```bash
node ~/security-course/practice/check.mjs 6.5
git commit -am "Send security headers and allow only listed origins"
```

**What you should see:** (3) `Access-Control-Allow-Origin: http://other.example` and `Access-Control-Allow-Credentials: true`. (5) For `other.example`, no `Access-Control` lines, and the four new headers. For `localhost:5173`, both `Access-Control` lines and `Vary: Origin, Cookie`. For `/health`, the four headers. A `Server:` line with version numbers remains: the development server adds it. (6) Both cards pass. The headers card also reminds you about HSTS and about the version numbers in `Server:`. (7) Five ✓ lines and `5 of 5 checks pass.` Then one file changed.

## 4 · On your service

Read-only first.

1. Fetch the headers of your home page, one API response and one error, from a test environment: `curl -s -D - -o /dev/null` followed by the address.
2. Find where headers are set: application, proxy, CDN. Note who owns each place.
3. Send a made-up `Origin` to an API route and see whether it comes back.
4. Before changing CORS or HSTS, agree with your team first. A wrong list breaks a front end, and browsers remember HSTS for as long as its `max-age` says.

Questions to bring to the team: Which origins do we trust, and why each? Do our tests fail if a header disappears?

## 5 · Check yourself

1. What does `nosniff` stop? **The browser guessing a content type other than the declared one.**
2. Why is echoing the request's origin with credentials dangerous? **It lets any origin read responses as the signed-in user.**
3. Does CORS stop a script on someone's server from calling your API? **No. It only controls what browser pages may read.**
4. When do you add HSTS? **When the service really is served over HTTPS.**
5. You serve the front end and the API from one origin. What CORS headers do you need? **None.**

## 6 · Record note

In section 6 of your [Security record](../../kit/security-record.md), write which security headers your service sends, where they are set, and each trusted origin with its reason. Mark each entry decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- MDN Web Docs, Cross-Origin Resource Sharing: https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS
- MDN Web Docs, X-Frame-Options (checked 2026-12-22): https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Frame-Options
- RFC 6797, HTTP Strict Transport Security: https://www.rfc-editor.org/rfc/rfc6797
- MITRE CWE-942, Permissive Cross-domain Security Policy with Untrusted Domains: https://cwe.mitre.org/data/definitions/942.html

All text, code and examples in this lesson are original. roadmap.sh (API Security Best Practices) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A parcel carries labels: fragile, this way up. They don't change what's inside. They tell the handler what not to do. Response headers are labels for the browser.

Four to start with. No sniff tells the browser to believe the declared content type. Frame options deny stops another site framing your page and laying invisible controls over it. A referrer policy of no referrer keeps your addresses from other sites. And cache control no store keeps no copy of personal data.

Two more belong on the list. Strict transport security, for services really on HTTPS. And a content security policy, which gets its own lesson in module seven.

CORS is different. By default, a page from one origin may not read responses from another. An origin is scheme, host and port. CORS is the server giving permission. Our lab echoes back whatever origin asks, with cookies allowed. That says anyone may read this as the signed-in user. Browsers refuse a star with cookies, and echoing gets around that.

The fix is a short list of origins you wrote, compared exactly. Add the vary origin header, so caches don't mix answers up. If your front end and API share one origin, you need none of this. And remember CORS only limits browser pages. It doesn't stop a script, so it never replaces signing in.

Set the headers in one function that runs after every request, from one dictionary, so the next header is one line. They're cheap, and easy to lose in an upgrade, so test them.

Now try it on your own lab. Sign in as alice, then ask for your record while claiming to come from another site. The lab says yes, you may read it, with cookies. Add the two definitions, apply the headers, and change one condition. Restart. The strange origin now gets no permission. Your listed front end still does. Every response carries the four headers. The server line with version numbers stays, because the development server adds it. Paste the headers into the two cards, and run the check.

On your service, fetch the headers of a page, an API response and an error. Find who sets them: application, proxy or delivery network. Send a made-up origin and see if it comes back. Agree with your team before changing CORS or transport security, because mistakes break front ends and browsers remember. Then write your headers and trusted origins in section six of the security record.

</details>
