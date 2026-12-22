# Lesson 2.3 · TLS: what it guarantees and what it does not

**Covers:** the three things TLS gives a connection; how TLS 1.3 differs from 1.2; what a certificate proves and what it doesn't; HSTS; a local certificate and HTTPS server, checked with `curl` and `openssl`. **Does not cover:** HTTP and HTTPS basics ([System Design, Lesson 1.3](https://naguipinetta.github.io/system-design-course/learn/modules/m01-how-computers-talk/1-3-http)); the key exchange and signatures underneath ([Lesson 3.4](../m03-cryptography-for-builders/3-4-key-exchange-and-signatures.md)); certificate authorities, renewal and revocation ([Lesson 3.5](../m03-cryptography-for-builders/3-5-pki-and-the-certificate-lifecycle.md)); security headers as a set ([Lesson 6.5](../m06-api-security/6-5-security-headers-and-cors.md)).

## 1 · The idea

A sealed envelope from a courier who checked the recipient's ID. Nobody on the way can read the letter or swap its pages without it showing, and you know which door it went to. You learn nothing about whether the person behind the door is honest.

**TLS** (Transport Layer Security) wraps a connection and gives it three things:

- **Confidentiality:** others on the path cannot read the data.
- **Integrity:** they cannot change it without the receiver noticing.
- **Authentication of the server:** the client can check that the other end holds the key for the name it asked for. The client can prove itself with a certificate too (**mutual TLS**), which is common between services and rare for browsers.

The server's **certificate** is a signed statement: "this public key belongs to this name, from this date to that date". The signer is a **certificate authority** (CA). Your client trusts a list of CAs, and it accepts a certificate only if the chain of signatures ends at one of them, the name matches, the date is in range, and the server proves it holds the matching private key.

**What a certificate proves:** that a CA your client trusts was satisfied that the requester controlled the name, and that this server holds the key.

**What it does not prove:** that the site is honest, that the company behind it is who you think, that the code is free of bugs, or that your data is safe once it arrives. A phishing site can have a valid certificate for its own look-alike name. TLS also leaves some things visible: the IP addresses, the size and timing of messages, and usually the server name the client asks for.

**TLS 1.3 compared with 1.2.** TLS 1.2 can be set up well, but it offers many choices, and some are weak. TLS 1.3 removed them:

| | TLS 1.2 | TLS 1.3 |
|---|---|---|
| Handshake | two round trips | one round trip |
| Forward secrecy (a stolen server key can't decrypt past traffic) | only with some cipher suites | with every certificate handshake |
| Old options | RSA key transport and non-AEAD ciphers possible | removed |
| Server certificate on the wire | readable | encrypted |
| Early data ("0-RTT") | none | optional, and it can be replayed |

Run 1.3 where you can and 1.2 as the floor. TLS 1.0 and 1.1 are deprecated. If you turn on early data, accept it only for requests that are safe to repeat ([Lesson 2.6](2-6-network-attacks-spoofing-man-in-the-middle-replay-and-dos.md)).

**The first request problem, and HSTS.** A user types `example.com`, the browser tries plain HTTP, and someone on the network answers before your redirect to HTTPS. **HSTS** (HTTP Strict Transport Security) is a response header that tells the browser to use only HTTPS for this site for a while:

```text
Strict-Transport-Security: max-age=31536000; includeSubDomains
```

The browser accepts it only over HTTPS. Until it has seen it once, the first visit is still open, unless the domain is on the browsers' **preload list**. HSTS is hard to take back: browsers remember it until `max-age` runs out, so start with a short value, and add `includeSubDomains` only when every subdomain serves HTTPS.

**The most common failure is on the client.** A program that turns certificate checking off (`verify=False`, `-k`, `rejectUnauthorized: false`) still encrypts, but to whoever answers. If a certificate fails, fix the name, the chain or the trust list instead.

## 2 · Why it matters

- **Networks you don't control carry your traffic.** Café Wi-Fi, a shared office network or a provider can read and alter plain connections.
- **Unchecked TLS protects little.** One "temporary" `verify=False` in a service call lets anyone on the path pose as the other side.
- **A padlock is narrow.** Knowing what it does not prove stops you relying on it for trust, access control or safe code.

## 3 · Try it

Twenty minutes, all on `127.0.0.1`. You make your own certificate, so no CA is involved. You need `openssl` and `curl`.

1. Make a folder, then a key and a **self-signed** certificate (signed by its own key) for the name `helpdesk.test`:

```bash
mkdir -p ~/security-practice/tls-check
cd ~/security-practice/tls-check
openssl req -x509 -newkey rsa:2048 -nodes -keyout key.pem -out cert.pem -days 7 -subj "/CN=helpdesk.test" -addext "subjectAltName=DNS:helpdesk.test"
openssl x509 -in cert.pem -noout -subject -issuer -dates
```

2. Save this as `serve.py` in the same folder:

```python
import http.server
import ssl


class Hello(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.end_headers()
        self.wfile.write(b"hello over TLS\n")


context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
context.load_cert_chain("cert.pem", "key.pem")
server = http.server.HTTPServer(("127.0.0.1", 5443), Hello)
server.socket = context.wrap_socket(server.socket, server_side=True)
print("https on 127.0.0.1:5443, Ctrl+C to stop", flush=True)
server.serve_forever()
```

Then start it:

```bash
python3 serve.py
```

3. In a second terminal, ask without telling curl to trust your certificate:

```bash
cd ~/security-practice/tls-check
curl -sS --resolve helpdesk.test:5443:127.0.0.1 https://helpdesk.test:5443/
```

4. Trust it for this one command:

```bash
curl -sS --cacert cert.pem --resolve helpdesk.test:5443:127.0.0.1 https://helpdesk.test:5443/
```

5. Keep the trust, but ask for another name:

```bash
curl -sS --cacert cert.pem --resolve other.test:5443:127.0.0.1 https://other.test:5443/
```

6. Compare the two protocol versions:

```bash
curl -sv --cacert cert.pem --resolve helpdesk.test:5443:127.0.0.1 https://helpdesk.test:5443/ 2>&1 | grep "SSL connection"
curl -sv --tls-max 1.2 --cacert cert.pem --resolve helpdesk.test:5443:127.0.0.1 https://helpdesk.test:5443/ 2>&1 | grep "SSL connection"
```

**What you should see:** (1) `subject` and `issuer` both name `helpdesk.test` (the spacing differs between OpenSSL versions), and `notAfter` is seven days after `notBefore`. (2) `https on 127.0.0.1:5443, Ctrl+C to stop`. (3) `curl: (60) SSL certificate problem`, followed by a note that it is self-signed: nothing your machine trusts vouches for it. The exact wording varies. (4) `hello over TLS`. (5) `curl: (60)` again, saying no alternative certificate subject name matches `other.test`: trusted signer, wrong name. (6) One line with `TLSv1.3` and one with `TLSv1.2`. The cipher names differ; yours may differ too. Stop the server with Ctrl+C. Never add `key.pem` to a repository.

Then do the exercise below this page in the app: judge a certificate from its facts.

## 4 · On your service

Read-only first.

1. Search your code and configuration for switched-off checks: `verify=False`, `rejectUnauthorized`, `InsecureSkipVerify`, `curl -k`. Each one is a finding.
2. For your public name, note the certificate's expiry date and who renews it.
3. Note the lowest TLS version your server accepts, from its configuration or your platform's settings.
4. Look at a response from your own site for `Strict-Transport-Security`.
5. Changing TLS versions or turning on HSTS can lock out clients: agree with your team first.

Questions to bring to the team: What breaks if we require TLS 1.3? Who is told when a certificate is two weeks from expiry?

## 5 · Check yourself

1. Which three things does TLS give a connection? **Confidentiality, integrity and authentication of the server.**
2. A site has a valid certificate. Is it safe to trust with your password? **Not from that alone. It shows control of the name and the key, not honesty or good code.**
3. Why is `verify=False` dangerous if the traffic is still encrypted? **The client accepts anyone's certificate, so it may be encrypting to an attacker.**
4. What does HSTS not protect, without the preload list? **The very first visit, before the browser has seen the header.**
5. Why can TLS 1.3 early data be a problem? **It can be replayed, so it is only safe for requests that may be repeated.**

## 6 · Record note

In section 2 of your [Security record](../../kit/security-record.md), write for each entry point whether it uses TLS, the lowest version accepted, whether HSTS is set, and every place certificate checking is off. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- RFC 9846, The Transport Layer Security (TLS) Protocol Version 1.3, which replaces RFC 8446: https://www.rfc-editor.org/rfc/rfc9846 (checked 2026-12-22).
- RFC 8996, Deprecating TLS 1.0 and TLS 1.1: https://www.rfc-editor.org/rfc/rfc8996
- RFC 6797, HTTP Strict Transport Security: https://www.rfc-editor.org/rfc/rfc6797
- Python documentation, `ssl`: https://docs.python.org/3/library/ssl.html

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

Picture a sealed envelope from a courier who checked the recipient's I D. Nobody on the way can read it or swap pages unnoticed, and you know which door it went to. You learn nothing about whether the person behind the door is honest.

That's T L S. It gives a connection three things: others can't read the data, they can't change it unnoticed, and the client can check who the server is. A client can show a certificate too, which is common between services.

The server shows a certificate, a signed statement that this key belongs to this name, between these dates. It proves that an authority your client trusts was satisfied the requester controlled the name, and that this server holds the key. It doesn't prove the site is honest, or that its code is safe. A phishing site can hold a valid certificate for its own look alike name. And some things stay visible, such as the addresses, the size and timing of messages, and usually the server name.

Version one point three removed the weak choices of one point two. The handshake takes one round trip instead of two, and a stolen server key can't decrypt past traffic. Its optional early data can be replayed, so use it only for requests that are safe to repeat. Keep version one point two as the lowest you accept.

The very first visit may still go over plain H T T P. A header called H S T S tells the browser to use only H T T P S from then on. It's hard to take back, so start with a short lifetime. Include subdomains only when every one of them serves H T T P S.

The most common failure is in your own code: certificate checking switched off. The traffic is encrypted, but to whoever answers. If a certificate fails, fix the name, the chain or the trust list instead.

Try it on your own machine. Make a self signed certificate and start a tiny server on loopback. Curl refuses it, because nothing it trusts signed it. Tell curl to trust that certificate and it answers. Ask for a different name and it refuses again. Then force the older version and compare. Keep the private key out of your repository.

On your service, search for switched off checks, note certificate expiry and the lowest version accepted, and agree changes with your team. Write it in section two of your security record.

</details>
