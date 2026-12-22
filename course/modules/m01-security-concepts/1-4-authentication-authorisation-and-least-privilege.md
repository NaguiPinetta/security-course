# Lesson 1.4 · Authentication, authorisation and least privilege

**Covers:** the difference between proving who you are and being allowed to do something; what the HTTP codes 401, 403 and 404 say about each; least privilege and default deny; permissions for programs as well as people; why rights pile up. **Does not cover:** ways to sign in ([Module 5](../m05-identity-and-access/README.md)); roles, attributes and other access models (the API Design course, [Lesson 7.1](https://naguipinetta.github.io/api-design-course/learn/modules/m07-authorization/7-1-authentication-is-not-authorization) and the lessons after it); permissions in a cloud account (the AWS course, [Lesson 2.8](https://naguipinetta.github.io/aws-course/learn/modules/m02-iam-access-control/2-8-least-privilege-in-practice)); fixing broken access checks ([Lesson 6.3](../m06-api-security/6-3-access-control-object-function-and-field-level.md)).

## 1 · The idea

At a hotel you do two different things. At the desk you show your passport, and the clerk is satisfied that you are you. Then you get a key card, and it opens your room, the gym and the front door. It doesn't open the other rooms, however genuine your passport is.

- **Authentication** is the passport: *who are you?*
- **Authorisation** is the key card: *what may you do?*

They sound alike, and they are often written close together in code. That is why they get mixed up. The typical bug isn't a missing sign-in. It's a page that checks that you are signed in, and then forgets to ask whether **this** page is yours.

**Two questions, different answers.** HTTP has a code for each failure:

| Code | Name in the standard | What it really says |
|---|---|---|
| 401 | Unauthorized | "I don't know who you are. Sign in." Authentication failed or is missing |
| 403 | Forbidden | "I know who you are, and you may not do this." Authorisation failed |
| 404 | Not Found | Sometimes honest, and sometimes a polite 403 that doesn't reveal that the thing exists |

The name of 401 is a historical accident: it says "unauthorized" and means "unauthenticated". Remember the meaning, not the word.

**Who decides, and when?** Authentication happens once per session or per token. Authorisation happens **on every request**, because the answer depends on the thing you ask for. You may read ticket 1, and not ticket 3. A check at sign-in can't know that.

**Least privilege** says: give each person and each program only the rights it needs, for only as long as it needs them. The point isn't distrust. It is damage control. When an account is stolen, the thief gets exactly what that account could do. A small key ring makes a small burglary.

**Programs have privileges too.** They are easy to forget:

- The app's database user. Does a web app need the right to drop tables?
- The build pipeline's token. Does a test job need to write to the repository?
- The nightly export job. It needs to read three tables. Can it read all of them?

**Default deny** is the habit that makes least privilege work. Start with "no", and add each "yes" on purpose. The opposite, "yes unless somebody forbids it", fails silently whenever something new appears. A new admin route with default deny is closed until somebody opens it. With default allow, it is open until somebody notices.

**Rights pile up.** People change teams and keep their old access. A temporary permission stays because nobody remembers it. This is called **privilege creep**, and only a regular look at the list stops it. Lesson 5.5 shows how to do that review.

## 2 · Why it matters

- **Broken Access Control is number one** in the OWASP Top 10:2025. Most of it is the second question, not the first.
- **Scanners rarely find it.** A tool doesn't know which ticket belongs to whom. People who know the service do.
- **It decides the size of an incident.** The same stolen password is a small problem or a very large one, depending on what the account could reach.

## 3 · Try it

Twenty minutes. You see the two questions answered separately. Start the lab first.

1. No passport. Ask for tickets without signing in:

```bash
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:5050/api/tickets
```

2. Sign in as alice, and ask for the same thing:

```bash
cd ~/security-practice/helpdesk-lab
curl -s -c jar.txt -d name=alice -d password=alice-practice-pw http://127.0.0.1:5050/login
curl -s -b jar.txt -o /dev/null -w '%{http_code}\n' http://127.0.0.1:5050/api/tickets
```

3. A genuine passport, but the wrong room. Alice is a normal user, and she asks for the administrators' report:

```bash
curl -s -b jar.txt -o /dev/null -w '%{http_code}\n' http://127.0.0.1:5050/admin/report
```

4. The polite refusal. Alice asks for bob's ticket page:

```bash
curl -s -b jar.txt -o /dev/null -w '%{http_code}\n' http://127.0.0.1:5050/tickets/3
```

5. Find the two questions in the code. Read these two helpers:

```bash
grep -nA6 -E "def (current_user|own_ticket)" app.py
```

6. Do the code card. You write a small `decide` function with default deny.

**What you should see:** (1) `401`. (2) A line that says alice is signed in, then `200`. (3) `403`: the app knows exactly who she is, and says no. (4) `404`. The ticket exists, but the app doesn't confirm it. (5) `current_user` answers the first question: it reads the session, and stops with 401 if it is empty. `own_ticket` answers the second: it looks the ticket up by number **and** owner. A route that calls only the first helper has done half the job. You may remember one from Lesson 0.1. (6) All tests pass when unknown actions and unknown roles are refused without a special case for them.

## 4 · On your service

Read only.

1. Find the place in the code where a request gets its user. Then find the place where a permission is checked. Are they one function, two, or scattered over the routes?
2. Pick three routes, and say for each: who may call it, and which line enforces that? If you can't point to a line, write it down as open.
3. List the programs that hold credentials for your service: the app's database user, the pipeline, scheduled jobs. For each one, write what it needs, and next to it what it has.
4. Look at the newest route or job. Was its access decided, or did it inherit whatever was the default?

If you find a program with far more rights than it needs, don't remove them today. Agree the change with your team, and try it in a test environment first. Something may depend on them.

Questions to bring to the team: If this token leaked, what is the worst thing it could do? Is a new route in our service open or closed until someone decides? Who still has access and no longer needs it?

## 5 · Check yourself

1. Which question does each of the two words answer? **Authentication asks who you are; authorisation asks what you may do.**
2. What does a 401 mean, whatever its name says? **The service doesn't know who you are, so authentication is missing or failed.**
3. Why must authorisation run on every request? **The answer depends on the thing you ask for, which the service can't know at sign-in.**
4. What is default deny? **Everything is refused unless someone allowed it on purpose.**
5. Why give a program few rights if you trust its code? **Because the code can have a bug or its key can leak, and the damage is limited to what it could do.**

## 6 · Record note

In section 1 of your [Security record](../../kit/security-record.md), write one line per program that holds credentials: what it needs, what it has, and whether the gap is decided, a guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- RFC 9110, HTTP Semantics, sections 15.5.2 (401), 15.5.4 (403) and 15.5.5 (404): https://www.rfc-editor.org/rfc/rfc9110
- OWASP Top 10:2025, A01 Broken Access Control: https://owasp.org/Top10/2025/ (checked 2026-12-17).

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

At a hotel you do two different things. At the desk you show your passport, and the clerk is satisfied that you are you. Then you get a key card. It opens your room and the gym. It doesn't open the other rooms, however genuine your passport is.

Authentication is the passport: who are you? Authorisation is the key card: what may you do?

They sound alike, so they get mixed up. The typical bug isn't a missing sign-in. It's a page that checks that you're signed in, and then forgets to ask whether this page is yours.

HTTP has a code for each failure. Four oh one says: I don't know who you are, sign in. Four oh three says: I know who you are, and you may not do this. And four oh four is sometimes a polite refusal that doesn't reveal that the thing exists.

Authentication happens once per session. Authorisation happens on every request, because the answer depends on what you ask for. You may read ticket one, and not ticket three. A check at sign-in can't know that.

Next, least privilege. Give each person and each program only the rights it needs, for only as long as it needs them. It isn't about distrust. It's damage control. When an account is stolen, the thief gets exactly what that account could do. A small key ring makes a small burglary.

Programs have privileges too. Does your web app need the right to drop tables? Does a test job need to write to the repository?

The habit that makes this work is default deny. Start with no, and add each yes on purpose. Then a new admin route is closed until somebody opens it. With the opposite habit, it's open until somebody notices.

And rights pile up. People change teams and keep their old access. That's called privilege creep, and only a regular look at the list stops it.

In the lab, you'll see all of this in status codes. Without signing in, four oh one. As alice, her own tickets: two hundred. The administrators' report: four oh three. Bob's ticket: four oh four. Then you'll look at the code and find two small helpers. One asks who you are. The other asks whether the ticket is yours. A route that calls only the first one has done half the job.

Broken access control is number one in the OWASP Top 10 for 2025, and scanners rarely find it, because a tool doesn't know which ticket belongs to whom. You do. So pick three routes of your service, and point to the line that enforces who may call each one.

</details>
