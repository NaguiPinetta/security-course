# Lesson 6.3 · Access control: object, function and field level

**Covers:** the three places an API decides what a signed-in caller may do: which object, which function and which fields; the three planted faults in the lab, one of each, their fixes and the tests that keep them fixed. **Does not cover:** designing roles and policies (the API Design course, [Lesson 7.1](https://naguipinetta.github.io/api-design-course/learn/modules/m07-authorization/7-1-authentication-is-not-authorization) and [Lesson 7.2](https://naguipinetta.github.io/api-design-course/learn/modules/m07-authorization/7-2-role-based-access-control)); the same fault in ordinary web pages ([Lesson 8.4](../m08-secure-coding-the-server-side/8-4-broken-access-control-in-code.md)); checking the values of fields ([Lesson 6.4](6-4-input-processing-and-output.md)).

## 1 · The idea

At a hotel, your keycard opens your room. It does not open the room next door, it does not open the manager's office, and it does not let you rewrite the price on your own bill. Those are three different rules.

**Authentication** answers "who are you?". **Authorisation** answers "may you do this?". Signing in settles only the first. An API has to ask the second on every request, at three levels.

**Object level: which one?** Here is the lab's route for one ticket:

```python
current_user()
row = db().execute("SELECT * FROM tickets WHERE id = ?", (ticket_id,)).fetchone()
```

It asks that you are signed in, then fetches whatever number you sent. Alice asks for ticket 3 and reads bob's. Random, hard-to-guess ids make guessing harder, but ids leak through links, logs and screenshots, so they are no substitute for the check. The fix is to look the object up **as this user**. The lab already has a helper that does it:

```python
return jsonify(dict(own_ticket(ticket_id, current_user())))
```

`own_ticket` searches by id **and** owner, and answers 404 when there is no match.

**Field level: which parts?** The update route does this:

```python
ticket = dict(own_ticket(ticket_id, current_user()))
ticket.update(request.get_json())
```

The object check is there. Then every field the client sends is copied over the record, `owner` included. This is **mass assignment**: the client picks which columns get written. Alice can hand her ticket to bob, or, on a users table, someone could send `"role": "admin"`. Name the fields a caller may write, and refuse the rest:

```python
changes = request.get_json()
if not isinstance(changes, dict) or set(changes) - {"title", "body", "status"}:
    abort(400, "send an object with title, body or status only")
ticket.update(changes)
```

A list of allowed names is safer than a list of forbidden ones: a column added next month is closed until someone opens it. Refusing is also louder than silently dropping the field, so a mistake or a probe shows up in the logs as a 400.

Reading has the same level. A response that includes fields this caller should not see is a field-level fault too, and [Lesson 6.4](6-4-input-processing-and-output.md) fixes one.

**Function level: which action?** The admin route lists all users:

```python
current_user()
rows = db().execute("SELECT name, role FROM users ORDER BY name").fetchall()
```

The word `admin` is in the address and nowhere in the check. Hiding the button in the page changes nothing, because anyone can send the request. Check the role on the server, taken from your own data and never from the request:

```python
if user_row(current_user())["role"] != "admin":
    abort(403)
```

**Where to put the checks.** A check written by hand in each route will sooner or later be forgotten in one. Put them in one place that routes must go through: a lookup helper that takes the user, a decorator or middleware for roles, an explicit input schema per route. Then make "no rule" mean "refused". A database can add a second layer (row-level security), but the application still needs its own.

## 2 · Why it matters

- **It tops the API list.** Broken object-level authorisation is number one in the OWASP API Security Top 10 (2023 edition), and field-level and function-level faults are numbers three and five.
- **A scanner struggles to see it.** A tool does not know that ticket 3 belongs to bob. Your tests do.
- **The requests look normal.** A valid session asking for a valid number raises no alarm by itself.

## 3 · Try it

Twenty minutes, against your own lab on `127.0.0.1`, under the [rules of engagement](../m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md).

1. Start the lab in the first terminal:

```bash
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py
```

2. In the second terminal, sign in as alice and read bob's ticket:

```bash
cd ~/security-practice/helpdesk-lab
curl -s -c jar.txt -d name=alice -d password=alice-practice-pw http://127.0.0.1:5050/login
curl -s -b jar.txt http://127.0.0.1:5050/api/tickets/3
```

3. Give your own ticket 1 away:

```bash
curl -s -b jar.txt -X PATCH -H "Content-Type: application/json" -d '{"owner":"bob"}' http://127.0.0.1:5050/api/tickets/1
```

4. Put it back before you go on, because later lessons expect alice to own ticket 1. Bob owns it now, so sign in as bob to return it, then as alice again:

```bash
curl -s -c jar.txt -d name=bob -d password=bob-practice-pw http://127.0.0.1:5050/login
curl -s -b jar.txt -X PATCH -H "Content-Type: application/json" -d '{"owner":"alice"}' http://127.0.0.1:5050/api/tickets/1
curl -s -c jar.txt -d name=alice -d password=alice-practice-pw http://127.0.0.1:5050/login
curl -s -b jar.txt http://127.0.0.1:5050/api/admin/users
```

5. Fix the three faults in `app.py`. Each is under a `PLANTED (Lesson 6.3)` comment:
   - in `api_ticket`, replace the lines from `current_user()` to the `return` with the one line that uses `own_ticket`;
   - in `api_update_ticket`, replace `ticket.update(request.get_json())` with the four lines that check the field names;
   - in `api_admin_users`, replace `current_user()` with the two lines that check the role.

6. Stop the lab, start it again, sign in as alice and try all three:

```bash
curl -s -c jar.txt -d name=alice -d password=alice-practice-pw http://127.0.0.1:5050/login
curl -s -b jar.txt http://127.0.0.1:5050/api/tickets/3
curl -s -b jar.txt -X PATCH -H "Content-Type: application/json" -d '{"owner":"bob"}' http://127.0.0.1:5050/api/tickets/1
curl -s -b jar.txt http://127.0.0.1:5050/api/admin/users
```

7. Check your work, then commit:

```bash
node ~/security-course/practice/check.mjs 6.3
git commit -am "Check ownership, writable fields and the admin role"
```

**What you should see:** (2) alice's sign-in, then bob's "Payroll export access". (3) Ticket 1 comes back with `"owner":"bob"`. (4) The ticket returns with `"owner":"alice"`, and the user list, asked for by alice, shows alice, bob and carol. (6) Three short HTML error pages: `404 Not Found`, `400 Bad Request` with `send an object with title, body or status only`, and `403 Forbidden`. (7) Six ✓ lines and `6 of 6 checks pass.`, including that alice can still read and rename her own ticket and that carol still gets the list. Then one file changed.

## 4 · On your service

Read-only first.

1. Make a table with one row per route: which object it reaches, who may call it, which fields it accepts and returns.
2. Search for lookups by id alone, and for updates that take the whole body (spreading it into a model, or binding it directly).
3. In a test copy, with two ordinary accounts and one admin, try each route as the wrong one. Write those requests as tests.
4. Before you tighten a route that others call, agree with your team first: a caller may depend on the loose behaviour.

Questions to bring to the team: If a developer adds a route and writes no rule, is it open or closed? Who last checked which accounts are admins?

## 5 · Check yourself

1. A route checks that the caller is signed in and then fetches by id. What is missing? **A check that this caller may reach that object.**
2. Do random ids fix it? **No. They slow guessing, but ids leak.**
3. Why list the writable fields instead of the forbidden ones? **A new field stays closed until someone allows it.**
4. The admin button is hidden from ordinary users. Is the function protected? **No. The server has to check the role on the request.**
5. Where should the role come from? **From the server's own data, never from the request.**

## 6 · Record note

In section 6 of your [Security record](../../kit/security-record.md), write which object, field and function checks your API has, where each is enforced, and which routes have a test with the wrong user. Mark each entry decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- OWASP API Security Top 10, 2023 edition, API1, API3 and API5: https://api-security.owasp.org/ (checked 2026-12-22).
- MITRE CWE-639, Authorization Bypass Through User-Controlled Key: https://cwe.mitre.org/data/definitions/639.html
- MITRE CWE-915, Improperly Controlled Modification of Dynamically-Determined Object Attributes: https://cwe.mitre.org/data/definitions/915.html

All text, code and examples in this lesson are original. roadmap.sh (API Security Best Practices) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

At a hotel, your keycard opens your room. It doesn't open the room next door, it doesn't open the manager's office, and it doesn't let you rewrite your own bill. Those are three different rules.

Signing in answers who you are. It does not answer what you may do. An API has to ask that second question on every request, at three levels.

Object level: which one. Our lab's ticket route checks that you are signed in, then fetches whatever number you sent. Alice asks for ticket three and reads bob's. Random ids make guessing harder, but ids leak, so they don't replace the check. The fix is to look the ticket up as this user: by number and owner together.

Field level: which parts. The update route checks that the ticket is yours, then copies every field you send over the record, the owner included. That is called mass assignment. Name the fields a caller may write, here title, body and status, and refuse anything else. A new column then stays closed until someone opens it.

Function level: which action. The admin user list only checks that you are signed in. The word admin is in the address and nowhere in the check. Hiding a button changes nothing, because anyone can send the request. Check the role on the server, from your own data, never from the request.

Put these checks in one place that routes must go through, and make no rule mean refused.

This matters because object-level faults are number one in the OWASP API Security Top Ten from two thousand twenty-three, a scanner doesn't know which ticket is whose, and the requests look normal.

Now try it on your own lab. As alice, read bob's ticket. Then change the owner of your ticket to bob, and watch it go. Sign in as bob to give it back, then ask for the admin list as alice. All three work. Make the three small edits, restart, and try again. You get not found, bad request and forbidden. The checker also confirms that alice can still use her own ticket and that carol, the admin, still gets the list.

On your service, make a table: each route, which object it reaches, who may call it, which fields go in and out. Then try each one as the wrong user on a test copy, and keep those requests as tests. Agree with your team before tightening a route others depend on. Write what you find in section six of your security record.

</details>
