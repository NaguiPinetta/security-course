# Lesson 2.6 · Network attacks: spoofing, man in the middle, replay and DoS

**Covers:** how spoofing, man in the middle, replay and denial of service work, and which control stops each; seeing on your own lab that a repeated request is accepted twice; writing replay protection with a signature, a timestamp and a nonce. **Does not cover:** how to carry out any network attack; TLS itself ([Lesson 2.3](2-3-tls-what-it-guarantees-and-what-it-does-not.md)); replayed passwords and tokens ([Lesson 5.4](../m05-identity-and-access/5-4-credential-attacks-stuffing-spraying-pass-the-hash-and-replay.md)); rate limits in an API ([Lesson 6.6](../m06-api-security/6-6-abuse-rate-limits-resource-limits-and-monitoring.md)); signatures in depth ([Lesson 3.4](../m03-cryptography-for-builders/3-4-key-exchange-and-signatures.md)).

## 1 · The idea

Four tricks against a post office: writing a false sender on the envelope, sitting in the sorting room to read and rewrite letters, photocopying a signed cheque and cashing it again, and stuffing the letter box until real mail can't get in. Each needs its own answer.

**Spoofing** is claiming to be someone else in a field nobody checks. A packet's source address, an email's From line or a reply on a local network (ARP, which maps IP addresses to hardware addresses) can all be written by the sender, so another machine may be believed to be your gateway or your mail server. What stops it: never treat a source address or a name as proof of identity; authenticate with keys or tokens instead. For mail from your domain, publish SPF, DKIM and DMARC. Network providers and switches can filter forged addresses.

**Man in the middle** (MITM) is an attacker placed on the path, relaying between two parties who think they talk directly, reading or changing what passes. Spoofing on a local network, a rogue Wi-Fi point or a poisoned DNS answer can put them there. What stops it: TLS with certificate checking on, HSTS for browsers, and verified host keys for SSH. The attacker can still block the connection, but cannot read or alter it without a warning.

**Replay** is capturing a valid message and sending it again. The message is genuine: the signature checks out, the password is right. "Pay invoice 17" sent twice pays twice. What stops it: the receiver must be able to tell a repeat from the first time. Sign the message together with a **timestamp** and a **nonce** (a number used once). Reject old timestamps, and remember the nonces seen inside that time window. TLS protects a connection from being replayed by an outsider, but not from a client, proxy or queue that sends the same request again, and TLS 1.3 early data can be replayed. For payments and similar actions, an **idempotency key** does the same job: a repeated key returns the first result.

**Denial of service** (DoS) is using up something you have a limited amount of, such as bandwidth, connections, CPU, memory, disk or a paid quota, so real users are not served. A **distributed** DoS (DDoS) comes from many machines at once. What stops it depends on the resource: timeouts, size limits, rate limits and caching for the application; a CDN or your provider's protection for floods that would fill your link before reaching you. Nothing on your server can help once the pipe to it is full.

**What a repeat looks like in the lab.** The comment handler stores whatever arrives:

```python
db().execute("INSERT INTO comments (ticket_id, author, body) VALUES (?, ?, ?)", (ticket_id, user, request.form.get("body", "")))
```

Nothing tells a second copy from a new comment. Two identical comments are harmless here. Two identical refunds would not be.

**Recognising them.** Watch for certificate warnings or a changed SSH host key (possible MITM), the same request identifier arriving twice (replay), and a sudden rise in connections, slow requests or errors (DoS). A warning that people learn to click past protects nobody.

## 2 · Why it matters

- **A network field is a claim, not proof.** Access rules based only on a source address trust whoever can write it.
- **Valid is not the same as new.** Signatures and passwords prove who made a message, not when or how often it was sent.
- **Availability is part of security.** A service nobody can reach has failed its users even though no data leaked.

## 3 · Try it

Fifteen minutes against your own lab, as shipped. Start it in one terminal (`cd ~/security-practice/helpdesk-lab`, then `.venv/bin/python app.py`).

1. In a second terminal, sign in as alice:

```bash
cd ~/security-practice/helpdesk-lab
curl -s -c jar.txt -d name=alice -d password=alice-practice-pw http://127.0.0.1:5050/login
```

2. Post a comment and print the status code:

```bash
curl -s -o /dev/null -w "%{http_code}\n" -b jar.txt -d "body=Please close this one" http://127.0.0.1:5050/tickets/1/comments
```

3. Run the exact same command again. This is your own request, repeated.

4. Count the copies on the ticket page:

```bash
curl -s -b jar.txt http://127.0.0.1:5050/tickets/1 | grep -c "Please close this one"
```

**What you should see:** (1) `{"ok":true,"user":"alice"}`. (2) `302`, a redirect back to the ticket. (3) `302` again: the server saw no difference. (4) `2`, or more if you ran it more often.

Then do the exercise below this page in the app: a checker that refuses a repeated, stale or altered message.

## 4 · On your service

Read-only first, on paper.

1. List the actions that would hurt if done twice: payments, emails, orders, webhooks, password changes. For each, write what detects a repeat.
2. For webhooks you receive, check that the code verifies the signature **and** the timestamp, as the sender's documentation describes.
3. List what limits request size, rate and duration at your entry points.
4. Ask what your hosting provider does about a flood, and what you must switch on.
5. Never test a denial of service or any interception on a system that other people use. Load tests need written permission and a scope ([Lesson 0.2](../m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md)).

Questions to bring to the team: Which endpoint costs us the most per request? What would we do in the first ten minutes of a flood?

## 5 · Check yourself

1. Why is a source IP address weak proof of identity? **It is a field written by the sender or by something on the path, so it can be forged or shared.**
2. A replayed message has a valid signature. Why? **It is a genuine message sent again; the signature proves who made it, not that it is new.**
3. Why store nonces only for the time window? **Older messages are already refused by their timestamp, so the list stays small.**
4. Which control stops a man in the middle from reading HTTPS traffic? **TLS with certificate checking turned on.**
5. Can a rate limit on your server stop a flood that fills your network link? **No. The traffic has to be absorbed upstream, by a CDN or your provider.**

## 6 · Record note

In section 2 of your [Security record](../../kit/security-record.md), write for spoofing, man in the middle, replay and DoS: the control your service has today, or "open". Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- RFC 9846, TLS 1.3, including the replay risk of early data: https://www.rfc-editor.org/rfc/rfc9846 (checked 2026-12-22).
- RFC 2827 (BCP 38), filtering of forged source addresses: https://www.rfc-editor.org/rfc/rfc2827
- RFC 9989, DMARC, which replaces RFC 7489: https://www.rfc-editor.org/rfc/rfc9989 (checked 2026-12-22).
- MITRE ATT&CK, Adversary-in-the-Middle (T1557): https://attack.mitre.org/techniques/T1557/

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

Picture four tricks against a post office. A false sender on the envelope. Someone in the sorting room rewriting letters. A photocopied cheque cashed twice. And a letter box stuffed so full that real mail can't get in.

Spoofing is claiming to be someone else in a field nobody checks, such as a source address or a From line. So never treat an address as proof. Authenticate with keys or tokens. For mail from your domain, publish S P F, D KIM and D MARC.

A man in the middle sits on the path, reading or changing what passes. T L S with certificate checking stops the reading and the changing. They can still block you. A rogue Wi-Fi point or a false answer about a name can put them in that position. For S S H, the matching check is the host key.

Replay is sending a genuine message again. The signature is valid and the password is right, so pay invoice seventeen, sent twice, pays twice. The fix is to sign the message with a timestamp and a number used once, refuse old ones, and remember the numbers you've seen. For payments, an idempotency key does the same job: a repeated key returns the first result. T L S doesn't stop your own client or a queue from sending a request twice.

Denial of service uses up something limited, like bandwidth, connections or memory. Timeouts, size limits and rate limits help your application. A flood that fills your network link has to be stopped upstream, by your provider or a content delivery network. Nothing on your server can help once the pipe to it is full.

You can see the replay problem in the lab. Sign in, post a comment, then run the very same command again. Both times the server accepts it, and the ticket page shows two copies. Two comments are harmless. Two refunds would not be. Watch for the signs: certificate warnings, the same request identifier arriving twice, or a sudden rise in connections and errors.

On your own service, list the actions that would hurt if done twice, check that incoming webhooks verify signature and time, and find what limits size and rate. Never test a flood or interception on a system other people use. Then write, for each of the four attacks, the control you have today, or open, in section two of your security record.

</details>
