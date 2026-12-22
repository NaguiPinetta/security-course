# Lesson 2.4 · Secure and insecure protocols

**Covers:** what makes a protocol insecure; a table of old protocols and their replacements (Telnet, FTP, HTTP, LDAP, mail, SNMP and more); why "encrypted" and "verified" differ; seeing what plain HTTP carries, on your own lab; a function that flags insecure endpoints in a configuration. **Does not cover:** using SSH ([Linux course, Lesson 13.8](https://naguipinetta.github.io/linux-course/learn/modules/m13-networking/13-8-ssh)); `scp`, `sftp` and `rsync` ([Linux course, Lesson 13.9](https://naguipinetta.github.io/linux-course/learn/modules/m13-networking/13-9-file-transfer)); what TLS itself guarantees ([Lesson 2.3](2-3-tls-what-it-guarantees-and-what-it-does-not.md)); directory sign-in with LDAP and Kerberos ([Lesson 5.2](../m05-identity-and-access/5-2-single-sign-on-and-directories-sso-ldap-kerberos-and-radius.md)).

## 1 · The idea

A postcard and a sealed letter use the same post. The difference is who can read and alter the message on the way. Many protocols in use today were designed when the network was small and friendly, and they send postcards.

A protocol is **insecure** for your purpose when it lacks one of three things: it does not **encrypt** (anyone on the path can read it), it does not protect **integrity** (they can change it), or it does not **authenticate the other end** (you may be talking to someone else). The worst ones also send the password as it is.

| Old | Port | Problem | Use instead |
|---|---|---|---|
| Telnet | 23 | logins and commands in clear text | SSH (22) |
| FTP | 21 | password and files in clear text | SFTP (runs over SSH) or FTPS (FTP with TLS) |
| HTTP | 80 | everything readable and changeable | HTTPS (443) |
| LDAP | 389 | a simple bind sends the password as it is | LDAPS (636), or StartTLS on 389, required |
| SMTP without TLS | 25, 587 | mail and passwords readable | submission with TLS (465, or 587 with STARTTLS required) |
| POP3, IMAP without TLS | 110, 143 | password and mail readable | the TLS ports 995 and 993 |
| SNMP v1 and v2c | 161 | a "community string" in clear text is the only password | SNMPv3 with authentication and privacy |
| syslog over UDP | 514 | log lines readable, forgeable, droppable | syslog over TLS (6514) |
| plain DNS | 53 | queries readable and answers forgeable on the path | DNS over TLS (853) or over HTTPS, to your resolver |

Three traps hide in that table.

**Optional encryption is weak encryption.** `STARTTLS` upgrades a plain connection to TLS. If the client carries on in plain text when the upgrade is missing, someone on the path only has to remove the offer. Configure it as **required**. For mail between domains, publishing an MTA-STS policy asks sending servers to insist on TLS.

**Encrypted is not verified.** A client that accepts any certificate, or an SSH user who types "yes" to a changed host key without asking why, encrypts the conversation with whoever is there.

**A replacement only helps when the old one is off.** If FTP still listens next to SFTP, someone will keep using it, and its passwords are probably the same ones.

**"It's internal."** Internal networks hold laptops, printers, containers and sometimes an intruder. Treat them as untrusted, as in [Lesson 1.3](../m01-security-concepts/1-3-defence-in-depth-and-zero-trust.md). Plain traffic on loopback is a narrower case: it does not leave the machine, so the lab speaks plain HTTP there on purpose.

**What plain HTTP carries.** When you sign in to `helpdesk-lab`, the request body is just text:

```text
name=alice&password=alice-practice-pw
```

and the reply hands back a session cookie, also as text. On a real network, anyone able to read those bytes could reuse either one.

## 2 · Why it matters

- **A read password is reused.** People and services use one password in several places, so one plain protocol can open others.
- **Changed data is harder to notice than stolen data.** A plain download or update channel lets someone on the path swap what you run.
- **The fix is usually available.** Nearly every old protocol has a maintained replacement; the work is finding where the old one still runs.

## 3 · Try it

Fifteen minutes against your own lab. This reads only what your own curl sends and receives. Start the lab in one terminal (`cd ~/security-practice/helpdesk-lab`, then `.venv/bin/python app.py`).

1. Sign in as alice and record everything curl sends and receives:

```bash
cd ~/security-practice/helpdesk-lab
curl -s --trace-ascii trace.txt -o /dev/null -d name=alice -d password=alice-practice-pw http://127.0.0.1:5050/login
```

2. Find the password in the record:

```bash
grep "password" trace.txt
```

3. Find the session cookie:

```bash
grep -A1 "Set-Cookie" trace.txt
```

4. Look for programs listening on old protocol ports on your machine:

```bash
lsof -nP -iTCP:21 -iTCP:23 -iTCP:80 -iTCP:110 -iTCP:143 -iTCP:389 -sTCP:LISTEN
```

On Linux, run `ss -ltn` and look for those numbers.

**What you should see:** (1) No output; a file `trace.txt` appears. (2) `0000: name=alice&password=alice-practice-pw`. (3) Two lines, because the record wraps long headers: one starting `0000: Set-Cookie: session=eyJ1c2VyIjoi`, then the rest of the value ending `; HttpOnly; Path=/`. Your value differs. Both secrets are in clear text, and the cookie has no `Secure` attribute, so a browser would also send it over plain HTTP. (4) Usually nothing. Any line is a program to identify. `trace.txt` now holds a sample password and a session: don't add it to a commit, and never trace a real account into a file.

Then do the exercise below this page in the app: flag the insecure endpoints in a configuration.

## 4 · On your service

Read-only first.

1. Search configuration and code for `http://`, `ftp://`, `ldap://`, `ws://` and `telnet`, and for mail settings with TLS off or optional.
2. List how people administer your servers and network devices. Anything on Telnet, or on SNMP v1 or v2c, goes on the list.
3. For each finding, write what would be exposed, and to whom.
4. Switching a protocol can break the other side. Agree with your team first, move the clients, then turn the old service off.

Questions to bring to the team: Which connections do we assume are safe because they are "internal"? Is there a vendor or partner that only offers the old protocol, and what limits the damage there?

## 5 · Check yourself

1. Name the three protections a protocol may lack. **Encryption, integrity and authentication of the other end.**
2. Why is optional STARTTLS weak? **Someone on the path can remove the offer, and the client then continues in plain text.**
3. What is the only password in SNMP v2c, and how does it travel? **The community string, in clear text.**
4. You add SFTP. Is the FTP problem solved? **Only when FTP is switched off and the clients have moved.**
5. Why is plain HTTP on `127.0.0.1` acceptable for the lab? **The traffic does not leave the machine; the same request on a network would expose the password and cookie.**

## 6 · Record note

In section 2 of your [Security record](../../kit/security-record.md), list every connection of your service that uses an old or optional-TLS protocol, its replacement and who will move it. Write "none found" if you searched and found none. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- RFC 4217, Securing FTP with TLS: https://www.rfc-editor.org/rfc/rfc4217
- RFC 8314, Use of TLS for email submission and access: https://www.rfc-editor.org/rfc/rfc8314
- RFC 8461, SMTP MTA Strict Transport Security: https://www.rfc-editor.org/rfc/rfc8461
- RFC 3414, User-based Security Model for SNMPv3: https://www.rfc-editor.org/rfc/rfc3414
- RFC 5425, TLS transport mapping for syslog: https://www.rfc-editor.org/rfc/rfc5425
- RFC 7858, DNS over TLS: https://www.rfc-editor.org/rfc/rfc7858

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A postcard and a sealed letter use the same post. The difference is who can read and change the message on the way. Many old protocols send postcards.

A protocol is insecure when it lacks one of three things. It doesn't encrypt, so anyone on the path can read it. It doesn't protect integrity, so they can change it. Or it doesn't authenticate the other end. Then you may be talking to someone else. The worst ones also send your password exactly as it is.

The list is familiar. Telnet becomes S S H. F T P becomes S F T P or F T P S. H T T P becomes H T T P S. L D A P needs T L S. Mail needs T L S. Old S N M P, with its community string in clear text, becomes version three. Plain D N S can be protected on the way to your resolver, and system logs can travel over T L S.

Watch three traps. Optional encryption is weak, because someone on the path can remove the offer, so make T L S required. For mail between domains, you can publish a policy asking senders to insist on it. Encrypted isn't verified, if the client accepts any certificate. And a replacement only helps once the old service is switched off. While it runs, someone will keep using it, probably with the same password.

Don't excuse plain protocols because a network is internal. Internal networks hold laptops, printers and containers, and sometimes an intruder. Loopback is different: the traffic never leaves your machine.

To see what plain H T T P carries, sign in to the lab with curl and record the traffic to a file. Search it and you'll find the password, exactly as typed. Then find the session cookie, also readable. It also lacks the secure attribute, so a browser would send it over plain H T T P. On a real network, anyone who could read those bytes could reuse either one. That file holds a sample password, so keep it out of your commits.

Then check your machine for listeners on old protocol ports.

On your service, search the configuration and code for plain addresses and for mail settings where T L S is off or optional. List what would be exposed. Agree the change with your team, move the clients first, and then turn the old service off. Write it all in section two of your security record.

</details>
