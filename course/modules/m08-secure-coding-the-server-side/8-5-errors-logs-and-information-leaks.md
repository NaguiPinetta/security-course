# Lesson 8.5 · Errors, logs and information leaks

**Covers:** what a detailed error tells a stranger; a fixed message with a reference number for the client and the detail in the log; secrets and personal data that must not be logged; log injection; failing safely. **Does not cover:** designing error responses for an API (the API Design course, [Lesson 5.1](https://naguipinetta.github.io/api-design-course/learn/modules/m05-errors/5-1-error-handling-principles)); exceptions in Python (the Python developer course, [Lesson 3.5](https://naguipinetta.github.io/python-developer-course/learn/modules/m03-functions-and-errors/3-5-exceptions-and-error-handling)); which security events to record ([Lesson 13.1](../m13-logging-and-detection/13-1-what-to-log-for-security.md)).

## 1 · The idea

A locked shop has a note on the door. A helpful note says "closed, ask for order 4417". An unhelpful one says "closed because the back window latch broke, the safe is under the counter, the manager's code is 0912". Both explain why the door is shut. Only one helps a burglar.

Programs write two kinds of notes: **error responses**, which go to whoever sent the request, and **logs**, which stay with the team. A leak happens when something meant for the team goes to the stranger, or when a secret is written into the log, where many more people and tools can read it.

`helpdesk-lab` does both. When something goes wrong, this handler answers:

```python
return jsonify(error=str(exc), trace=traceback.format_exc()), 500
```

A **stack trace** is the list of function calls that led to the error. It shows file paths, the framework, versions of the language, lines of your code and sometimes values or SQL. One broken request hands a stranger a map of the inside.

The login route writes this:

```python
log.info("login attempt name=%s password=%s", name, pw)
```

Now every password, including mistyped ones that are one letter from the real one, sits in a file. Logs are copied to log services and backups, read by support staff and kept for months. A password store done well ([Lesson 3.2](../m03-cryptography-for-builders/3-2-storing-passwords-salts-bcrypt-and-argon2.md)) is undone by one log line.

**The fix for errors: split the message.** Give the client a fixed sentence and a **reference**, a random value that appears in both places. Put the detail in the log.

```python
ref = secrets.token_hex(4)
log.error("unhandled error %s on %s", ref, request.path, exc_info=exc)
return jsonify(error="something went wrong", ref=ref), 500
```

A user can quote the reference to support, and you find the full trace in seconds. You lose nothing: `exc_info` writes the whole stack trace to the log. Also turn off your framework's debug mode outside your own machine, because some debug pages show source code, and some can run code.

**The fix for logs: decide what goes in.** Never log passwords, tokens, session cookies, API keys, full card numbers or the whole request body "just in case". Log **who**, **what**, **when** and **the outcome**. Personal data needs a reason and a retention time. Exception messages can carry values too, so look at what your libraries put there.

The lab's fix also uses `%r` for the name. `%r` writes a quoted form where a line break shows as two characters, `\n`. With `%s`, a name containing a line break could add a second, invented line to your log. That is **log injection**. Structured logging, where each value is a named field in JSON, solves it more thoroughly.

**Fail closed.** An error inside a security check must end in "no". If checking a signature throws an exception and the code carries on as if it passed, that error is a way in. Catch the errors you expect, and let the rest stop the request.

## 2 · Why it matters

- **Error details shorten an attacker's work.** Knowing the database, framework and paths turns guessing into aiming.
- **Logs are a second copy of your data,** often with weaker access control than the database.
- **Both are in the OWASP Top 10:2025:** error messages with sensitive detail (CWE-209) under A10, and secrets in logs (CWE-532) under A09.
- **A logged secret stays leaked.** Fixing the code does not remove old lines, so the secret needs changing ([Module 9](../m09-secrets/9-4-rotation-and-revocation.md)).

## 3 · Try it

Fifteen minutes, on your own lab, under your [rules of engagement](../m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md). Use two terminals.

1. Start the lab in the first terminal:

```bash
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py
```

2. In the second, sign in as alice, then send a request the code does not expect:

```bash
cd ~/security-practice/helpdesk-lab
curl -s -c jar.txt -b jar.txt -d name=alice -d password=alice-practice-pw http://127.0.0.1:5050/login
curl -s -b jar.txt "http://127.0.0.1:5050/api/tickets?limit=abc"
```

If you have done [Lesson 6.6](../m06-api-security/6-6-abuse-rate-limits-resource-limits-and-monitoring.md) and that request is now refused, this one also reaches a code path that expects something else:

```bash
curl -s -H 'Content-Type: application/json' -d '[1]' http://127.0.0.1:5050/api/token
```

3. Look for passwords in the log:

```bash
grep password helpdesk.log
```

4. Fix the error handler in `app.py`, in `on_error`. Replace the `log.error` line, the comment and the `return` line under it with:

```python
        ref = secrets.token_hex(4)
        log.error("unhandled error %s on %s", ref, request.path, exc_info=exc)
        return jsonify(error="something went wrong", ref=ref), 500
```

5. Fix the login line. Replace the `log.info` call in `login`, and the Lesson 8.5 comment above it, with:

```python
        log.info("login attempt name=%r", name)
```

6. Restart the lab, repeat step 2, and read the end of the log:

```bash
tail -n 14 helpdesk.log
```

7. Check, then commit:

```bash
node ~/security-course/practice/check.mjs 8.5
git commit -am "Hide error detail from clients, keep passwords out of logs"
```

**What you should see:** (2) Sign-in succeeds. The second command gets a long JSON answer (an HTTP 500): `{"error":"invalid literal for int() with base 10: 'abc'","trace":"Traceback (most recent call last): ...` with full file paths of your computer. (3) A line ending `login attempt name=alice password=alice-practice-pw`. (6) The answer is now short, for example `{"error":"something went wrong","ref":"08a25a2a"}`. The log shows `ERROR unhandled error <your ref> on ...` followed by the whole traceback, and new login lines read `login attempt name='alice'`. Old lines with the password are still in the file: treat such a password as leaked. (7) Three ✓ lines and `3 of 3 checks pass.` To make an error that no earlier fix can prevent, the checker renames a table in its own throwaway copy of the database for one request.

## 4 · On your service

Read-only first. Real logs hold real data: read only what you are allowed to, and do not copy secrets into tickets or chat.

1. In a test environment, trigger an error with an input of the wrong type and read the whole response, headers included.
2. Search the code for log calls that pass a request body, headers, a token or a password.
3. Search the logs you may read for `password`, `authorization` and `token`. If you find a live secret, tell its owner and rotate it.
4. Ask who can read the logs, where copies go and how long they are kept.

Questions to bring to the team: Is debug mode off everywhere but laptops? Can support find the trace from what a user reports? What would we have to rotate if our logs leaked today?

## 5 · Check yourself

1. What should a client receive when the server fails unexpectedly? **A fixed message and a reference number, with a 500 status.**
2. Where does the stack trace go? **To the log, next to the same reference.**
3. Why is logging a failed password attempt still dangerous? **A mistyped password is often close to the real one, or is the real one for another account.**
4. What is log injection? **Input containing line breaks or similar that creates false or confusing log entries.**
5. What does fail closed mean? **When a security check errors, the answer is no.**

## 6 · Record note

In section 8 of your [Security record](../../kit/security-record.md), write what a client sees on an unexpected error, what your logs must never contain, who can read them and how long they are kept, marked decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- OWASP Top 10:2025, A09 Security Logging and Alerting Failures and A10 Mishandling of Exceptional Conditions: https://owasp.org/Top10/2025/ (checked 2026-12-22).
- OWASP Cheat Sheet Series, Error Handling and Logging: https://cheatsheetseries.owasp.org/
- Python documentation, `logging`, `exc_info`: https://docs.python.org/3/library/logging.html
- MITRE CWE-209 and CWE-532: https://cwe.mitre.org/

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A shop door has a note. A good one says: closed, ask about order four four one seven. A bad one says: closed because the back window latch broke, and here's where the safe is. Both explain. Only one helps a burglar.

Programs write two kinds of notes. Error responses go to whoever sent the request. Logs stay with the team. A leak is when the team's note goes to a stranger, or a secret is written into the log. Many more people and tools can read a log than you might think.

Our lab does both. Send a letter where a number is expected, and it answers with the full stack trace: file paths, framework, lines of code. One broken request hands a stranger a map of the inside. And every login attempt is logged with the password. Logs get copied to services and backups and read by many people, so one line can undo careful password storage.

For errors, split the message. The client gets a fixed sentence and a random reference. The log gets the same reference and the whole trace. Support can find it in seconds, and the stranger learns nothing. You lose no detail, because the logging call writes the full trace for you. Keep debug mode off outside your own machine. Some debug pages show source code, and some can even run code.

For logs, decide what goes in. Who, what, when and the outcome. No passwords, tokens, cookies, keys or whole request bodies. Personal data needs a reason and a time limit. Write user text in a quoted form, so a line break in a name can't invent a second log line.

And when a security check itself fails with an error, the answer must be no. Code that carries on after a failed check has just let someone in.

In the exercise you send the bad request and read the leak, then search the log for your password. After the fix you get a short answer with a reference, and the log holds the trace and only your name.

One warning. Fixing the code doesn't clean old log files. A password that was logged has leaked, so change it. Then check what your own service sends to clients and what it writes down, and record who can read those logs.

</details>
