# Lesson 2.2 · DNS: how names are found and how they are attacked

**Covers:** the DNS record types that matter for security; dangling records and subdomain takeover; cache poisoning; what DNSSEC and CAA do and don't do; DNS rebinding, and the `Host` check that stops it, run against your lab. **Does not cover:** how resolution works step by step ([System Design, Lesson 1.6](https://naguipinetta.github.io/system-design-course/learn/modules/m01-how-computers-talk/1-6-dns)); the resolver files of a Linux machine ([Linux course, Lesson 13.6](https://naguipinetta.github.io/linux-course/learn/modules/m13-networking/13-6-dns-resolution)); certificates, which the next lessons and [Lesson 3.5](../m03-cryptography-for-builders/3-5-pki-and-the-certificate-lifecycle.md) cover.

## 1 · The idea

DNS is the address book of the internet. You ask for a name, you get an address. Everyone believes the answer, so whoever controls the book, or can slip a page into it, decides where your users go.

A **record** is one line in that book. The ones you meet most:

| Type | What it says | Security question |
|---|---|---|
| `A` / `AAAA` | this name has this IPv4 / IPv6 address | Is the address still ours? |
| `CNAME` | this name is an alias for another name | Do we still hold the target? |
| `MX` | mail for this domain goes here | Who receives our mail, including password resets? |
| `TXT` | free text, used for ownership proofs and mail rules (SPF, DKIM, DMARC) | Are old verification entries still there? |
| `NS` | these servers answer for this zone | Who can change everything? |
| `CAA` | only these certificate authorities may issue for this name | Is it set? |

**Dangling records and subdomain takeover.** You point `status.example.com` at a hosting provider with a `CNAME` such as `example-status.hosting.example.net`. Months later you delete the page at the provider and forget the record. The record is now **dangling**: it points at something nobody holds. If the provider lets a new customer claim that name, a stranger serves content on *your* subdomain, under your brand and possibly with a valid certificate. Cookies you set for the whole parent domain may be sent to it too. This is **subdomain takeover**. The fix is order: when you remove a service, delete the DNS record first, then the service. When you add one, claim it at the provider first, then add the record.

**Cache poisoning.** Resolvers remember answers for the record's time to live. **Cache poisoning** is getting a false answer into that memory, so everyone who uses that resolver is sent to the wrong place until it expires. Resolvers defend themselves by making queries hard to guess (a random ID and a random source port). Your part is mostly to use a maintained resolver and keep it patched.

**DNSSEC** adds signatures to records, so a validating resolver can tell that an answer came from the zone's owner and was not changed. It does not encrypt anything, does not hide which names you look up, and protects only when both the zone signs and the resolver validates. A badly rolled key can take your domain offline, so turn it on with a provider that manages the keys, if you can.

**CAA** tells certificate authorities who may issue for your domain: `example.com. CAA 0 issue "letsencrypt.org"`. Authorities must check it before issuing. It reduces mistakes and some attacks. It does not stop someone who controls your DNS, because they can change the CAA record too. The account that edits your DNS is therefore one of your most powerful: give it MFA and few users.

**DNS rebinding** turns a user's browser against a service on their own machine or network. The browser's same-origin rule trusts the *name*. An attacker's page loads from `attacker.example.com`, then the attacker's DNS changes that name to `127.0.0.1`. The browser now sends the page's requests to your local service while still believing it talks to the same site, so the page can read the replies.

The defence is on the server: check the `Host` header, which carries the name the browser thinks it is visiting, and refuse names you don't serve. The lab does this before every request:

```python
def check_host(host_header):
    host = urlsplit("//" + host_header).hostname
    allowed = {"127.0.0.1", "localhost", "::1"}
    if host not in allowed:
        abort(400)
```

(The real function also has an opt-in name for a later lesson.) Listening on loopback alone would not help: after rebinding, the request does come from your own machine.

## 2 · Why it matters

- **A forgotten record outlives the service.** Takeover needs no break-in, only a name you left pointing at nothing you own.
- **DNS decides where mail goes.** Whoever changes your records can receive password reset mail and pass some certificate checks.
- **Local services are not private from the browser.** Without a `Host` check, a web page can reach a tool that listens only on loopback.

## 3 · Try it

Ten minutes against your own lab. Start it in one terminal (from [Lesson 2.1](2-1-ports-protocols-and-the-layers-that-matter.md): `cd ~/security-practice/helpdesk-lab`, then `.venv/bin/python app.py`).

1. See what your machine answers for `localhost`, without any network:

```bash
python3 -c "import socket; print(sorted({a[4][0] for a in socket.getaddrinfo('localhost', None)}))"
```

2. Ask the lab for its health page as usual, printing only the status code:

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:5050/health
```

3. Send the same request with a different `Host` header:

```bash
curl -s -o /dev/null -w "%{http_code}\n" -H "Host: attacker.example.com" http://127.0.0.1:5050/health
```

4. Imitate rebinding. `--resolve` tells curl, for this one command, that the name has the address `127.0.0.1`:

```bash
curl -s -o /dev/null -w "%{http_code}\n" --resolve attacker.example.com:5050:127.0.0.1 http://attacker.example.com:5050/health
```

5. Send an allowed name:

```bash
curl -s -o /dev/null -w "%{http_code}\n" -H "Host: localhost:5050" http://127.0.0.1:5050/health
```

**What you should see:** (1) `['127.0.0.1', '::1']`, possibly only one of them on your machine. (2) `200`. (3) `400`. (4) `400`: the connection reached your lab, but the name in the `Host` header is not one it serves. (5) `200`.

Optional, needs network and `dig`: run `dig +short CAA` followed by a domain you own, to see whether a CAA record exists. No output means none is set on that name.

Then do the exercise below this page in the app: find the dangling records in a sample zone.

## 4 · On your service

Read-only first.

1. Export or list the records of your domain from your DNS provider. Do not change anything yet.
2. For each `CNAME`, `A` and `AAAA`, name the service behind it and its owner. A record nobody can explain is a finding.
3. Note who can edit DNS and at the registrar, and whether those accounts use MFA.
4. Check whether your web servers and admin tools reject an unknown `Host`. Test on your own local or test copy.
5. Removing a record or adding CAA or DNSSEC changes a shared system: agree with your team first.

Questions to bring to the team: Which records did we create for trials that ended? What is the step in our "remove a service" list that deletes the DNS record?

## 5 · Check yourself

1. What makes a DNS record dangling? **It points at a resource or name that you no longer hold, which someone else may be able to claim.**
2. Does DNSSEC encrypt your lookups? **No. It signs records so tampering can be detected; the names stay visible.**
3. Why does listening on `127.0.0.1` not stop DNS rebinding? **The victim's own browser sends the request, so it arrives from the local machine; only checking the `Host` header tells it apart.**
4. When you remove a hosted service, what do you delete first? **The DNS record, then the service.**
5. What can CAA not stop? **Someone who controls your DNS, because they can change the CAA record.**

## 6 · Record note

In section 2 of your [Security record](../../kit/security-record.md), write who can edit your DNS, whether they use MFA, any record nobody can explain, and whether your service checks the `Host` header. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- MDN, Subdomain takeover: https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/Subdomain_takeover (checked 2026-12-22).
- RFC 5452, Measures for making DNS more resilient against forged answers: https://www.rfc-editor.org/rfc/rfc5452
- RFC 9364, DNS Security Extensions (DNSSEC): https://www.rfc-editor.org/rfc/rfc9364
- RFC 8659, DNS Certification Authority Authorization (CAA): https://www.rfc-editor.org/rfc/rfc8659

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

DNS is the address book of the internet. You ask for a name and you get an address. Everyone believes the answer, so whoever controls the book decides where your users go.

A record is one line in that book. Some give a name an address. A C name makes one name an alias for another. Others say where mail goes, who answers for the domain, and who may issue certificates. For security, ask of each one whether you still hold what it points at, and who can change it.

Here is the common mistake. You point a status subdomain at a hosting provider. Later you delete the page at the provider and forget the record. It now dangles. If someone else can claim that name, they serve their content on your subdomain. That's subdomain takeover. So when you remove a service, delete the DNS record first, then the service. When you add one, claim the name at the provider first, and add the record last.

Cache poisoning puts a false answer into a resolver's memory, so its users go to the wrong place. Use a maintained resolver and keep it patched. It defends itself by making its queries hard to guess.

DNS security extensions sign records, so tampering can be detected. They don't encrypt anything. A C A A record names which certificate authorities may issue for you, but it can't stop someone who controls your DNS. So protect that account with multi factor authentication and give it to few people.

Then there's DNS rebinding. A page loads from an attacker's name, and the name is then pointed at your own machine. The browser still thinks it's the same site, so the page can read what your local service answers. Listening on loopback doesn't help, because your own browser sends the request. The request really does arrive from your own machine.

The fix is to check the Host header, the name the browser thinks it is visiting, and refuse names you don't serve. Our lab does that. Send it a normal request and you get two hundred. Send the same request with a different Host header and you get four hundred. Imitate rebinding with curl's resolve option and you get four hundred again.

On your own service, list your records, name the owner of each, note who can edit them, and agree any change with your team. Write it in section two of your security record.

</details>
