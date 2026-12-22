# Lesson 6.6 · Abuse: rate limits, resource limits and monitoring

**Covers:** requests that are valid one at a time and harmful in bulk; limiting failed sign-ins; a maximum page size; body size limits and timeouts; what to record and watch; the two planted faults in helpdesk-lab and their fixes. **Does not cover:** rate limit responses, headers and algorithms in API design (the API Design course, [Lesson 10.3](https://naguipinetta.github.io/api-design-course/learn/modules/m10-security-and-performance/10-3-rate-limiting-and-throttling)); limiting at the scale of a system (the System Design course, [Lesson 12.4](https://naguipinetta.github.io/system-design-course/learn/modules/m12-reliability-patterns/12-4-throttling-and-rate-limiting)); attacks with stolen password lists ([Lesson 5.4](../m05-identity-and-access/5-4-credential-attacks-stuffing-spraying-pass-the-hash-and-replay.md)); detection rules and alerts ([Module 13](../m13-logging-and-detection/README.md)).

## 1 · The idea

A cash machine lets you get your code wrong a few times, then keeps the card. It also caps how much you can take out in one day. Each single action is allowed. The number of them is what gets limited.

**Failed sign-ins.** The lab's login compares the password and answers. It does this as often as you ask. A program can try passwords all night. A **rate limit** caps how often something may happen in a period. For sign-in, count the failures, not the attempts: a real user or a script that signs in correctly many times is not guessing. Five wrong passwords in five minutes is this course's example; choose your own from how your users behave.

What should you count by? The lab counts per **client address and account name**. Counting by name alone lets a stranger lock a victim out by failing on purpose. Counting by address alone punishes everyone behind one office connection. The pair avoids both, but it misses one password tried against many names, and many addresses trying one name. Larger services add a limit per address and per account with higher thresholds, and ask for a second factor.

A refused request gets **429 Too Many Requests** with a `Retry-After` header, in seconds. The lab refuses even the correct password during the block, so the limit does not tell a guesser when they got it right.

The lab has two doors that take a password, `/login` and `/api/token`. Limiting one leaves the other open, so the limiter names both. It runs before the route and counts after it:

```python
@app.before_request
def limit_logins():
    if request.method == "POST" and request.path in LOGIN_PATHS and len(recent_failures(login_key())) >= MAX_FAILURES:
        log.warning("login limited for %r from %s", login_key()[1], request.remote_addr)
        return jsonify(error="too many failed attempts, try again later"), 429, {"Retry-After": str(WINDOW)}
```

This keeps counts in memory, which suits one lab process. With several servers, counts belong in a shared store with expiry, or in the gateway. Behind a proxy, `remote_addr` is the proxy unless you configure it correctly.

**Unrestricted resource use.** One request can also cost far too much:

```python
limit = int(request.args.get("limit", "20"))
```

The client picks the page size. With a large table, `limit=1000000` reads and sends everything. A negative number is worse in SQLite: `LIMIT -1` means no limit. And `limit=abc` crashes. Set a floor, a ceiling and a default:

```python
limit = max(1, min(request.args.get("limit", 20, type=int), 100))
```

`type=int` falls back to 20 when the value is not a number.

The same question applies elsewhere. How large may a body or an upload be? Flask has `MAX_CONTENT_LENGTH`; a proxy usually has its own setting. How long may a database query or a call to another service take? Without a **timeout**, slow requests pile up and hold every worker; the lab's link preview gives up after 5 seconds. Which actions cost money or send messages, such as email and text codes? Give those their own limit.

**What to monitor.** A limit slows someone down; monitoring tells you they are there. Record failed sign-ins and 429s, 403 and 404 answers on object addresses (someone may be walking the ids), 5xx errors, unusually large responses and slow requests. Never record passwords or tokens. Then decide who looks: a number nobody watches protects nothing. Set an alert on a jump above your normal level.

## 2 · Why it matters

- **Guessing is cheap when unlimited.** Weak and reused passwords fall to patience alone.
- **One caller can take the service down.** A few huge requests can do what thousands of normal ones do not.
- **It can cost real money.** API4 in the OWASP API Security Top 10 (2023 edition), unrestricted resource consumption, covers paid calls and messages as well as load.

## 3 · Try it

Twenty minutes, against your own lab on `127.0.0.1`, under the [rules of engagement](../m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md). Six requests are enough to show the gap; do not load-test anything.

1. Start the lab in the first terminal:

```bash
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py
```

2. In the second terminal, sign in as alice, try six wrong passwords for bob, then ask for a huge page:

```bash
cd ~/security-practice/helpdesk-lab
curl -s -c jar.txt -d name=alice -d password=alice-practice-pw http://127.0.0.1:5050/login
for i in 1 2 3 4 5 6; do curl -s -o /dev/null -w "%{http_code} " -d name=bob -d password=wrong-$i http://127.0.0.1:5050/login; done; echo
curl -s -b jar.txt "http://127.0.0.1:5050/api/tickets?limit=100000"
```

3. Fix sign-in. In `app.py`, add `import time` under `import sys`, then paste this block just above `@app.post("/login")`, indented like it:

```python
    LOGIN_PATHS = ("/login", "/api/token")
    MAX_FAILURES, WINDOW = 5, 300  # wrong passwords per client address and name, in seconds
    failures = {}

    def login_key():
        data = request.get_json(silent=True) if request.is_json else request.form
        name = data.get("name", "") if hasattr(data, "get") else ""
        return request.remote_addr, str(name)[:64]

    def recent_failures(key):
        return [t for t in failures.get(key, []) if time.monotonic() - t < WINDOW]

    @app.before_request
    def limit_logins():
        if request.method == "POST" and request.path in LOGIN_PATHS and len(recent_failures(login_key())) >= MAX_FAILURES:
            log.warning("login limited for %r from %s", login_key()[1], request.remote_addr)
            return jsonify(error="too many failed attempts, try again later"), 429, {"Retry-After": str(WINDOW)}

    @app.after_request
    def count_failed_logins(resp):
        if request.method == "POST" and request.path in LOGIN_PATHS:
            if resp.status_code == 401:
                failures[login_key()] = recent_failures(login_key()) + [time.monotonic()]
            elif resp.status_code == 200:
                failures.pop(login_key(), None)
        return resp
```

4. Fix the page size: under `PLANTED (Lesson 6.6)` in `api_tickets`, replace the `limit =` line with the one from section 1.

5. Stop the lab, start it again and repeat step 2. Then try the correct password for bob, a negative page size, and read the log:

```bash
curl -s -D - -d name=bob -d password=bob-practice-pw http://127.0.0.1:5050/login
curl -s -b jar.txt "http://127.0.0.1:5050/api/tickets?limit=-1"
grep "login limited" helpdesk.log
```

6. Check your work, then commit:

```bash
node ~/security-course/practice/check.mjs 6.6
git commit -am "Limit failed sign-ins and page size"
```

**What you should see:** (2) alice's sign-in, `401 401 401 401 401 401`, and `{"limit":100000,...}`. (5) The loop now ends `429`: `401 401 401 401 401 429`. The huge page request answers `"limit":100`. The correct password also gets `429 TOO MANY REQUESTS`, with `Retry-After: 300`. The negative request says `"limit":1`. The log holds lines ending `login limited for 'bob' from 127.0.0.1`. Restarting the lab clears the block. (6) Six ✓ lines and `6 of 6 checks pass.` Then one file changed.

## 4 · On your service

Read-only first.

1. List the routes that take a password or code, send a message, cost money or return a list. For each, note its limit, or "none".
2. Read the settings for body size, request timeout and database timeout.
3. Look at last week's logs: can you count failed sign-ins and 429s?
4. Agree with your team first before adding a limit to a live service. Measure normal use, log what would be blocked for a while, then enforce.

Questions to bring to the team: What can one caller cost us in an hour? Who is told when failed sign-ins jump?

## 5 · Check yourself

1. Why count failed sign-ins and not all sign-ins? **Correct sign-ins are not guessing, and counting them blocks real users.**
2. What goes wrong if you limit by account name only? **Anyone can lock a user out by failing on purpose.**
3. Which two bounds does a page size need? **A minimum and a maximum, plus a default.**
4. Your service runs on four servers with counts in memory. What happens? **Each counts alone, so a caller gets up to four times the limit.**
5. Does a rate limit replace monitoring? **No. It slows an attempt; monitoring tells you it is happening.**

## 6 · Record note

In section 6 of your [Security record](../../kit/security-record.md), write each limit your service has (sign-in, page size, body size, timeouts), where it is enforced, and which signals someone watches. Mark each entry decided, guess (?) or open. This completes the module's section.

<details>

<summary>Sources and further reading</summary>

- RFC 6585, status 429 Too Many Requests: https://www.rfc-editor.org/rfc/rfc6585
- OWASP API Security Top 10, 2023 edition, API4 Unrestricted Resource Consumption: https://api-security.owasp.org/ (checked 2026-12-22).
- MITRE CWE-307, Improper Restriction of Excessive Authentication Attempts: https://cwe.mitre.org/data/definitions/307.html
- SQLite documentation, the LIMIT clause: https://www.sqlite.org/lang_select.html
- Flask documentation, `MAX_CONTENT_LENGTH`: https://flask.palletsprojects.com/en/stable/config/

All text, code and examples in this lesson are original. roadmap.sh (API Security Best Practices) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A cash machine lets you get your code wrong a few times, then keeps the card. It also caps what you can take out in a day. Each action is allowed. The number of them is limited.

Our lab answers wrong passwords as often as you send them. A rate limit caps how often something may happen. For sign-in, count the failures, not the attempts, because someone who signs in correctly is not guessing. Our example is five failures in five minutes.

Count by client address and account name together. By name alone, a stranger can lock you out on purpose. By address alone, a whole office suffers. The pair still misses one password tried on many names, so larger services add more limits and a second factor. A blocked caller gets four twenty-nine with a retry after header. And remember both doors: the login page and the token endpoint. Counts in memory only work for one process.

The second fault is page size. The client chooses it, with no maximum, and in our database a negative limit means no limit at all. Set a floor, a ceiling and a default. Then ask the same about bodies, uploads and timeouts, and about anything that costs money, like sending messages.

A limit slows someone down. Monitoring tells you they are there. Record failed sign-ins, refusals, server errors and unusually large or slow requests, never passwords or tokens, and make sure somebody watches.

This matters because unlimited guessing is cheap, one caller can take you down, and it can cost real money.

Now try it on your own lab. Six wrong passwords get six ordinary refusals, and a page of one hundred thousand is accepted. Paste in the limiter and change the page size line. Restart and repeat. The sixth wrong password gets four twenty-nine. So does the right one, so a guesser learns nothing. The page is capped at one hundred, a negative number becomes one, and the log records the block. The check should show six passes.

On your service, list every route that takes a password or code, sends a message, costs money or returns a list, and note its limit. Read your size and timeout settings. Before you add a limit to a live service, agree with your team, measure normal use, log what would be blocked, then enforce. Finally, write the limits and the watched signals in section six of your security record. That completes the module.

</details>
