# Lesson 5.5 · Privilege escalation and access reviews

**Covers:** vertical and horizontal privilege escalation; access creep; joiner, mover and leaver steps; access reviews that change something; break-glass accounts; a small review of the lab's accounts. **Does not cover:** fixing the lab's broken access checks ([Lesson 6.3](../m06-api-security/6-3-access-control-object-function-and-field-level.md) and [Lesson 8.4](../m08-secure-coding-the-server-side/8-4-broken-access-control-in-code.md)); access control models such as roles (the API Design course, [Lesson 7.2](https://naguipinetta.github.io/api-design-course/learn/modules/m07-authorization/7-2-role-based-access-control)); narrowing cloud permissions (the AWS course, [Lesson 2.8](https://naguipinetta.github.io/aws-course/learn/modules/m02-iam-access-control/2-8-least-privilege-in-practice)); `sudo` rules (the Linux course, [Lesson 9.4](https://naguipinetta.github.io/linux-course/learn/modules/m09-user-management/9-4-managing-permissions-with-sudo)).

## 1 · The idea

In a hotel, your key card opens your room. If it also opens the room next door, that's one problem. If it opens the manager's office, that's another. And the card of a guest who left last month should open nothing at all.

**Privilege escalation** is getting access you weren't meant to have. **Horizontal** escalation reaches another person's things at your own level: alice reads bob's ticket. **Vertical** escalation reaches a higher level: an ordinary user uses an administrator's function. It can come from a bug in the code, from a weak setting, or from permissions that were handed out and never taken back.

The lab has both. It already knows who alice is, and then fails to ask whether she may:

```python
@app.get("/api/tickets/<int:ticket_id>")
def api_ticket(ticket_id):
    current_user()
    # PLANTED (Lesson 6.3): any signed-in user can read any ticket by its number
    row = db().execute("SELECT * FROM tickets WHERE id = ?", (ticket_id,)).fetchone()
```

That is horizontal. A few lines further on, the list of all users checks only that you are signed in, not that you are an administrator. That is vertical. You fix both in Lesson 6.3. The fix is the same idea each time: check on the server, on every request, against the person and the object.

The quieter route needs no bug. **Access creep** is the slow pile-up of permissions: a project that ended, a week covering for a colleague, an admin right given "just to fix this". Each was reasonable on the day. Together they make an ordinary account worth stealing.

Three moments control it, often called **joiner, mover, leaver**:

- **Joiner:** access comes from the role, written down, not copied from a colleague who has years of creep.
- **Mover:** a new job means new access **and removal of the old**. This is the step teams skip.
- **Leaver:** disable accounts on the last day, end sessions, and rotate any shared secret the person knew. Include service accounts, API keys and personal access tokens.

An **access review** is a scheduled look at who has what. For each account: does this person still work here, does the job still need this role, and when was it last used? The person who knows the work decides, not the account's owner. The answer is keep, reduce or remove, written down with a date. A review that only says yes to everything has not happened. Start with the powerful accounts, where a mistake costs most.

A **break-glass account** is an emergency administrator account for the day the normal way in fails, for example when the identity provider is down. It breaks your usual rules on purpose, so give it its own: a long random password or a hardware key kept somewhere sealed that two people control; an alert on **every** use; a written reason afterwards; and a test now and then, so you know it works. It will look unused in a review. That is correct. Recent use is the thing to question.

## 2 · Why it matters

- **Broken access control is first on the list.** It is A01 in the OWASP Top 10:2025.
- **Creep sets the size of an incident.** A stolen account does as much harm as it was allowed to do.
- **Leavers' accounts are easy to miss.** Nobody is there to notice them being used.
- **Reviews are cheap evidence.** Customers and auditors ask who can reach their data, and a dated list answers.

## 3 · Try it

Twenty minutes on your own lab, under the [rules of engagement](../m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md). You see both kinds of escalation, then review the accounts.

1. In the first terminal, start the lab:

```bash
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py
```

2. In the second terminal, sign in as alice, an ordinary user:

```bash
cd ~/security-practice/helpdesk-lab
curl -s -c jar.txt -d name=alice -d password=alice-practice-pw http://127.0.0.1:5050/login
```

3. Horizontal: ask for ticket 3, which is bob's.

```bash
curl -s -b jar.txt http://127.0.0.1:5050/api/tickets/3
```

4. Vertical: ask for the administrators' user list.

```bash
curl -s -b jar.txt http://127.0.0.1:5050/api/admin/users
```

5. Stop the lab. Now review its accounts. Suppose you asked the team and learned that bob has left and carol no longer does admin work. Save this as `review.py` in `~/security-practice/`:

```python
import sqlite3

# Sample list from the people who know who works here: name -> role the job needs.
staff = {"alice": "user", "carol": "user"}

db = sqlite3.connect("file:helpdesk-lab/helpdesk.db?mode=ro", uri=True)
for name, role in db.execute("SELECT name, role FROM users ORDER BY name"):
    if name not in staff:
        verdict = "REMOVE: no current person"
    elif role != staff[name]:
        verdict = f"REDUCE: has {role}, job needs {staff[name]}"
    else:
        verdict = "keep"
    print(f"{name:6} {role:6} {verdict}")
```

6. Run it from the practice folder. It opens the database read-only and changes nothing:

```bash
cd ~/security-practice
python3 review.py
```

7. Do the exercise on this page.

**What you should see:** (2) `{"ok":true,"user":"alice"}`. (3) bob's ticket, with `"owner":"bob"` and the title `Payroll export access`. (4) `{"users":[...]}` with three names, carol marked `admin`. (6) `alice  user   keep`, `bob    user   REMOVE: no current person`, `carol  admin  REDUCE: has admin, job needs user`. (7) The exercise passes when unused emergency accounts are left alone and recently used ones are flagged. Steps 3 and 4 are bugs you fix later; if you have already done Lesson 6.3, you get refusals instead, which is the point.

## 4 · On your service

Read-only. Removing access is a change to a shared system: agree it first, and prefer disabling to deleting, so you can undo it.

1. Export the accounts and roles of one system that matters: the application's admins, the cloud account or the source repository. The Git and GitHub course shows [repository roles and reviewing access](https://naguipinetta.github.io/git-github-course/learn/modules/m08-teams-organizations-and-projects/8-1-collaborators-and-members). Keep the export somewhere private: it is personal data.
2. Ask a lead to mark each line keep, reduce or remove.
3. Include accounts that are not people: service accounts, deploy keys, API keys. Give each a named owner.
4. Ask whether there is a break-glass account, and who is told when it is used.
5. Use the [identity and session baseline](../../kit/identity-baseline.md) to set the review dates.

Questions to bring to the team: When did we last remove someone's access because their job changed? Who reviews the reviewer's own access? Could we get in if the identity provider were down?

## 5 · Check yourself

1. What is the difference between horizontal and vertical escalation? **Horizontal reaches another user's things at the same level; vertical reaches a higher level of power.**
2. What is access creep? **Permissions piling up over time because they are added and rarely removed.**
3. Which part of joiner, mover, leaver do teams most often skip? **Removing the old access when someone moves.**
4. What should happen when a break-glass account is used? **An alert to other people at once, and a written reason afterwards.**
5. What makes an access review real? **Someone who knows the work decides keep, reduce or remove for each account, and the changes are made and dated.**

## 6 · Record note

In section 5 of your [Security record](../../kit/security-record.md), write who has administrator access, the date of the last access review and the next one, how leavers are handled and where the break-glass account is described. Never write its secret. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- OWASP Top 10:2025, A01 Broken Access Control: https://owasp.org/Top10/2025/ (checked 2026-12-17).
- MITRE ATT&CK, Privilege Escalation tactic: https://attack.mitre.org/tactics/TA0004/
- CIS Controls, account management and access control management: https://www.cisecurity.org/controls

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A hotel key card should open your room. If it opens the room next door, that's one problem. If it opens the manager's office, that's another. And a guest who left last month should get nowhere.

Reaching someone else's things at your own level is called horizontal privilege escalation. Reaching a higher level, like an admin function, is vertical. In the lab you see both. Alice asks for ticket three, which is bob's, and gets it. Then she asks for the user list meant for administrators, and gets that too. The server knew who she was and never asked whether she was allowed. You fix both in the access control lessons. The fix is the same idea: check on the server, on every request, against the person and the object.

The quieter route needs no bug. It's access creep: rights added for a project, a holiday cover, a quick fix, and never removed. Each one was reasonable on the day. Together they make an ordinary account worth stealing. Three moments control it. Joiners get access from the role, not copied from a colleague. Movers get the new access and lose the old, which is the step teams skip. Leavers are disabled on the last day, with their sessions, keys and tokens.

Then review. For each account: is the person still here, does the job need this, when was it used? Keep, reduce or remove, with a date. The person who knows the work decides. A review that only says yes to everything hasn't happened. Start with the powerful accounts. In the lab, a short script reads the accounts and says remove bob, and reduce carol, because of what the team told you. It opens the database read only and changes nothing.

Finally, the break-glass account: an emergency way in when the normal one fails. For example, when the identity provider is down. Seal its secret where two people control it, alert on every use, and test it now and then. Looking unused is correct for that one.

On your service, export one list of who has access, let a lead mark every line, and agree any removal before you make it. Prefer disabling to deleting, so you can undo it. Include accounts that aren't people, like service accounts and keys, and give each one an owner.

</details>
