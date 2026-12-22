# Lesson 3.5 · PKI and the certificate lifecycle

**Covers:** what a certificate and a certificate authority are; the chain of trust; the lifecycle of request, issue, install, renew, expire and revoke; automation with ACME; the shrinking maximum lifetimes of public certificates; building a private practice CA with OpenSSL and planning renewals. **Does not cover:** the TLS handshake itself ([Lesson 2.3](../m02-networks-and-protocols-for-builders/2-3-tls-what-it-guarantees-and-what-it-does-not.md)), where TLS ends behind a reverse proxy (the Running services in production course, [Lesson 1.4](https://naguipinetta.github.io/production-course/learn/modules/m01-the-production-host/1-4-reverse-proxy-load-balancer-and-tls-in-front)), or automatic certificates in Kubernetes (the same course, [Lesson 4.4](https://naguipinetta.github.io/production-course/learn/modules/m04-services-and-networking/4-4-tls-with-cert-manager)).

## 1 · The idea

A passport works because a border officer doesn't need to know you. They need to trust the office that issued it, check that the photo matches, and check that it has not expired.

A **certificate** is a signed statement: this public key belongs to this name, from this date to that date. The name is in the **Subject Alternative Name** field. The signer is a **certificate authority** (CA). The server keeps the matching private key and proves it holds it during the TLS handshake.

**The chain.** Your operating system and browser ship a list of trusted **root** certificates. Roots are kept offline and sign **intermediate** CAs, which sign the certificates for servers, called **leaf** certificates. A client walks the chain from the leaf up to a root it already trusts, checking each signature, each validity period and, for the leaf, the name. The server must send the leaf and the intermediates. Forgetting the intermediate is a classic fault: it works on one machine that happens to have it cached and fails on others.

**PKI**, public key infrastructure, is all of this together: the authorities, the certificates, the trust lists and the rules.

**The lifecycle.**

1. **Request.** You make a key pair and a certificate signing request (CSR) holding the public key and the names. The private key never leaves your side.
2. **Prove control.** A public CA checks you control the domain, for example by asking you to publish a value in DNS or on the web server.
3. **Issue and install.**
4. **Renew** before expiry. **ACME** (RFC 8555) is the protocol that automates request, proof and issue, so no person has to remember.
5. **Expire** or **revoke**. Revocation cancels a certificate early, typically because the private key leaked.

**Revocation is the weak part.** CAs publish **certificate revocation lists** (CRLs); the older online lookup, OCSP, is optional for public CAs. Clients vary in what they check, so a revoked certificate may still be accepted somewhere. Under the CA/Browser Forum's Baseline Requirements, a key compromise means the CA revokes within 24 hours; some other reasons allow up to 5 days. Revoking does not remove the need to replace the key.

**Lifetimes are shrinking.** The same requirements (version 2.3.2, checked December 2026) set the maximum for public TLS certificates by issue date:

| Issued from | Maximum lifetime |
|---|---|
| before 15 March 2026 | 398 days |
| 15 March 2026 | 200 days |
| 15 March 2027 | 100 days |
| 15 March 2029 | 47 days |

Over the same period, the time a CA may reuse its proof that you control a domain falls to 10 days. The message is plain: renewing by hand is ending. Automate, and monitor what the automation produces.

A **private CA** is the same machinery for your own systems, such as service-to-service traffic. These limits don't bind it. In exchange, you must protect the CA key, put the root on every client, and handle expiry and revocation yourself. Anyone holding that key can impersonate any name to clients that trust it.

## 2 · Why it matters

- **Expiry is an outage you can predict.** One forgotten certificate takes down a service on a date printed inside it.
- **Shorter lifetimes multiply renewals.** At 47 days, a yearly calendar reminder is useless.
- **Turning verification off removes the point.** `verify=False` or `curl -k` accepts anyone's certificate, including an attacker's in the middle.
- **CA keys and leaf keys are secrets.** A leaked one lets someone pose as you ([Module 9](../m09-secrets/9-1-what-counts-as-a-secret-and-where-secrets-leak.md)).

## 3 · Try it

Twenty minutes, offline, on `127.0.0.1`. You need OpenSSL 3 or newer (`openssl version`). With macOS's LibreSSL, treat steps 1 to 4 as optional and do step 5. **Don't add the practice CA to any trust store.**

1. Make a practice root CA:

```bash
mkdir -p ~/security-practice/ca
cd ~/security-practice/ca
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -noenc -keyout ca-key.pem -out ca.pem -days 3650 -subj "/CN=Practice Root CA (do not trust)" -addext "basicConstraints=critical,CA:TRUE" -addext "keyUsage=critical,keyCertSign,cRLSign"
```

2. Make a server key and request, then sign it with your CA for 47 days:

```bash
openssl req -newkey ec -pkeyopt ec_paramgen_curve:P-256 -noenc -keyout server-key.pem -out server.csr -subj "/CN=localhost" -addext "subjectAltName=DNS:localhost,IP:127.0.0.1"
printf 'subjectAltName=DNS:localhost,IP:127.0.0.1\nbasicConstraints=CA:FALSE\nextendedKeyUsage=serverAuth\n' > server.ext
openssl x509 -req -in server.csr -CA ca.pem -CAkey ca-key.pem -CAcreateserial -out server.pem -days 47 -extfile server.ext
```

3. Read it, verify it, and ask whether it survives the next 30 and 60 days (in seconds):

```bash
openssl x509 -in server.pem -noout -subject -issuer -dates -ext subjectAltName
openssl verify -CAfile ca.pem server.pem
openssl verify server.pem
openssl x509 -in server.pem -noout -checkend 2592000
openssl x509 -in server.pem -noout -checkend 5184000
```

4. Serve it in a second terminal from the same folder, then connect three ways:

```bash
openssl s_server -accept 127.0.0.1:8443 -cert server.pem -key server-key.pem -www
```

```bash
openssl s_client -connect 127.0.0.1:8443 -CAfile ca.pem -verify_return_error -verify_hostname localhost -brief </dev/null
openssl s_client -connect 127.0.0.1:8443 -verify_return_error -brief </dev/null
openssl s_client -connect 127.0.0.1:8443 -CAfile ca.pem -verify_return_error -verify_hostname other.example.com -brief </dev/null
```

Stop the server with Ctrl+C.

5. Do the Python exercise on this page: plan renewals.

**What you should see:** (1) Progress characters or nothing. (2) `Certificate request self-signature ok` and `subject=CN=localhost`. (3) The subject, the issuer `CN=Practice Root CA (do not trust)`, dates 47 days apart and both names. Then `server.pem: OK`; then `unable to get local issuer certificate` and `verification failed`, because nothing trusts your CA; then `Certificate will not expire` and `Certificate will expire`. (4) The first connection prints `Verification: OK` and `Verified peername: localhost`. The second fails with `unable to get local issuer certificate`, the third with `hostname mismatch`. With a recent OpenSSL, the first also shows `Negotiated TLS1.3 group: X25519MLKEM768`, the hybrid exchange from Lesson 3.4. (5) All tests pass.

## 4 · On your service

Read-only first.

1. List every certificate you depend on: public sites, internal services, client certificates, and signing certificates. Note the owner, expiry date and how renewal happens.
2. For one public name you own, run `openssl s_client -connect <your-host>:443 -servername <your-host> </dev/null` and read the chain and dates.
3. Search your code and scripts for disabled verification.
4. Check that something alerts when a certificate has little time left, even if renewal is automatic.

Questions to bring to the team: Which certificate is still renewed by hand? Who holds each private key? What do we do if one leaks?

## 5 · Check yourself

1. What does a certificate bind together? **A public key and a name, for a stated period, signed by a CA.**
2. Why must a server send intermediates? **So a client can build the chain to a root it already trusts.**
3. What does ACME automate? **Requesting, proving control of a name, issuing and renewing certificates.**
4. Why is revocation not enough on its own? **Not every client checks it, and a leaked key still has to be replaced.**
5. What is the maximum lifetime of a public TLS certificate issued in December 2026? **200 days.**

## 6 · Record note

In section 3 of your [Security record](../../kit/security-record.md), add one line per certificate: name, issuer, expiry, how it renews and who owns it. Mark each decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- CA/Browser Forum Baseline Requirements for TLS Server Certificates, version 2.3.2, sections 4.2.1, 4.9 and 6.3.2 (checked 2026-12-22): https://cabforum.org/working-groups/server/baseline-requirements/requirements/
- RFC 5280, X.509 certificates and CRLs: https://www.rfc-editor.org/rfc/rfc5280
- RFC 8555, Automatic Certificate Management Environment (ACME): https://www.rfc-editor.org/rfc/rfc8555
- OpenSSL 4.1.0 was used for the commands (2026-12-22).

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A border officer doesn't need to know you. They trust the office that issued your passport, and they check the photo and the expiry date. Certificates work the same way.

A certificate is a signed statement: this public key belongs to this name, between these dates. The signer is a certificate authority. Your computer ships with trusted roots. Roots sign intermediates, and intermediates sign server certificates. A client walks up that chain and checks the signatures, the dates and the name. Forget to send the intermediate, and it fails on some machines only.

The life of a certificate is: request, prove you control the name, install, renew, and finally expire or be revoked. ACME is the protocol that automates it.

A public authority first checks that you control the domain, for example by asking you to publish a value in the domain's records. Your private key never leaves your side.

Revocation is the weak part. Authorities publish lists, but clients don't all check them. So if a private key leaks, replace the key.

Public lifetimes are shrinking. The browser and authority forum allows two hundred days for certificates issued since March twenty twenty-six, one hundred days from March twenty twenty-seven, and forty-seven days from March twenty twenty-nine. Renewing by hand is ending.

The time an authority may reuse its proof that you control a domain also falls, to ten days. So automate, and set an alert for when a certificate has little time left, even when renewal is automatic.

You can also run a private authority. Those public limits don't bind it. But you must protect its key, install its root on every client, and handle expiry and revocation yourself. Anyone who has that key can pose as any name to those clients.

In the lesson you build a practice one with OpenSSL, sign a certificate for your own machine, and watch three connections: one succeeds, one fails because nothing trusts your authority, and one fails on the wrong name. Don't add that practice authority to your trust store.

Never fix a certificate error by turning verification off. That accepts anyone, including someone in the middle.

Expiry is an outage you can predict. One forgotten certificate takes a service down on a date printed inside it.

On your service, list every certificate, its expiry, how it renews and who owns it, and make sure something warns you early. Put the list in section three.

</details>
