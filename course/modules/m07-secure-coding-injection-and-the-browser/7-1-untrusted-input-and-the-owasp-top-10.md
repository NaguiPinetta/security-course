# Lesson 7.1 · Untrusted input and the OWASP Top 10

**Covers:** what untrusted input is and where it arrives; trust boundaries inside code; following a value from its source to its sink; the difference between validation and encoding; the OWASP Top 10:2025 as a map to the modules of this course. **Does not cover:** drawing trust boundaries for a whole system ([Lesson 4.2](../m04-threat-modelling/4-2-drawing-the-system-data-flows-and-trust-boundaries.md)); the checklist for API inputs and outputs ([Lesson 6.4](../m06-api-security/6-4-input-processing-and-output.md)); each injection in detail (Lessons [7.2](7-2-sql-injection.md), [7.3](7-3-command-injection-and-other-interpreters.md) and [7.4](7-4-cross-site-scripting-xss.md)).

## 1 · The idea

Picture a mail room. Anyone can post a letter to your company, write anything in it, and sign it with any name. The mail room accepts it, and nobody acts on an instruction just because it arrived in an envelope.

**Untrusted input** is any value that someone outside the code can choose or change. The obvious ones are form fields and query strings. Less obvious ones are headers, cookies, file names, uploaded files, the answer from another service, a message from a queue, and a row in your own database that a user wrote last month. "It comes from our own front end" does not make a value trusted: anyone can send a request without your front end.

A **trust boundary** is the line where data passes from something you don't control to something you do. In code, the line is usually a function: a route handler reads the request, and from there on the program acts with its own permissions.

Two words help you follow a value across that line. The **source** is where it enters. The **sink** is where it is used in a way that can do harm: a database query, a shell command, an HTML page, a file path, an address the server fetches. A sink reads text as instructions. Most bugs in this module and the next are a path from a source to a sink with nothing suitable in between.

In `helpdesk-lab`, the search route reads `q` (a source) and pastes it into SQL (a sink):

```python
q = request.args.get("q", "")
sql = f"SELECT id, title, status FROM tickets WHERE owner = '{user}' AND title LIKE '%{q}%' ORDER BY id"
```

**Two different defences.** People often mix them up.

- **Validation** asks: is this a value I accept at all? It happens at the boundary, when the value arrives. A status must be `open` or `closed`. A page size must be a whole number from 1 to 50. An allow-list of accepted shapes is stronger than a list of bad things to remove.
- **Encoding**, and its cousin parameter passing, asks: how do I hand this value to this sink so that it stays data? It happens at the sink, when the value leaves. SQL gets parameters, a program gets a list of arguments, HTML gets escaped text.

The lab's status route validates well:

```python
status = request.form.get("status", "")
if status not in ("open", "closed"):
    abort(400)
```

Validation cannot replace the second defence. A ticket title such as "O'Brien can't print" is perfectly valid and contains quotes. If the only protection is "reject quotes", you turn away real people and still miss the next trick. Accept what the field means, and encode for where it goes.

**The OWASP Top 10** is a list of the most important risk groups for web applications, published by the OWASP Foundation. The 2025 edition makes a good map of this course. The names are theirs; the one-line descriptions are ours.

| 2025 category | In one line | Modules and lessons |
|---|---|---|
| A01 Broken Access Control | Someone does what they may not | 5, 6.3, 7.5, 8.1, 8.4 |
| A02 Security Misconfiguration | Unsafe settings and defaults | 6.5, 11, 12 |
| A03 Software Supply Chain Failures | What you build with is compromised | 10, 11 |
| A04 Cryptographic Failures | Data is weakly protected | 2, 3 |
| A05 Injection | Input is run as instructions | 7 |
| A06 Insecure Design | The plan itself lacks a control | 4 |
| A07 Authentication Failures | Signing in can be beaten | 5, 6.2 |
| A08 Software or Data Integrity Failures | Unchecked code or data is trusted | 8.2, 10.6 |
| A09 Security Logging and Alerting Failures | Attacks pass unnoticed | 13, 15 |
| A10 Mishandling of Exceptional Conditions | Errors leave the program unsafe or talkative | 8.5 |

Use it to check that you have not forgotten a whole area. It is not a test plan, and passing it does not make a service secure.

## 2 · Why it matters

- **Every request is a claim.** The server can't know who typed it or with what tool, so each handler has to check for itself.
- **Stored data is still input.** A value saved safely today can reach a sink tomorrow through code that trusts "our own database".
- **Naming source and sink makes review possible.** "Where does this value end up?" finds more than "does this look secure?".
- **The wrong defence gives false comfort.** Stripping characters at the door looks busy and leaves the sink as it was.

## 3 · Try it

Twenty minutes, on your own lab. Use two terminals.

1. Make the lab if you haven't yet, then start it in the first terminal:

```bash
node ~/security-course/practice/setup.mjs helpdesk-lab
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py
```

2. In the second terminal, list the sources, the places where `app.py` reads the request:

```bash
cd ~/security-practice/helpdesk-lab
grep -n 'request\.\(args\|form\|files\|headers\|get_json\)' app.py
```

3. Let the course's Semgrep rules point at some dangerous sinks:

```bash
node ~/security-course/practice/scan.mjs semgrep
```

4. Sign in, then send a status that is not on the list:

```bash
curl -s -c jar.txt -d name=alice -d password=alice-practice-pw http://127.0.0.1:5050/login
curl -s -b jar.txt -w ' [%{http_code}]\n' -d status=banana http://127.0.0.1:5050/tickets/1/status
```

5. Search for an ordinary surname:

```bash
curl -s -b jar.txt -w ' [%{http_code}]\n' --get --data-urlencode "q=O'Brien" http://127.0.0.1:5050/tickets/search
```

6. On paper, pick three lines from step 2. For each, write the source, the sink, what validates it, and what encodes it. Include one where the answer is "nothing".
7. Do the exercise below in your browser.

**What you should see:** (2) About seventeen lines, such as `request.args.get("q", "")` and `request.form.get("status", "")`. (3) Findings from several lessons, among them `app.py:183  course.python.sql-built-from-strings` and `templates/ticket.html:13  course.python.jinja-safe-filter`. The count and line numbers depend on what you have already fixed. The scanner finds known patterns only, so it does not list every sink. (4) A `400 Bad Request` page: validation at work. (5) On the unfixed lab, `[500]` with `near \"Brien\": syntax error` and a stack trace. No attacker was needed to reach the bug. If you have done Lesson 7.2 already, you get `{"tickets":[]} [200]`.

## 4 · On your service

Read-only, on the code of your service.

1. Pick one feature that takes input, such as a search, an upload or a webhook.
2. List its sources, including the less obvious ones: headers, file names, other services, stored rows.
3. Follow each value to its sinks. Write them as `source -> function -> sink`.
4. For each path, note the validation at the boundary and the encoding or parameters at the sink. A blank is a finding.

Questions to bring to the team: Where do we validate, and is it the same place for every route? Which values do we trust only because they are "internal"? Which Top 10 category has nobody looked at?

## 5 · Check yourself

1. Is a row read from your own database untrusted input? **Yes, if a user or another system could have written its content.**
2. What is a sink? **A place where a value is used so that text can act as instructions, such as a query, a command, a page or a path.**
3. Where does validation happen, and where encoding? **Validation where the value arrives; encoding or parameters where it is used.**
4. Why not simply remove quotes from all input? **It damages real values like O'Brien and leaves other sinks and tricks open.**
5. What is the Top 10 good for? **Checking that no whole area of risk is forgotten; it is not a test plan or a proof of safety.**

## 6 · Record note

In section 7 of your [Security record](../../kit/security-record.md), write the source-to-sink paths you traced, one row each, with what validates and what encodes them. Mark each row decided, guess (?) or open. The team's rules for these go in the [input and output handling standard](../../kit/input-output-standard.md).

<details>

<summary>Sources and further reading</summary>

- OWASP Top 10:2025: https://owasp.org/Top10/2025/ (checked 2026-12-22).
- OWASP Cheat Sheet Series, Input Validation: https://cheatsheetseries.owasp.org/
- Validation with typed models in Python, the Python developer course: https://naguipinetta.github.io/python-developer-course/learn/modules/m13-web-with-fastapi/13-3-request-and-response-models

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

Picture a mail room. Anyone can post a letter, write anything in it, and sign any name. Nobody acts on an instruction just because it arrived in an envelope.

Your code has a mail room too. Untrusted input is any value that someone outside the code can choose or change. Form fields and query strings, yes, but also headers, cookies, file names, uploads, answers from other services, and rows in your own database that a user wrote.

It comes from our own front end does not make a value trusted, because anyone can send a request without your front end.

Where that data crosses into code you control, you have a trust boundary. Then follow the value. The source is where it enters. The sink is where it can do harm: a query, a shell command, a page, a file path. A sink reads text as instructions.

There are two defences, and people mix them up. Validation asks whether you accept this value at all, and it happens when the value arrives. A status must be open or closed. Encoding, or passing parameters, asks how to hand the value to the sink so it stays data, and it happens where the value is used.

One cannot replace the other. The name O'Brien is perfectly valid and contains a quote. In our lab, searching for it breaks the query, and no attacker was needed.

So do not clean input by deleting characters. You turn real people away, and the sink stays as it was. Accept what the field means, and encode for where it goes. In our lab, the status route validates well, and the search route does not encode at all.

Finally, the map. The OWASP Top ten, edition twenty twenty-five, lists ten groups of risk: broken access control, misconfiguration, supply chain failures, cryptographic failures, injection, insecure design, authentication failures, integrity failures, logging and alerting failures, and mishandled exceptional conditions. This course has a lesson or a module for each. Use the list to check that no whole area is forgotten. It is not a test plan, and passing it does not make a service secure.

Your turn, starting read only. Pick one feature of your service that takes input. List its sources, including the less obvious ones. Follow each value to its sinks, and note what validates it and what encodes it. A blank is a finding. Then ask your team which values you trust only because they are internal, and which category nobody has looked at.

</details>
