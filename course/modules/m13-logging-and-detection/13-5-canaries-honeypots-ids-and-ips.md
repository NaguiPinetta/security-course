# Lesson 13.5 · Canaries, honeypots, IDS and IPS

**Covers:** canary records and tokens; honeypots and their risks; legal and privacy points; where intrusion detection and prevention systems sit; adding a canary ticket to the lab. **Does not cover:** writing alert rules ([Lesson 13.4](13-4-writing-detection-rules.md)); fixing who may read a ticket ([Lesson 6.3](../m06-api-security/6-3-access-control-object-function-and-field-level.md)); firewalls and segments ([Lesson 2.5](../m02-networks-and-protocols-for-builders/2-5-segmentation-firewalls-and-the-dmz.md)).

## 1 · The idea

Miners once carried a canary because it reacted to bad air before they did. A security **canary** is something planted that nobody has a reason to touch. If it is touched, you hear about it.

Examples, all inside systems you own:

- a **canary record**: a ticket, a customer or a file that no screen or job uses;
- a **canary token**: a fake credential left where a thief would look, which works for nothing and reports every use;
- an unused admin account whose sign-in attempts alert.

Its strength is precision. Normal work never touches it, so one event is worth reading. Its limit is recall: an intruder who never goes near it is not seen.

A **honeypot** is a whole decoy: a fake server or service that looks worth attacking, watched closely. It is more work. A honeypot that can reach real systems or be used to attack others is a new risk you built yourself, so isolate it, limit its outbound traffic and keep it patched. Most small teams get more from a few canaries.

**Legal and privacy.** Plant only in your own systems, with the owner's agreement. Put no real personal data or working secrets in the bait. What you record about visitors is personal data in many places: keep what you need, set a retention time, and ask before running a public honeypot. Do not "strike back" at anyone. Tell the people who must know, so a colleague who trips it is not treated as a criminal; keep the list short.

**IDS and IPS.** An **intrusion detection system** watches and alerts. An **intrusion prevention system** sits in the path and can block. A **network** one looks at traffic; a **host** one looks at files and processes on a machine. A web application firewall is a kind of blocker for HTTP. Blocking is powerful and can also block your customers, so teams usually run a new rule in alert mode first. Encrypted traffic hides content from a network sensor unless it sits where TLS ends. Your application's own events still see the meaning: who asked for what.

**In the lab** the canary is ticket number 900, owned by an account that does not exist. No list shows it to anyone. The alarm watches the path, not one route, so a refused request is recorded as well as a successful one. Someone counting through ticket numbers trips it either way.

## 2 · Why it matters

- **Cheap, and quiet.** A few lines give a signal with very few false alarms.
- **It catches what rules miss.** It needs no threshold: once is enough.
- **A careless trap is a liability.** Real data or an exposed decoy turns a sensor into an incident.

## 3 · Try it

Twenty-five minutes, on your own lab, under your [rules of engagement](../m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md). You need [Lesson 13.1](13-1-what-to-log-for-security.md) done.

1. Start the lab, and in a second terminal sign in and ask for ticket 900 three ways:

```bash
cd ~/security-practice/helpdesk-lab
curl -s -c jar.txt -d name=alice -d password=alice-practice-pw http://127.0.0.1:5050/login
curl -s -b jar.txt -o /dev/null -w "%{http_code}\n" http://127.0.0.1:5050/api/tickets/900
curl -s -b jar.txt -o /dev/null -w "%{http_code}\n" http://127.0.0.1:5050/tickets/900
curl -s -b jar.txt -o /dev/null -w "%{http_code}\n" http://127.0.0.1:5050/tickets/900/print
```

2. In `app.py`, add `import re` under `import argparse`.

3. In `init_db`, just above `conn.commit()`, add the canary record:

```python
        conn.execute("INSERT OR IGNORE INTO tickets (id, owner, title, body) VALUES (900, 'canary', "
                     "'Backup codes for the admin account', 'Sample canary. Nobody has a reason to open this.')")
```

4. Paste this block just above `@app.get("/health")`:

```python
    CANARY_PATH = re.compile(r"(/api)?/tickets/900(/.*)?")

    @app.after_request
    def canary_alarm(resp):
        if CANARY_PATH.fullmatch(request.path):
            log.warning("security %s", json.dumps({
                "time": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
                "event": "canary.touched", "who": session.get("user", ""), "what": f"{request.method} {request.path}",
                "result": str(resp.status_code), "source": request.remote_addr,
                "request_id": resp.headers.setdefault("X-Request-ID", secrets.token_hex(8))}))
        return resp
```

5. Restart the lab, repeat step 1, then read the alarm and your own ticket list:

```bash
grep canary.touched helpdesk.log | tail -n 3
curl -s -b jar.txt http://127.0.0.1:5050/api/tickets
```

6. Check, then commit:

```bash
node ~/security-course/practice/check.mjs 13.5
git commit -am "Add a canary ticket and its alarm"
```

**What you should see:** (1) `404` three times: there is no such ticket yet. (5) The sign-in, then three status codes. On a fresh lab they are `200`, `404`, `200`: the API and print view hand the canary to alice, which are the holes of Lessons 6.3 and 8.4. With those fixed they are `404`, `404`, `404`. Either way, three `WARNING security` lines with `"event": "canary.touched"`, `"who": "alice"`, the path and the status in `result`. The list holds only alice's own tickets. (6) Three ✓ lines and `3 of 3 checks pass.`, then one commit.

## 4 · On your service

Do nothing on shared systems until your team agrees.

1. Choose one canary: a record no job reads, or an unused account. Check that backups, exports, search indexing and tests will not touch it.
2. Write who is told, what they do first, and who knows it exists.
3. List any IDS, IPS or firewall in front of the service, whether it blocks or only alerts, and who reads it.
4. Ask your privacy or legal contact before recording anything new about visitors.

Questions to bring to the team: If someone read every record one by one, what would tell us? Who reads our firewall's alerts?

## 5 · Check yourself

1. Why does a canary produce few false alarms? **Nothing in normal work has a reason to touch it.**
2. What does a canary not tell you? **Anything about an intruder who never touches it.**
3. What is the main difference between IDS and IPS? **An IDS alerts; an IPS sits in the path and can block.**
4. Name a risk of a honeypot. **If it is not isolated, it can be used to reach real systems or attack others.**
5. Why watch the path and not only successful reads? **A refused attempt is also a sign that someone is looking.**

## 6 · Record note

In section 13 of your [Security record](../../kit/security-record.md), write the canaries you will plant, who is told, and any IDS or IPS you have, marked decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- NIST SP 800-94, Guide to Intrusion Detection and Prevention Systems: https://csrc.nist.gov/pubs/sp/800/94/final
- MITRE ATT&CK T1078, Valid Accounts: https://attack.mitre.org/techniques/T1078/

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security) gave the topic names only. This is not legal advice.

</details>

<details>

<summary>Video script</summary>

Miners carried a canary because it reacted to bad air before they did. A security canary is something planted that nobody has a reason to touch.

It's planted only in systems you own. It can be a record no screen or job uses, a fake credential that works for nothing and reports every use, or an unused admin account. One event is worth reading, because normal work never touches it. Its strength is that false alarms are rare. Its limit is that an intruder who never goes near it isn't seen.

A honeypot is a whole decoy server. It's more work, and if it can reach real systems, you've built a new risk. So isolate it, limit what it can send out, and keep it patched. Most small teams get more from a few canaries.

Plant only in your own systems, with the owner's agreement, with no real data or working secrets. What you record about visitors can be personal data, so keep what you need. Never strike back. And tell the few who must know.

An intrusion detection system watches and alerts. An intrusion prevention system sits in the path and can block, which can also block your customers, so start in alert mode. A network sensor looks at traffic and a host sensor looks at one machine. Network sensors can't read encrypted content, but your application's events still say who asked for what.

In our lab the canary is ticket nine hundred, owned by an account that doesn't exist. You first ask for it three ways and get nothing. Then you add the record and a few lines that raise an event for any request on that path, successful or not. You ask again. On a fresh lab, two of the three requests hand the ticket to alice. On a fixed lab all three are refused. Both ways you get three alarms, and your own ticket list doesn't change. The checker confirms it. A canary needs no threshold, because once is enough.

On your service, change nothing until your team agrees. Then pick a canary that backups, exports and tests won't touch, and write down who's told and what they do first. Also list any detection system or firewall in front of the service, and whether it blocks or only alerts.

</details>
