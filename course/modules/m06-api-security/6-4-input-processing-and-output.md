# Lesson 6.4 · Input, processing and output

**Covers:** the path of one request: the content type you accept, the values you check, the work you do with them and the fields you send back; the lab's user endpoint that returns the password hash, and the unchecked values of its update route; fixes and tests for both. **Does not cover:** API contracts and the shape of validation errors (the API Design course, [Lesson 5.3](https://naguipinetta.github.io/api-design-course/learn/modules/m05-errors/5-3-validation-errors)); text that turns into code, such as SQL or HTML ([Module 7](../m07-secure-coding-injection-and-the-browser/README.md)); stack traces in error responses ([Lesson 8.5](../m08-secure-coding-the-server-side/8-5-errors-logs-and-information-leaks.md)).

## 1 · The idea

A clinic's front desk takes a form, checks that it is the right form and filled in sensibly, passes it on, and hands back a slip. The slip shows your appointment. It does not show the whole patient file.

An API request has the same three stages.

**Input: what you let in.** First the **content type**, the header that says what format the body is in. The lab's update route calls `request.get_json()`, which in Flask refuses a body that is not declared as JSON with **415 Unsupported Media Type**, and broken JSON with 400. Accept the one type you handle, and refuse the others.

Then the values. **Validation** means checking each one against what you expect before using it: its type, its length, its range, its allowed values. Lesson 6.3 limited which fields may be written. It did not say what may go in them:

```python
db().execute("UPDATE tickets SET owner = ?, title = ?, body = ?, status = ? WHERE id = ?",
             (ticket["owner"], ticket["title"], ticket["body"], ticket["status"], ticket_id))
```

A status of `banana` is stored, and every screen and report that expects `open` or `closed` now has a third case nobody wrote. A title that is a JSON object crashes the database call, and the client gets a 500. The fix is a few lines before the update:

```python
if ticket["status"] not in ("open", "closed"):
    abort(400, "status must be open or closed")
for field, longest in (("title", 200), ("body", 5000)):
    if not isinstance(ticket[field], str) or not 0 < len(ticket[field]) <= longest:
        abort(400, f"{field} must be text, 1 to {longest} characters")
```

Reject bad input; do not try to repair it. Check on the server, whatever the browser checked, and for larger APIs describe the shapes once in a schema that a library enforces.

**Processing: what you do with it.** Validation is not the only defence. A title can pass every length check and still contain a quote or a tag, so queries take parameters and pages escape output (Module 7). Give the service only the database rights it needs, and set timeouts on calls to other services. Where one request changes several things, use a transaction, so a failure does not leave half of it done. For money and permissions, compute on the server; never accept a price or a role because the client sent it.

**Output: what you let out.** This is the lab's "who am I" endpoint:

```python
return jsonify(dict(user_row(current_user())))
```

It sends the whole database row. The row holds `pw_hash`, the stored form of the password. A hash is not the password, but anyone who gets it can guess against it offline, as fast as their hardware allows. It reaches browser caches, debugging proxies and client logs. And the next column someone adds, a reset code or an internal note, is published the same day. Name what goes out:

```python
row = user_row(current_user())
return jsonify(name=row["name"], role=row["role"])
```

The same habit applies to errors and lists: send what the caller needs for their task, and nothing picked up on the way. The cost is small and real: a new field takes one more line before clients see it. That line is where someone decides whether they should.

## 2 · Why it matters

- **A whole row is a standing leak.** It gets worse with every schema change, without anyone touching the endpoint.
- **Unchecked values spread.** Bad data is stored once and then breaks exports, pages and jobs far from where it entered.
- **Errors give clues.** A crash on a wrong type can return internal details, as the lab does until Lesson 8.5.

## 3 · Try it

Twenty minutes, against your own lab on `127.0.0.1`, under the [rules of engagement](../m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md).

1. Start the lab in the first terminal:

```bash
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py
```

2. In the second terminal, sign in as alice and ask for your record:

```bash
cd ~/security-practice/helpdesk-lab
curl -s -c jar.txt -d name=alice -d password=alice-practice-pw http://127.0.0.1:5050/login
curl -s -b jar.txt http://127.0.0.1:5050/api/me
```

3. Store a status that should not exist, then put it back:

```bash
curl -s -b jar.txt -X PATCH -H "Content-Type: application/json" -d '{"status":"banana"}' http://127.0.0.1:5050/api/tickets/1
curl -s -b jar.txt -X PATCH -H "Content-Type: application/json" -d '{"status":"open"}' http://127.0.0.1:5050/api/tickets/1
```

4. Send a title that is not text, then a body that is not JSON:

```bash
curl -s -b jar.txt -X PATCH -H "Content-Type: application/json" -d '{"title":{"a":1}}' http://127.0.0.1:5050/api/tickets/1
curl -s -o /dev/null -w "%{http_code}\n" -b jar.txt -X PATCH -H "Content-Type: text/plain" -d 'closed' http://127.0.0.1:5050/api/tickets/1
```

5. Fix `app.py`. In `api_me`, under `PLANTED (Lesson 6.4)`, replace the `return` with the two lines that name `name` and `role`. In `api_update_ticket`, paste the five validation lines just above the `UPDATE`.

6. Stop the lab, start it again, sign in again (step 2), and repeat the `banana` request of step 3 and both requests of step 4.

7. Check your work, then commit:

```bash
node ~/security-course/practice/check.mjs 6.4
git commit -am "Send only named fields and validate ticket changes"
```

**What you should see:** (2) The record includes `"pw_hash":"scrypt:...`. (3) The ticket comes back with `"status":"banana"`, then with `"status":"open"`. (4) A long JSON reply that starts `{"error":"Error binding parameter 2: type 'dict' is not supported","trace":...`, then `415`. The content type was already refused; the value was not checked. (6) Your record is `{"name":"alice","role":"user"}`. The bad status and the bad title each get a `400 Bad Request` page that says why, and the last request still prints `415`. (7) Five ✓ lines and `5 of 5 checks pass.` Then one file changed.

## 4 · On your service

Read-only first.

1. For your five most used endpoints, read a real response from a test account field by field. Note each field that the client does not use.
2. Search the code for places that serialise a whole model or row.
3. For each route that takes a body, find where types, lengths and allowed values are checked. Note any limit on body size.
4. On a test copy, send a wrong type and an oversized string, and expect a 400 or 413, not a 500. Before removing a response field that clients may read, agree with your team first.

Questions to bring to the team: Do we define output fields per endpoint, or inherit them from the table? Would a new column appear in a response without a review?

## 5 · Check yourself

1. Why is returning a whole row risky even if today's columns are harmless? **Every column added later is published automatically.**
2. A request says `text/plain` where you expect JSON. What do you answer? **415 Unsupported Media Type.**
3. Does input validation replace query parameters and output escaping? **No. Valid text can still contain characters that matter to SQL or HTML.**
4. Why reject bad input instead of repairing it? **A repair is a guess about what was meant, and it can turn harmless input into something else.**
5. Is it safe to send a password hash to its owner? **No. It can be guessed against offline, and it gets copied to places you do not control.**

## 6 · Record note

In section 6 of your [Security record](../../kit/security-record.md), write which endpoints name their response fields, where input is validated, the content types accepted and any body size limit. Mark each entry decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- OWASP API Security Top 10, 2023 edition, API3 Broken Object Property Level Authorization: https://api-security.owasp.org/ (checked 2026-12-22).
- RFC 9110, HTTP Semantics, status 415: https://www.rfc-editor.org/rfc/rfc9110
- Flask documentation, `Request.get_json`: https://flask.palletsprojects.com/en/stable/api/

All text, code and examples in this lesson are original. roadmap.sh (API Security Best Practices) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A clinic's front desk takes your form, checks it is the right one and filled in sensibly, passes it on, and hands you a slip. The slip shows your appointment. It doesn't show your whole patient file.

A request to an API has the same three stages: what you let in, what you do with it, and what you let out.

Letting in starts with the content type, the header that says what format the body is in. Accept the type you handle and refuse the rest. Then check each value: its type, its length, its allowed values. Our lab limits which fields you may change, but not what goes in them. So a status of banana is stored, and a title that is an object crashes the request. A few lines before the update fix both. Reject bad input, don't repair it, and check it on the server.

Processing comes next. Valid text can still hold a quote or a tag, so queries take parameters and pages escape output. Use the fewest database rights you can, set timeouts, and never take a price or a role from the client.

Letting out is where the lab leaks. The who am I endpoint sends the whole database row, password hash included. Someone with that hash can guess passwords offline. And the next column anyone adds is published the same day. The fix is to name the fields: here, name and role. A new field then takes one more line, and that line is where someone decides.

Now try it on your own lab. Sign in as alice and ask for your record. There is the hash. Set a ticket's status to banana, watch it stick, and put it back. Send an object as the title and you get a crash with a trace. Send plain text and you get four fifteen, so that part was already right.

Apply both edits, restart and repeat. Your record now has two fields. The bad values get a four hundred that says why. The checker confirms five things, including that a valid change still works.

On your service, read real responses field by field and list what the client never uses. Look for code that serialises a whole model. Find where values are checked, and whether the body has a size limit. Test a wrong type and expect a four hundred. Agree with your team before removing a field someone may read. Then note it all in section six of your security record.

</details>
