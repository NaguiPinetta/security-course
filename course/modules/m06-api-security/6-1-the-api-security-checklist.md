# Lesson 6.1 · The API security checklist

**Covers:** turning "is this API secure?" into questions you can test; the seven groups of the course checklist (authentication, access, input, processing, output, CI/CD, monitoring); what counts as evidence; a first run against helpdesk-lab. **Does not cover:** how to design an API so that it is safe (the API Design course, [Lesson 10.1](https://naguipinetta.github.io/api-design-course/learn/modules/m10-security-and-performance/10-1-api-security-best-practices) and [Lesson 10.2](https://naguipinetta.github.io/api-design-course/learn/modules/m10-security-and-performance/10-2-common-vulnerabilities)); the fixes, which are [Lessons 6.2](6-2-authentication-and-jwt-validation.md) to [6.6](6-6-abuse-rate-limits-resource-limits-and-monitoring.md).

## 1 · The idea

Before a small plane takes off, the pilot reads a list aloud. The pilot knows how to fly. The list is there because knowing something and having checked it today are different things.

An **API** is the set of requests a program offers to other programs. helpdesk-lab has a small one under `/api/`: it issues tokens, shows your tickets, updates them and lists users. Its pages work, which tells you nothing about what it refuses. Security is mostly the refusals: the request with no sign-in, the ticket number that belongs to someone else, the field you were never meant to set.

The course checklist is a list of such refusals, each written as something you can do. It has seven groups:

- **Authentication**: who is calling, and how sure are we?
- **Access**: may this caller do this, to this object, with these fields?
- **Input**: what do we accept, and what do we turn away?
- **Processing**: how much work can one caller cause?
- **Output**: what leaves the service, in bodies, errors and headers?
- **CI/CD** (the automatic build and release steps): will a later change undo any of this without anyone seeing?
- **Monitoring**: would we notice someone trying?

Each line has a **check**, a **how to test it**, a result and **evidence**. The result is **pass**, **fail** or **not checked**. Evidence is something another person can repeat or look at: the command you ran and its answer, a test name, a log line. A pass without evidence counts as not checked. "We use a framework that handles that" is a guess until a request proves it.

Here is one line from the access group:

```text
B1  A caller cannot read or change another user's object by changing its id
    Test: as user A, request an object of user B; expect 403 or 404
```

**403** means "I know who you are and the answer is no". **404** means "there is nothing here for you", which also avoids confirming that the object exists.

If you took the API Design course, you have its Module 10 lessons and its [API security review](https://naguipinetta.github.io/api-design-course/learn/modules/m10-security-and-performance/README) tool. That review asks what you designed for each of ten common API risks. This checklist does not repeat it. It asks you to send the request and record what came back. A design can say "owners only" while one route forgot.

The checklist is short on purpose. It does not replace a threat model ([Module 4](../m04-threat-modelling/README.md)), which finds the threats that are particular to your system, or a test by a specialist. Passing every line means the common holes you looked for were closed on the day you looked.

The kit page is the [API security checklist](../../kit/api-security-checklist.md). The ready file sits in the course repository at `course/kit/files/docs/security/api-checklist.md`.

## 2 · Why it matters

- **The common API faults are missing checks.** The OWASP API Security Top 10 (2023 edition) puts broken object-level authorisation first: a caller changes an id and gets someone else's data. Nothing crashes, so nobody notices by using the product.
- **Code review reads what is there.** A forgotten check is a line that is absent. A test request finds it quickly.
- **A written result can be repeated.** Next quarter, a colleague can run the same commands and see whether the answers changed.

## 3 · Try it

Twenty minutes, against your own lab on `127.0.0.1`, under the [rules of engagement](../m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md). Today you only test and record. The fixes come in the next five lessons. Use two terminals.

1. If you don't have the lab yet, make it, then start it in the first terminal:

```bash
node ~/security-course/practice/setup.mjs helpdesk-lab
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py
```

2. In the second terminal, sign in as alice:

```bash
cd ~/security-practice/helpdesk-lab
curl -s -c jar.txt -d name=alice -d password=alice-practice-pw http://127.0.0.1:5050/login
```

3. A1, no credentials. Ask who you are without the cookie, and print only the status:

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:5050/api/me
```

4. B1 and B3. As alice, ask for ticket 3 (bob's), then for the admin user list:

```bash
curl -s -b jar.txt http://127.0.0.1:5050/api/tickets/3
curl -s -b jar.txt http://127.0.0.1:5050/api/admin/users
```

5. E1 and E3. Read every field of your own record, then the headers of a response:

```bash
curl -s -b jar.txt http://127.0.0.1:5050/api/me
curl -s -D - -o /dev/null http://127.0.0.1:5050/health
```

6. D1 and A3. Ask for a huge page, then send six wrong passwords for bob:

```bash
curl -s -b jar.txt "http://127.0.0.1:5050/api/tickets?limit=100000"
for i in 1 2 3 4 5 6; do curl -s -o /dev/null -w "%{http_code} " -d name=bob -d password=wrong-$i http://127.0.0.1:5050/login; done; echo
```

7. Copy the checklist into the lab's repository, then open it and record these lines with a result and evidence:

```bash
mkdir -p docs/security
cp ~/security-course/course/kit/files/docs/security/api-checklist.md docs/security/
```

8. Commit your first run:

```bash
git add docs/security
git commit -m "Record the first API checklist run"
```

**What you should see:** (2) `{"ok":true,"user":"alice"}`. (3) `401`: line A1 passes for this route. (4) bob's "Payroll export access" ticket, with its body, then a list of alice, bob and carol with their roles. B1 and B3 fail. (5) Your record includes a field `pw_hash` with a long value starting `scrypt:`, so E1 fails. The headers list `Server`, `Content-Type` and a few others, and no `X-Content-Type-Options`, so E3 fails. (6) `{"limit":100000,...}`: the service accepted the number, so D1 fails. Then `401 401 401 401 401 401`: nothing slowed you down, so A3 fails. (7) No output. (8) One file changed. Lines you did not test stay "not checked".

## 4 · On your service

Read-only first. Use a local or test copy of your service, never one you have no written permission to test.

1. List the routes. Take them from the router, the OpenAPI file or the gateway, and note which are meant to be public.
2. Copy the checklist to `docs/security/api-checklist.md` in your repository.
3. Start with lines A1, B1 and B3 on the five routes that hold the most sensitive data. You need two ordinary test accounts and one admin test account.
4. Fill in the other lines from settings and code. Where you only read the code, write "not checked" and note what you read.

Questions to bring to the team: Which routes did nobody know about? Which pass rests on a belief and not on a request? Who owns the three worst lines?

## 5 · Check yourself

1. What makes a line of the checklist a pass? **A test or command that shows the refusal, written down as evidence.**
2. You read the code and it looks right. What do you record? **"Not checked", with a note of what you read.**
3. Why test with two ordinary accounts? **To see whether one can reach the other's objects by changing an id.**
4. What does the API Design review ask that this checklist does not? **What you designed for each risk; this one asks what a real request gets back.**
5. You passed every line. Is the API secure? **No. The common holes you looked for were closed that day.**

## 6 · Record note

In section 6 of your [Security record](../../kit/security-record.md), write how many lines of the checklist pass, fail and are not checked for your service, and name the three worst open lines with an owner each. Mark each entry decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- OWASP API Security Top 10, 2023 edition: https://api-security.owasp.org/ (checked 2026-12-22).
- MDN Web Docs, HTTP response status codes 401, 403 and 404: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status

All text, code and examples in this lesson are original. The checklist is written for this course and copies no published list. roadmap.sh (API Security Best Practices) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

Before a small plane takes off, the pilot reads a list aloud. The pilot knows how to fly. The list is there because knowing something and having checked it today are different things.

An API is the set of requests your program offers to other programs. That the product works tells you nothing about what the API refuses. And security is mostly the refusals: no sign-in, someone else's ticket number, a field you were never meant to set.

The course checklist is a list of those refusals, each written as something you can do. It has seven groups. Authentication: who is calling. Access: may they do this, to this object, with these fields. Input: what we accept. Processing: how much work one caller can cause. Output: what leaves the service. Then the build and release steps, and monitoring: would we notice someone trying.

Each line gets one of three results: pass, fail or not checked. And each pass needs evidence, such as the command you ran and its answer. No evidence means not checked. "Our framework handles that" is a guess until a request proves it.

If you took the API Design course, you have its security review. That asks what you designed. This asks you to send the request and write down what came back. A design can say owners only while one route forgot.

The list does not replace a threat model or a specialist's test. It closes common holes that you looked for, on the day you looked.

Now try it on the practice lab, on your own machine. Sign in as alice. Ask for your own record with no cookie, and you get a four oh one. Good, that line passes. Then ask for ticket three, which belongs to bob. You get it. Ask for the admin user list. You get that too.

Look at your own record and you find the password hash in it. The response headers lack the usual protections. A page size of one hundred thousand is accepted. Six wrong passwords in a row get six plain refusals, and nothing slows you down.

Copy the checklist into the lab's repository, record each result with its evidence, and commit it. That is your starting point. The next five lessons turn the fails into passes.

Then do the same on your own service, carefully. Test a copy you have permission to test. Start with sign-in, object access and admin routes, using two ordinary accounts and one admin account. Where you only read the code, write not checked. Finally, put the counts and your three worst open lines, each with an owner, in section six of the security record.

</details>
