# Lesson 4.3 · STRIDE, one boundary at a time

**Covers:** the six STRIDE categories and what protects against each; walking them over one flow at a time; writing a threat row that someone can act on; worked rows from helpdesk-lab; status and owners; where STRIDE misses. **Does not cover:** how to fix each bug (Modules 6 to 8 do that, for example [Lesson 6.3](../m06-api-security/6-3-access-control-object-function-and-field-level.md)), ranking ([Lesson 4.5](4-5-ranking-threats-and-choosing-controls.md)), or threats from language models ([Lesson 16.2](../m16-securing-ai-features/16-2-prompt-injection-and-the-lethal-trifecta.md)).

## 1 · The idea

A pilot's checklist doesn't know what is wrong with the plane. It makes the pilot look at each thing, including the ones that were fine yesterday.

**STRIDE** is that kind of checklist for a flow. It came out of Microsoft, and each letter is a way things go wrong:

| Letter | Threat | The question | Usual controls |
|---|---|---|---|
| S | **Spoofing** | Can someone pretend to be another person or system? | Sign-in, signatures, credentials between services |
| T | **Tampering** | Can someone change data they shouldn't? | Permission checks, input handling, integrity checks |
| R | **Repudiation** | Could someone deny having done it, with no record to show? | Logs of who did what and when |
| I | **Information disclosure** | Can someone read what they shouldn't? | Access checks, encryption, quiet errors |
| D | **Denial of service** | Can someone make it slow or unavailable? | Limits, timeouts, quotas, backups |
| E | **Elevation of privilege** | Can someone gain rights they weren't given? | Server-side role checks, no running of input as code |

Take one flow that crosses a boundary and ask all six questions. Then take the next. Some answers are "I looked and found nothing", and that is fine to write down. The letters overlap, so don't argue about which one fits. The threat matters, the label is a prompt.

**Worked example: f1, sign-in.** These four come from reading the lab's `/login` and `/reset` handlers.

| id | Letter | Threat | Control |
|---|---|---|---|
| t1 | S | Unlimited password guesses let someone sign in as a user | Limit attempts per account and per address |
| t2 | I | The sign-in log keeps each password | Never log passwords |
| t3 | S | A short, guessable reset code takes over an account | Long random code with expiry and a try limit |
| t4 | R | Failed sign-ins leave no event anyone can act on | Log each failure with account and time |

**Write the row so a stranger can act on it.** "Weak authentication" helps nobody. "Unlimited password guesses let someone sign in as a user" says who does what and what follows. The **control** says what will be true when it is fixed.

Each row in the file also has an **owner**, a person who drives it, and a **status**: `decided` when the team has agreed what happens, `guess` when you think the threat is real but haven't checked, and `open` when work is still needed.

```yaml
threats:
  - { id: t1, flow: f1, stride: S, threat: "Unlimited password guesses let someone sign in as a user", control: "Limit attempts per account and per address", owner: your-name, status: open }
```

**Where STRIDE misses.** It looks at one flow at a time, so it can miss an abuse that uses three legitimate features in a row. It says nothing about which threat is worst. And it is weak on privacy harms that happen while everything works as designed, which [Lesson 4.6](4-6-pasta-and-other-methods-in-brief.md) takes up.

## 2 · Why it matters

- **It beats a blank page.** "What could go wrong?" gets silence. "Can anyone pretend to be someone else here?" gets answers.
- **It finds the quiet categories.** People think of data theft first. Repudiation and denial of service are often skipped.
- **Rows become work.** A row with a control and an owner can be turned into a ticket.
- **It leaves evidence of looking.** A reviewer can see which flows were covered and challenge the empty ones.

## 3 · Try it

Twenty-five minutes, on the file you started in Lesson 4.2.

1. Check one of the worked rows against the running lab. Start it in one terminal:

```bash
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py
```

2. In a second terminal, sign in with the lab's sample account, then read the last log line:

```bash
cd ~/security-practice/helpdesk-lab
curl -s -d name=alice -d password=alice-practice-pw http://127.0.0.1:5050/login
tail -n 1 helpdesk.log
```

3. Stop the lab (Ctrl+C). In `docs/security/threat-model.yaml`, replace `threats: []` with `threats:` and add the four f1 rows in the shape shown above, with your own name as `owner`.
4. Walk f2 to f5 yourself. Write at least three rows for each, as t5, t6 and so on. Read these places first: f2, the `/api/tickets`, `/admin/report` and `/tickets/<id>/status` handlers; f3, the `search` function; f4, the `link_preview` function; f5, `import_tickets.py` and `archive.py`. Lines marked `PLANTED` are hints.
5. Paste the whole file into the check card of this lesson. Fix what it reports.
6. Commit:

```bash
git commit -am "Threat model: STRIDE rows"
```

**What you should see:** (2) `{"ok":true,"user":"alice"}`, then a line ending in `login attempt name=alice password=alice-practice-pw`. The date and time are yours. That is t2, seen for yourself. (5) The card reports five flows, your number of threats, and that every boundary-crossing flow is covered. It warns about a flow with fewer than three rows and about letters you never used. (6) One file changed. To compare, here is one set of rows for f2 to f5; yours will differ in wording and may find things these miss.

| Flow | Letter: threat |
|---|---|
| f2 | I: read another user's ticket by its number. T: an update writes any field, owner included. E: the admin report trusts a role from the URL. T: another website changes a ticket through your browser. S: an unsigned token is accepted. D: the client picks a huge page size |
| f3 | I: search text becomes SQL. I: a copy of the database file shows reset codes. T: anyone who can write the file can change roles and tickets |
| f4 | I: the preview fetches internal addresses. S: the internal service answers any caller. D: many slow previews tie up the app |
| f5 | E: a crafted export file runs code. E: a title in the archive label runs a shell command. R: nothing records who imported what |

The lab's own safety guard limits the preview to the lab and its internal service. That guard protects your computer. It is not part of the service you are modelling.

## 4 · On your service

Read-only, and with the people who build it if you can.

1. Take your most exposed flow from Lesson 4.2.
2. Ask the six questions. Spend about two minutes on each, and write "none found" where that is the honest answer.
3. For each threat, check whether a control already exists. Look at the code or configuration before you write that it does; otherwise mark it `guess`.
4. Add owners. If a real weakness turns up in a live system, tell the team privately; don't paste details into a shared chat.

Questions to bring to the team: Which flow worries us most? Which controls do we believe in but have never tested? Who may see this file?

## 5 · Check yourself

1. What do the six STRIDE letters stand for? **Spoofing, tampering, repudiation, information disclosure, denial of service, elevation of privilege.**
2. Which letter does a missing audit log belong to? **Repudiation: nobody can show who did the thing.**
3. What makes a threat row actionable? **It says who can do what and what follows, with a control and an owner.**
4. When is `guess` the right status? **When you think the threat or the control is real but have not checked.**
5. Name one thing STRIDE does not give you. **A ranking; it also tends to miss chains of legitimate features and some privacy harms.**

## 6 · Record note

In section 4 of your [Security record](../../kit/security-record.md), write which flows you walked with STRIDE and which you have not yet, each marked decided, guess (?) or open, with a name next to each open item.

<details>

<summary>Sources and further reading</summary>

- OWASP Cheat Sheet Series, Threat Modeling: https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html (checked 2026-12-22).
- STRIDE was introduced at Microsoft by Loren Kohnfelder and Praerit Garg, in "The threats to our products" (1999).

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A pilot's checklist doesn't know what is wrong with the plane. It makes the pilot look at each thing.

STRIDE, which came out of Microsoft, is that kind of checklist for one flow. S is spoofing: can someone pretend to be another person or system? T is tampering: can they change data they shouldn't? R is repudiation: could someone deny it, with no record to show? I is information disclosure: can they read what they shouldn't? D is denial of service: can they make it slow or unavailable? E is elevation of privilege: can they gain rights they weren't given?

Take one flow that crosses a boundary and ask all six. Then take the next. Writing none found is fine, because it shows you looked. Don't argue about which letter fits. The threat matters.

Take sign-in in our lab. Unlimited password guesses. A log that keeps each password. A short, guessable reset code. Failed sign-ins that leave no event anyone can act on. That is four rows from reading two handlers.

Write each row so a stranger can act on it. Weak authentication helps nobody. Unlimited password guesses let someone sign in as a user says who does what and what follows. Add a control, an owner, and a status: decided, guess or open.

The guess status matters. Use it when you think a threat or a control is real but you haven't checked. The owner is the person who drives the row, so every open item has somebody behind it. Before you write that a control exists, look at the code or the configuration.

STRIDE has gaps. It looks at one flow at a time, it doesn't rank anything, and it is weak on privacy harms.

Why use a checklist at all? Asked what could go wrong, people often go quiet. Asked whether anyone can pretend to be someone else here, they answer. It also makes you look at the quiet categories, such as denial of service.

Now you try. Sign in to the lab and read the last log line, so you see one threat for yourself. Then add the sign-in rows to your file and walk the other four flows yourself, at least three rows each. Paste the file into the card, which tells you which flows are still empty.

</details>
