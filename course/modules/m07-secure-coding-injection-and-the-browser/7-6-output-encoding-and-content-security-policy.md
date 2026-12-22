# Lesson 7.6 · Output encoding and Content Security Policy

**Covers:** why each place in a page needs its own encoding: HTML text, attributes, URLs and JavaScript; what template autoescaping does and misses; Content Security Policy as a second layer in the browser; hashes, nonces and report-only mode; adding a policy to your own lab. **Does not cover:** the XSS bug itself ([Lesson 7.4](7-4-cross-site-scripting-xss.md)); the other security headers ([Lesson 6.5](../m06-api-security/6-5-security-headers-and-cors.md)); scanning a running service for headers ([Lesson 14.4](../m14-testing-your-own-systems/14-4-dynamic-testing-with-zap.md)).

## 1 · The idea

Picture one address written for three readers: on an envelope, spoken on the phone, and typed into a map. The address is the same, and each reader needs it in a different form, with different things spelled out.

A web page has several readers too. The HTML parser, the URL parser and the JavaScript engine each have their own special characters. **Output encoding** means writing a value so that the reader at that spot sees only data. The spot is called the **context**.

| Context | Example | What keeps it data |
|---|---|---|
| HTML text | `<p>{{ v }}</p>` | Autoescaping |
| Attribute | `<input value="{{ v }}">` | Autoescaping, with quotes around it |
| Whole link | `<a href="{{ v }}">` | Allow only `http:`, `https:` or your own paths |
| Part of a URL | `?q={{ v\|urlencode }}` | Percent-encoding |
| Inside a script | `const q = {{ v\|tojson }};` | A JSON encoder made for HTML |

Autoescaping replaces the characters that start tags and end quoted values: `<`, `>`, `&` and the quotes. It does not know your context. Without quotes around an attribute, a space ends the value and the rest becomes new attributes. In a link, `javascript:` has nothing to escape. In Jinja, `tojson` is safe inside a script element and in a single-quoted attribute, not in a double-quoted one.

The easiest contexts to get right are the ones you avoid: keep values out of inline scripts, style sheets and event attributes such as `onclick`. Put them in a `data-` attribute and let your script read it.

**Content Security Policy (CSP)** is a response header in which the server tells the browser what the page may load and run. It is a second layer: if one value slips through unescaped, the browser still refuses to run the injected script. A strict start for a page with no scripts is:

```
Content-Security-Policy: default-src 'none'; style-src 'sha256-<hash>'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'
```

`default-src 'none'` blocks everything that loads or runs unless another line allows it. Some directives do not fall back to it, so name these three: `form-action` (where forms may post), `base-uri` (what a `<base>` tag may set) and `frame-ancestors` (who may frame the page).

The lab's page has one `<style>` block. A **hash** of its exact text allows that block and no other. If your pages need inline scripts, use a **nonce**, a fresh random value for every response, written both in the header and on your own `<script nonce="...">` tags. Scripts in files of your own are allowed with `script-src 'self'`. Avoid `'unsafe-inline'` for scripts: it permits exactly what you are trying to stop.

A policy can break a working site. Send it first as `Content-Security-Policy-Report-Only`: the browser reports violations and blocks nothing. CSP also leaves the bug in place. Injected markup without script, such as a fake form or a misleading link, may still appear. Encode first, then add the policy.

**Repair a weak policy.** This response has a policy that does little:

```
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'
```

## 2 · Why it matters

- **Wrong context, no protection.** A value can be perfectly escaped for HTML and still run as a link or as script.
- **Someone will miss one.** A policy limits the damage of the escape you forgot.
- **It tells you about attempts.** Violation reports show injected or unexpected content in real browsers.
- **It is easier early.** A service with no inline scripts gets a strict policy in an afternoon; an old one takes planning.

## 3 · Try it

Twenty-five minutes, on your own lab. Use two terminals and a browser.

1. In a new file, `~/security-practice/helpdesk-lab/contexts.py`, put:

```python
from jinja2 import Environment

env = Environment(autoescape=True)


def show(label, template, value):
    print(f"{label:10}{env.from_string(template).render(v=value)}")


show("text", "<p>{{ v }}</p>", "<b>hi</b>")
show("attribute", '<input value="{{ v }}">', 'x" autofocus="')
show("unquoted", "<input value={{ v }}>", "x autofocus")
show("link", '<a href="{{ v }}">site</a>', "javascript:document.title=1")
show("query", '<a href="/tickets/search?q={{ v|urlencode }}">again</a>', "a&owner=bob")
show("script", "<script>const q = {{ v|tojson }};</script>", "</script><b>")
```

2. Run it with the lab's Python:

```bash
cd ~/security-practice/helpdesk-lab
.venv/bin/python contexts.py
```

3. Start the lab, and in the second terminal look at the headers:

```bash
.venv/bin/python app.py
```

```bash
curl -sI http://127.0.0.1:5050/
```

4. Compute the hash of the page's style block:

```bash
python3 -c 'import re,hashlib,base64;s=re.search(r"<style>(.*?)</style>",open("templates/base.html").read(),re.S).group(1);print("sha256-"+base64.b64encode(hashlib.sha256(s.encode()).digest()).decode())'
```

5. In `app.py`, add this as the first statement of the `response_headers` function, with your hash:

```python
        resp.headers["Content-Security-Policy"] = (
            "default-src 'none'; style-src 'sha256-<hash>'; "
            "form-action 'self'; base-uri 'none'; frame-ancestors 'none'")
```

6. Prove the second layer. Put `|safe` back on the comment line in `templates/ticket.html`, restart the lab, sign in in the browser, and open ticket 1 with its script comment from Lesson 7.4 (post it again if you have a fresh lab). Open the browser's developer console.
7. Remove `|safe` again and restart the lab.
8. Check your work, then commit:

```bash
node ~/security-course/practice/check.mjs 7.6
git commit -am "Add a Content-Security-Policy"
```

**What you should see:** (2) Six lines. `text` shows `&lt;b&gt;`. `attribute` shows `&#34;` in place of the quotes. `unquoted` shows `<input value=x autofocus>`: a new attribute got in. `link` still holds `javascript:`. `query` shows `a%26owner%3Dbob`. `script` shows `\u003c/script\u003e` instead of a closing tag. (3) No `Content-Security-Policy` line. (4) `sha256-uVShzIqOy4hJpCER2Um1COZBz4WNExHFwM++2jxvtEI=`, unless you changed the style. (6) The title stays `helpdesk-lab`, the page keeps its styling, and the console says that running an inline script violates the policy. The wording differs between browsers. (8) Three ✓ lines and `3 of 3 checks pass.` Run `check.mjs 7.4` too: it should still pass.

## 4 · On your service

Read-only first.

1. Run `curl -sI` against a test copy of your service. Is there a policy, and does it allow `'unsafe-inline'` or `*` for scripts?
2. Search templates for unquoted attributes, values inside `<script>`, and addresses built from stored data.
3. Count inline scripts, event attributes and outside script sources. That is the work a strict policy needs.
4. Propose a policy in report-only mode first. Changing headers on a shared system is something to agree with your team first.

Questions to bring to the team: Who reads violation reports? Which third-party scripts may run on our pages, and do we need each one? What breaks if we turn the policy to enforcing?

## 5 · Check yourself

1. Why is HTML escaping not enough in `href`? **A `javascript:` address contains nothing to escape, so the scheme itself must be checked.**
2. What goes wrong with `<input value={{ v }}>`? **A space ends the value, and the rest becomes new attributes.**
3. What does a nonce do in a policy? **It allows only the script tags carrying that response's random value.**
4. Name a directive that `default-src` does not cover. **Any of `form-action`, `base-uri` or `frame-ancestors`.**
5. Does a good policy make escaping optional? **No. The markup is still injected; the policy only limits what it can do.**

## 6 · Record note

In section 7 of your [Security record](../../kit/security-record.md), write your current policy (or "none"), the contexts where your templates need more than autoescaping, and the next step. Mark each line decided, guess (?) or open. Then fill the [input and output handling standard](../../kit/input-output-standard.md) for your service.

<details>

<summary>Sources and further reading</summary>

- MDN, Content Security Policy guide: https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP (checked 2026-12-22).
- OWASP Cheat Sheet Series, Cross Site Scripting Prevention and Content Security Policy: https://cheatsheetseries.owasp.org/
- Jinja documentation, the `tojson` and `urlencode` filters: https://jinja.palletsprojects.com/

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

Write one address on an envelope, say it on the phone, type it into a map. Same address, three readers, three forms.

A page has several readers too: the HTML parser, the URL parser and the JavaScript engine. Output encoding means writing a value so the reader at that spot sees only data. That spot is the context.

Autoescaping replaces the characters that start tags and end quoted values.

Autoescaping covers text and quoted attributes. It does not know your context. Leave the quotes off an attribute, and a space lets new attributes in. In a link, a javascript address has nothing to escape, so check the scheme. For part of a URL, percent encode. Inside a script, use a JSON encoder made for HTML. Better still, keep values out of scripts altogether.

A small script shows all of this. The unquoted attribute gains a new attribute, the javascript link passes through unchanged, and the script value comes out safely encoded.

The second layer is Content Security Policy, a response header that tells the browser what the page may load and run. Start from nothing allowed. Then name three settings that do not inherit that: where forms may post, what a base tag may set, and who may frame the page. Allow your own style block by its hash, or inline scripts by a fresh nonce. Avoid unsafe inline.

It is a second layer: if one value slips through, the browser still refuses to run the injected script.

A policy can break a working site, so try report only mode first. And it does not remove the bug. A fake form could still appear. Encode first, then add the policy.

In the lab you add one header. Then you switch escaping off again for a moment, and open the ticket with the script comment. The title stays as it was, the console names the policy, and you switch escaping back on. That is a second layer doing its job. Then the course's checker confirms the policy.

On your own service, start by reading the headers of a test copy. Look for unquoted attributes, values inside scripts and links built from stored data. Count your inline and outside scripts. Then propose a policy in report only mode, and agree it with your team before changing anything shared.

</details>
