# Lesson 13.1 · What to log for security

**Covers:** the fields of a security event (time in UTC, who, what, result, source, request id); what never to log; log injection; clocks; retention and access; adding sign-in and admin events to the lab. **Does not cover:** keeping error detail and passwords out of responses and logs ([Lesson 8.5](../m08-secure-coding-the-server-side/8-5-errors-logs-and-information-leaks.md)); the signals of credential attacks ([Lesson 5.4](../m05-identity-and-access/5-4-credential-attacks-stuffing-spraying-pass-the-hash-and-replay.md)); collecting logs from many sources ([Lesson 13.2](13-2-log-sources-event-logs-syslog-netflow-and-packet-captures.md)); alerts ([Lesson 13.3](13-3-siem-alerts-and-triage.md)).

## 1 · The idea

A shop keeps a visitors' book at the back door. A useful line says: "Tuesday 14:03, Sam, asked for the stock room, was refused, came through the yard." A useless one says: "someone came". And a book that lists only the people who got in tells you nothing about who tried the handle all night.

A **security event** is one line in that book: a record that something happened which matters for protecting the service. Six fields make it useful:

| Field | Answers | Sample |
|---|---|---|
| time | when, in **UTC** (the world's shared clock, no time zones) | `2026-12-22T14:03:11Z` |
| who | which account, or which name was claimed | `bob` |
| what | which action on what | `POST /login` |
| result | success, failure, blocked or refused | `failure` |
| source | where the request came from | `127.0.0.1` |
| request_id | a random value for this one request | `6b8722006d0bdebe` |

The **request id** ties together everything that one request wrote, and you can return it to the client so a user can quote it.

Record at least: sign-ins that succeed and fail, refusals (someone asked for something they may not have), changes to passwords, roles and keys, admin actions, and bulk reads or exports.

`helpdesk-lab` as shipped writes a text line for every login attempt, and nothing about how it ended:

```python
row = user_row(name)
if row is None or not check_password_hash(row["pw_hash"], pw):
    # PLANTED (Lesson 13.1): a failed sign-in leaves no security event
    return jsonify(error="wrong name or password"), 401
```

So the question "did anyone guess bob's password last night?" has no answer. A **structured** event, written as JSON with named fields, answers it with a search instead of guesswork.

**What never goes in.** Passwords, tokens, session cookies, API keys, reset codes, full card numbers and whole request bodies. Personal data only with a reason. Note that people sometimes type a password into the name box, so a failed sign-in name can be a secret too. That is one reason to limit who reads these logs.

**Log injection.** The name in a failed sign-in was chosen by a stranger. Paste it into a text line and a line break in it starts a new line, which can look like a real event. JSON writes a line break as the two characters `\n`, so the whole name stays in its field.

**Clocks.** Events from two machines can only be put in order if their clocks agree. Keep every server synchronised over **NTP** (Network Time Protocol), and write UTC. A time without a zone is a puzzle during an incident.

**Retention and access.** Decide how long you keep security events (for example 90 days searchable and a year archived), who may read them, and who may delete them. Send a copy off the machine that wrote it, to a place its service account cannot edit. Somebody who takes over a server will look for the log.

## 2 · Why it matters

- **You cannot detect what you never recorded.** Every rule later in this module reads these events.
- **It is its own item in the OWASP Top 10:2025.** A09 is Security Logging and Alerting Failures.
- **Incidents are reconstructed from logs.** Without who, when and result, you can only guess how far it went.
- **Logs cost money and hold personal data.** Choosing events beats recording everything.

## 3 · Try it

Twenty-five minutes, on your own lab, under your [rules of engagement](../m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md). Use two terminals.

1. Start the lab in the first terminal:

```bash
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py
```

2. In the second, sign in as alice, guess wrongly once for bob, and ask for the admin report as alice:

```bash
cd ~/security-practice/helpdesk-lab
curl -s -c jar.txt -d name=alice -d password=alice-practice-pw http://127.0.0.1:5050/login
curl -s -d name=bob -d password=wrong-1 http://127.0.0.1:5050/login
curl -s -b jar.txt -o /dev/null -w "%{http_code}\n" http://127.0.0.1:5050/admin/report
```

3. Look for security events:

```bash
grep -c 'security {' helpdesk.log
tail -n 2 helpdesk.log
```

4. Add the two imports to `app.py`, under `import argparse`:

```python
import json
from datetime import datetime, timezone
```

5. Paste this block just above `@app.get("/health")`, indented like it. It runs after every request, so it works whether or not you have added a sign-in limit or changed the admin routes:

```python
    def security_event(event, who, result, request_id):
        log.info("security %s", json.dumps({
            "time": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "event": event, "who": who, "what": f"{request.method} {request.path}",
            "result": result, "source": request.remote_addr, "request_id": request_id}))

    @app.after_request
    def security_events(resp):
        request_id = resp.headers.setdefault("X-Request-ID", secrets.token_hex(8))
        if request.method == "POST" and request.path in ("/login", "/api/token"):
            data = request.get_json(silent=True) if request.is_json else request.form
            who = str(data.get("name", ""))[:64] if hasattr(data, "get") else ""
            outcome = {200: "success", 401: "failure", 429: "blocked"}.get(resp.status_code)
            if outcome:
                security_event(f"login.{outcome}", who, outcome, request_id)
        elif request.path.startswith(("/admin/", "/api/admin/")) and resp.status_code in (401, 403):
            security_event("admin.refused", session.get("user", ""), "refused", request_id)
        return resp
```

6. Stop the lab (Ctrl+C), start it again, repeat step 2, then read the events:

```bash
grep 'security {' helpdesk.log | tail -n 3
```

7. Try to forge a line with a line break in the name, and look at the answer's headers:

```bash
curl -s -D - -o /dev/null --data-urlencode $'name=eve\nINFO all good' -d password=wrong-2 http://127.0.0.1:5050/login
grep 'security {' helpdesk.log | tail -n 1
```

8. Check, then commit:

```bash
node ~/security-course/practice/check.mjs 13.1
git commit -am "Record security events for sign-in and refused admin access"
```

**What you should see:** (2) `{"ok":true,"user":"alice"}`, `{"error":"wrong name or password"}` and `403`. (3) `0`, then two `login attempt` lines. On a fresh lab they include the passwords; after Lesson 8.5 they read `login attempt name='bob'`. Neither says whether it worked. (6) Three lines, each with your computer's local time first, then `security` and JSON, for example `{"time": "2026-12-22T22:14:45Z", "event": "login.failure", "who": "bob", "what": "POST /login", "result": "failure", "source": "127.0.0.1", "request_id": "6b8722006d0bdebe"}`. The other two are `login.success` for alice and `admin.refused` for alice. The local time and the UTC time may differ by hours. (7) `HTTP/1.1 401 UNAUTHORIZED` among the headers with an `X-Request-ID`, and one event whose `who` is `"eve\nINFO all good"`, with the same request id. (8) Six ✓ lines and `6 of 6 checks pass.`, then one commit.

## 4 · On your service

Read-only first.

1. Write down the events your service should record, using the list in section 1.
2. In a test environment, fail one sign-in and get refused once. Find both in your logs. Are all six fields there?
3. Search your logging calls for request bodies, headers and tokens.
4. Ask where logs go, how long they are kept, who can read and delete them, and whether the servers' clocks are synchronised.
5. Changing log formats can break dashboards. Agree it with your team first.

Questions to bring to the team: Could we say who signed in to the admin account last week? Could the person who breaks into a server erase that answer?

## 5 · Check yourself

1. Which six fields make a security event useful? **Time in UTC, who, what, result, source and request id.**
2. Why record failed sign-ins and refusals, not only successes? **They are where guessing and probing show first.**
3. How does JSON stop log injection through a name? **It writes a line break inside the field as `\n`, so no new line starts.**
4. Why send logs off the machine that wrote them? **Someone who takes over the machine can edit or delete the local file.**
5. Name two things that never go into a log. **Passwords and tokens (also cookies, keys, reset codes and full card numbers).**

## 6 · Record note

In section 13 of your [Security record](../../kit/security-record.md), list the security events your service records, the ones missing, how long they are kept and who can read them, each marked decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- OWASP Top 10:2025, A09 Security Logging and Alerting Failures: https://owasp.org/Top10/2025/
- OWASP Cheat Sheet Series, Logging: https://cheatsheetseries.owasp.org/
- NIST SP 800-92, Guide to Computer Security Log Management: https://csrc.nist.gov/pubs/sp/800/92/final
- RFC 5905, Network Time Protocol version 4: https://www.rfc-editor.org/rfc/rfc5905

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A shop keeps a visitors' book at the back door. A useful line says when, who, what they asked for, what happened and which way they came. A book that lists only the people who got in says nothing about who tried the handle all night.

A security event is one line in that book. Give it six fields. The time, in UTC, the world's shared clock. Who, meaning the account, or the name that was claimed. What was done. The result: success, failure, blocked or refused. The source, where the request came from. And a request id, a random value that ties together everything one request wrote.

Record sign-ins that work and fail, refusals, changes to passwords, roles and keys, admin actions and bulk exports.

Our lab writes a line for every login attempt and nothing about how it ended. So nobody can say whether someone guessed bob's password last night. An event written as JSON, with named fields, answers that with a search.

Some things never go in: passwords, tokens, cookies, keys, reset codes, card numbers and whole request bodies. People sometimes type a password into the name box, so limit who reads these logs.

A stranger chooses the name in a failed sign-in. Paste it into a text line, and a line break in it can start a fake event. JSON keeps the whole name inside its field.

Clocks matter too. Events from two machines only line up if their clocks agree, so synchronise them and write UTC. Then decide how long you keep events, who may read them and who may delete them. Keep a copy off the machine that wrote it, because someone who takes over a server will look for the log.

Events cost money and hold personal data, so choose them with care.

In the exercise you sign in, guess wrongly and ask for the admin report, and find no events at all. You paste one block into the lab that writes them after each request. Then you repeat the requests and read three events. You try to forge a line with a line break in the name, and it stays inside one field. Finally the checker confirms your fix, and you commit it. On your own service, start by writing down which events it should record.

</details>
