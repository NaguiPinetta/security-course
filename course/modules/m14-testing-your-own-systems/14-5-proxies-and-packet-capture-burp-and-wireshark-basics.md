# Lesson 14.5 · Proxies and packet capture: Burp and Wireshark basics

**Covers:** what an intercepting proxy and a packet capture each show; what Burp Suite, ZAP and Wireshark are for; how a proxy reads HTTPS with its own certificate, and why that belongs in a separate browser profile; a small logging proxy for your own lab; handling captures as sensitive data. **Does not cover:** what TLS protects ([Lesson 2.3](../m02-networks-and-protocols-for-builders/2-3-tls-what-it-guarantees-and-what-it-does-not.md)); the HTTP messages themselves ([API Design, Lesson 1.2](https://naguipinetta.github.io/api-design-course/learn/modules/m01-http-essentials/1-2-http-methods)); capturing traffic on a network, which this course does not teach.

## 1 · The idea

A secretary who passes every letter between two people can read it, copy it and, if they choose, change a word. A **proxy** is that secretary for web traffic: your client sends requests to the proxy, and the proxy sends them on. An **intercepting proxy** is one built for testing. It pauses, shows and edits requests, and can send one again with a changed value.

**Burp Suite** and **ZAP** are intercepting proxies with more tools around them. **Wireshark** works lower down. It **captures packets**: copies of what passes a network interface, decoded layer by layer. A proxy shows the conversation as HTTP, only for the clients you point at it. A capture shows everything on the interface, including protocols that are not HTTP, but it cannot read what is encrypted unless it is given the keys.

None of the three is needed for this course, and none is installed by it.

**The lesson that matters for builders:** everything your client sends can be seen and changed by whoever controls the client. Hidden fields, disabled buttons, prices in a form and checks written in JavaScript are suggestions. The server must check again.

**How a proxy reads HTTPS.** TLS stops a middleman, unless the client trusts the middleman. An intercepting proxy creates its own **certificate authority** (a signer of certificates). Once a client trusts it, the proxy can present a certificate for any site, decrypt, and re-encrypt on the other side. That is a powerful trust to hand out. If you do it, do it in a **separate browser profile** used only for testing, never add the certificate for the whole system you bank from, keep its private key private, and remove the profile when you finish.

**Captures are sensitive.** A capture or a proxy log holds cookies, tokens, passwords and personal data. Treat the file like a copy of the database: test accounts only, secrets masked before you share it, deleted when the question is answered. Capture only your own traffic on systems you may test. Other people's traffic is not yours to read, even on a network you manage, without proper authority.

**A tiny proxy shows the idea.** The script below listens on `127.0.0.1`, forwards only to `127.0.0.1`, prints each request and response, and hides the cookie and the body. It is for reading, not a real tool: it handles plain HTTP, only GET and POST, and no HTTPS.

## 2 · Why it matters

- **It ends the "the page doesn't allow it" argument.** You can show that a request the interface never sends still reaches the server.
- **It is the fastest way to debug a security setting.** Cookies, redirects and headers are all there to read.
- **The evidence is dangerous.** A shared capture with a live session cookie gives the reader that session.

## 3 · Try it

Fifteen minutes. The only target is your own `helpdesk-lab` on `127.0.0.1`, under the [rules of engagement](../m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md).

1. Start the lab in the first terminal:

```bash
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py
```

2. Save this as `~/security-practice/notes/logproxy.py` (make the folder with `mkdir -p ~/security-practice/notes`):

```python
"""A small logging proxy for your own lab: listens on 127.0.0.1 and forwards only to 127.0.0.1."""
import http.client
import http.server
from urllib.parse import urlsplit

SECRET_HEADERS = {"cookie", "set-cookie", "authorization"}


def shown(name, value):
    return "<hidden>" if name.lower() in SECRET_HEADERS else value


class Proxy(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        self.forward()

    def do_POST(self):
        self.forward()

    def forward(self):
        url = urlsplit(self.path)
        if url.scheme != "http" or url.hostname != "127.0.0.1" or not url.port:
            self.send_error(403, "this proxy only forwards to http://127.0.0.1:<port>")
            return
        body = self.rfile.read(int(self.headers.get("Content-Length", 0)))
        path = url.path + ("?" + url.query if url.query else "")
        print(f"\n> {self.command} {path}")
        for name, value in self.headers.items():
            print(f"> {name}: {shown(name, value)}")
        if body:
            print(f"> body: {len(body)} bytes, not printed")
        headers = {k: v for k, v in self.headers.items() if k.lower() != "proxy-connection"}
        upstream = http.client.HTTPConnection("127.0.0.1", url.port, timeout=10)
        upstream.request(self.command, path, body=body, headers=headers)
        reply = upstream.getresponse()
        data = reply.read()
        print(f"< {reply.status} {reply.reason}")
        self.send_response_only(reply.status, reply.reason)
        for name, value in reply.getheaders():
            print(f"< {name}: {shown(name, value)}")
            if name.lower() not in ("transfer-encoding", "connection"):
                self.send_header(name, value)
        self.end_headers()
        self.wfile.write(data)
        upstream.close()

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    print("logging proxy on http://127.0.0.1:8080 (forwards to 127.0.0.1 only)", flush=True)
    http.server.ThreadingHTTPServer(("127.0.0.1", 8080), Proxy).serve_forever()
```

3. Start the proxy in the second terminal:

```bash
python3 ~/security-practice/notes/logproxy.py
```

4. In a third terminal, sign in as alice through the proxy. `-x` names the proxy, and `--noproxy ""` makes sure curl uses it even for a loopback address:

```bash
cd ~/security-practice/helpdesk-lab
curl -s -x http://127.0.0.1:8080 --noproxy "" -c jar.txt -d name=alice -d password=alice-practice-pw http://127.0.0.1:5050/login
curl -s -x http://127.0.0.1:8080 --noproxy "" -b jar.txt http://127.0.0.1:5050/api/tickets
```

5. Ask the proxy to fetch something outside its rule:

```bash
curl -s -x http://127.0.0.1:8080 --noproxy "" http://example.com/
```

6. Optional, with the browser you already have: open `http://127.0.0.1:5050/`, open the developer tools, pick the Network tab, sign in as alice and click a request. Find the cookie and the form fields.

7. Stop the proxy and the lab with Ctrl+C. Then do the exercise below this lesson in the app.

**What you should see:** (4) In the first curl, `{"ok":true,"user":"alice"}`; in the second, alice's two tickets. In the proxy's terminal, for each request the lines starting `>` then the lines starting `<`, for example:

```
> POST /login
> Host: 127.0.0.1:5050
> Content-Type: application/x-www-form-urlencoded
> body: 37 bytes, not printed
< 200 OK
< Set-Cookie: <hidden>
```

Your output has more lines. If you fixed the lab in Modules 6 and 7, the responses also list the security headers and `Content-Security-Policy`. In the second request, `Cookie: <hidden>` shows where the session travels. (5) An error page saying the proxy only forwards to `http://127.0.0.1:<port>`; nothing leaves your machine. (6) Not run for this lesson: the browser shows the same parts, and it does not hide the secrets.

## 4 · On your service

Read-only first, with your own account on a test copy.

1. In the browser's developer tools, look at one action: which values does the client send that the server should not trust?
2. For each, find the server check in the code. A missing one is a finding.
3. Do not save or paste a capture that holds a real cookie or token. Mask them first.
4. Before anyone installs a proxy's certificate on a work machine, agree it with your team.

Questions to bring to the team: Which checks exist only in the front end? Where do our saved request logs and HAR files (browser network exports) end up?

## 5 · Check yourself

1. What can a proxy show that a packet capture of HTTPS cannot? **The decrypted requests and responses, for a client that trusts the proxy's certificate.**
2. Why use a separate browser profile for a proxy certificate? **Whoever holds its key can impersonate sites to any client that trusts it, so keep that trust away from real browsing.**
3. A button is disabled in the page. Is the action protected? **No. The request can be sent without the button; the server must check.**
4. What do you do before sharing a capture? **Remove or mask cookies, tokens, passwords and personal data, or don't share it.**

## 6 · Record note

In section 14 of your [Security record](../../kit/security-record.md), write which checks of your service exist only in the client, and where captures made during tests are kept and when they are deleted. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- ZAP documentation, proxying and dynamic certificates: https://www.zaproxy.org/docs/
- Python documentation, `http.server` and `http.client`: https://docs.python.org/3/library/http.server.html

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A secretary who passes every letter between two people can read it, copy it, and even change a word. A proxy does that for web traffic. An intercepting proxy is built for testing: it pauses, shows and edits requests. It can also send a request again with a changed value.

Burp Suite and Zap are intercepting proxies. Wireshark works lower down and captures packets from a network interface. A proxy shows web conversations from the clients you point at it. A capture shows everything on the interface, but can't read encrypted traffic without the keys. You need none of these tools for this course.

The lesson for builders: whoever controls the client can change anything it sends. Hidden fields, disabled buttons and checks in the page are suggestions. The server must check again. It's the fastest way to see cookies, redirects and headers when you debug a security setting.

To read encrypted web traffic, a proxy makes its own certificate authority, and the client has to trust it. That is a powerful trust. Use a separate browser profile for testing only, and remove it afterwards. Never add the certificate for the whole system you bank from, and keep its private key private.

Captures are sensitive. They hold cookies, passwords and personal data. Use test accounts, mask secrets before sharing, and never capture other people's traffic. Delete the file when your question is answered.

A tiny Python proxy shows the idea. It listens on your own computer, forwards only to your own computer, and hides the cookie and the body. Start the lab, start the proxy, and sign in through it with curl. You'll see each request and each response, and the line where the session cookie travels. If you fixed the lab in earlier modules, the responses also list the security headers. Ask it for an outside site, and it refuses. It is for reading only: it handles plain web requests, not encrypted ones.

You can do the same with your browser's developer tools and the network tab, which hides nothing.

On your own service, find the values the client sends that the server shouldn't trust, and check that the server checks them. Agree with your team before anyone installs a testing certificate. Then note in section fourteen of your security record which checks exist only in the client, and where captures are kept.

</details>
