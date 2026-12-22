# Lesson 8.4 · Broken access control in code

**Covers:** how one forgotten route undoes the owner check; why a role must never come from the request; one helper for each kind of decision; default deny and a test that lists routes with no guard. **Does not cover:** object, function and field level checks in APIs ([Lesson 6.3](../m06-api-security/6-3-access-control-object-function-and-field-level.md)); roles and attributes as models (the API Design course, [Lesson 7.2](https://naguipinetta.github.io/api-design-course/learn/modules/m07-authorization/7-2-role-based-access-control)); reviewing who holds which rights ([Lesson 5.5](../m05-identity-and-access/5-5-privilege-escalation-and-access-reviews.md)).

## 1 · The idea

A building has a guard at the front door who checks badges. Inside, the finance office has its own lock. Then someone adds a side door to the finance office for deliveries and forgets the lock. The front desk still works. The office is open.

In code, **authentication** says who you are, and **authorisation** says what you may do ([Lesson 1.4](../m01-security-concepts/1-4-authentication-authorisation-and-least-privilege.md)). Most web applications get the first one right in one place. The second has to be asked again on every route, for every object. **Broken access control** is the route where nobody asked, or asked the wrong source.

`helpdesk-lab` shows both. The normal ticket page loads a ticket through a helper that requires the owner:

```python
ticket = own_ticket(ticket_id, user)
```

The print view was added later:

```python
ticket = db().execute("SELECT * FROM tickets WHERE id = ?", (ticket_id,)).fetchone()
```

It checks that you are signed in, then shows **any** ticket. Alice gets a "404 Not Found" for bob's ticket on the normal page and reads it on the print page. Nobody decided that printing should be public. Someone wrote a second path to the same data and did not copy the check.

The admin report has the other mistake:

```python
role = request.args.get("role", "user")
if role != "admin":
    abort(403)
```

This looks like a check. It asks the person at the door whether they are staff. Anything in a request can be chosen by the client: the address, the form, the headers, a plain cookie, a hidden field. A role must come from something the server controls, here the `users` table, looked up for the user in the session.

**Make forgetting hard.** Fixing two lines closes two holes. It does not stop the third one next month. Three habits help.

**One helper per decision.** All loading of a ticket for a user goes through `own_ticket`. All admin pages call one function:

```python
def require_role(role):
    row = user_row(current_user())
    if row is None or row["role"] != role:
        abort(403)
```

A reviewer now has a simple rule: a query on `tickets` outside the helpers needs an explanation.

**Default deny.** When a rule does not clearly allow something, refuse it. Note the shape of the helper: it names what passes and aborts otherwise, including when the user row is missing. Code that lists what is forbidden lets every new case through. Many frameworks let you require a signed-in user on all routes and mark the few public ones by hand. Then a forgotten mark gives an error that someone reports, not a hole that nobody sees.

**A test that looks for silence.** Your code can list its routes. A test can require that each one is either on a short public list or has a declared guard, so a new route fails the build until somebody decides. You write that function in the exercise. It finds missing decisions, not wrong ones, so keep tests that sign in as one user and ask for another user's objects.

**404 or 403?** The lab answers 404 for another user's ticket, so a stranger cannot learn which numbers exist. That is a reasonable choice for objects with guessable IDs. Use 403 when the person may know the thing exists. Random IDs make guessing harder, and they are not a check.

## 2 · Why it matters

- **It is first on the list.** Broken Access Control is A01 in the OWASP Top 10:2025.
- **It needs no special skill.** Changing a number or adding a parameter in the address bar is enough.
- **Tools struggle to see it.** A scanner does not know that ticket 3 belongs to bob. Your tests can.
- **It grows with the code.** Every export, print view, search, webhook and admin page is another path to the same data.

## 3 · Try it

Twenty minutes, on your own lab, under your [rules of engagement](../m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md). Use two terminals.

1. Start the lab in the first terminal:

```bash
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py
```

2. In the second, sign in as alice. Ticket 3 belongs to bob:

```bash
cd ~/security-practice/helpdesk-lab
curl -s -c jar.txt -b jar.txt -d name=alice -d password=alice-practice-pw http://127.0.0.1:5050/login
curl -s -b jar.txt -o /dev/null -w '%{http_code}\n' http://127.0.0.1:5050/tickets/3
curl -s -b jar.txt http://127.0.0.1:5050/tickets/3/print | grep -E '<h1>|<p>Sample'
```

3. Ask for the admin report, first as you are, then by claiming a role:

```bash
curl -s -b jar.txt -o /dev/null -w '%{http_code}\n' http://127.0.0.1:5050/admin/report
curl -s -b jar.txt "http://127.0.0.1:5050/admin/report?role=admin"
```

4. Fix the print view in `app.py`. In `print_ticket`, replace the query and the `if ticket is None` lines with:

```python
        ticket = own_ticket(ticket_id, user)
```

5. Add the helper just above `def own_ticket(ticket_id, user):`, at the same indentation:

```python
    def require_role(role):
        row = user_row(current_user())
        if row is None or row["role"] != role:
            abort(403)
```

Then, in `admin_report`, replace the `current_user()` line, the comment and the three role lines with:

```python
        require_role("admin")
```

6. Restart the lab. Repeat steps 2 and 3, then sign in as carol, the admin:

```bash
curl -s -c carol.txt -b carol.txt -d name=carol -d password=carol-practice-pw http://127.0.0.1:5050/login
curl -s -b carol.txt http://127.0.0.1:5050/admin/report
```

7. Check, then commit:

```bash
node ~/security-course/practice/check.mjs 8.4
git commit -am "Owner check on print view, role from the database"
```

**What you should see:** (2) `{"ok":true,"user":"alice"}`, then `404`, then bob's ticket: `<h1>#3 Payroll export access</h1>` and a line with `payroll-export-0001`. (3) `403`, then `{"report":[{"owner":"alice","tickets":2},{"owner":"bob","tickets":2}]}`. (6) The print view of ticket 3 now shows only `<h1>Not Found</h1>`, the status before it is still `404`, and both report requests from alice are refused: the first prints `403`, the second a "403 Forbidden" page. Carol signs in and gets the report without any parameter. (7) Four ✓ lines and `4 of 4 checks pass.`, then one file changed.

## 4 · On your service

Read-only first.

1. List your routes. Most frameworks have a command or an object that prints them.
2. Next to each one, write the guard: public, signed in, owner, or role. An empty cell is a finding.
3. Find the queries on your most sensitive table that do not filter by user or tenant. A **tenant** is one customer in a shared system.
4. Search for roles, user IDs and tenant IDs read from the request. Ask for each: does the server check it against the session?
5. Testing with two accounts belongs on a test system you are allowed to use, never on other people's real data.

Questions to bring to the team: Do we deny by default, or does each route have to remember? Which test signs in as one customer and asks for another's data? Who reviews new admin routes?

## 5 · Check yourself

1. Why was the print view open when the ticket page was not? **It was a second path to the same data, with its own query and no owner check.**
2. Why can't the role come from the request? **The client writes the request, so it can claim any role.**
3. What does default deny change when someone adds a route and forgets the guard? **The route is refused and someone notices, instead of being open and unnoticed.**
4. What does a test that lists unguarded routes not prove? **That the guards are the right ones; you still need tests with two users.**

## 6 · Record note

In section 8 of your [Security record](../../kit/security-record.md), write how your service makes the access decision (which helpers, default deny or not), which test proves one user cannot read another's data, and any route with no clear guard, marked open with a name.

<details>

<summary>Sources and further reading</summary>

- OWASP Top 10:2025, A01 Broken Access Control: https://owasp.org/Top10/2025/ (checked 2026-12-22).
- OWASP Cheat Sheet Series, Authorization: https://cheatsheetseries.owasp.org/
- MITRE CWE-862, Missing Authorization, and CWE-639, Authorization Bypass Through User-Controlled Key: https://cwe.mitre.org/

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A guard checks badges at the front door, and the finance office has its own lock. Then someone adds a side door for deliveries and forgets the lock. The front desk still works. The office is open.

In code, signing in says who you are. Authorisation says what you may do, and it has to be asked again on every route, for every object. Broken access control is the route where nobody asked, or asked the wrong source.

Our lab has both kinds. The ticket page loads your ticket through a helper that requires you to own it. The print view, added later, has its own query and no owner check. So alice gets not found for bob's ticket on the normal page, and reads it on the print page. Nobody decided that printing should be public. Someone wrote a second path to the same data and didn't copy the check.

The admin report reads your role from the address. Add role equals admin, and you're an admin. That's asking the person at the door whether they're staff. A role must come from something the server controls, like the users table. The address, the form, the headers and a plain cookie can all be written by the client.

Fixing two lines closes two holes. To stop the third, make forgetting hard. Put each decision in one helper. Deny by default, so when a rule doesn't clearly allow something, it's refused. Then a forgotten rule shows up as an error that someone reports, not a hole that nobody sees. And write a test that lists your routes and fails when one has no guard and isn't on the public list. It finds missing decisions, not wrong ones, so also sign in as one user and ask for another's things.

Answer not found when a stranger shouldn't even learn that an object exists.

In the lab you change the print view to use the owner helper, add a role helper for the admin report, and check as alice that both doors are shut. Then carol, the real admin, still gets the report.

Now go through your own routes, one by one. Next to each, write public, signed in, owner, or role. Any empty cell is your next piece of work. Note it in your security record with a name.

</details>
