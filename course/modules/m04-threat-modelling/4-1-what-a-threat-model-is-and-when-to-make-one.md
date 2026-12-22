# Lesson 4.1 · What a threat model is and when to make one

**Covers:** what a threat model is; the four questions it answers; when to make one and when to update it; why several small models beat one large one; who should be in the room; what a good first one looks like. **Does not cover:** drawing flows and boundaries ([Lesson 4.2](4-2-drawing-the-system-data-flows-and-trust-boundaries.md)), finding threats with STRIDE ([Lesson 4.3](4-3-stride-one-boundary-at-a-time.md)), ranking them ([Lesson 4.5](4-5-ranking-threats-and-choosing-controls.md)), and threats specific to language models (the AI Engineering course, [threat modelling for LLM apps and agents](https://naguipinetta.github.io/ai-engineering-course/learn/modules/m06-reliable-ai-systems/6-7-threat-modeling-for-llm-apps-and-agents)).

## 1 · The idea

Before you go on a long drive you check the tyres, the fuel and the weather. You don't list every way a journey can fail. You ask what matters for this trip and fix what you can before leaving.

A **threat model** is the same habit for a system: a short, written answer to "what could go wrong here, and what are we doing about it?" A **threat** is something that could happen that you don't want, such as one user reading another user's ticket. A **control** is what you do to stop it, notice it or limit the damage.

The Threat Modeling Manifesto, a short statement written by a group of practitioners, frames the work as four questions. In our own words:

1. **What are we working on?** The system or the change, drawn simply enough to talk about.
2. **What can go wrong?** The threats.
3. **What will we do about it?** A control, a decision to live with it, or a change of design.
4. **Did we do well enough?** A check that the model matches the real system and the controls work.

A note that answers all four is a threat model. It can be half a page. It doesn't need a special tool or a security title. A text file in the repository is enough, and it has two advantages: it changes in the same pull request as the code, and a reviewer can see what changed.

Here is a real line of `helpdesk-lab`, the course's deliberately weak support-ticket service:

```python
log.info("login attempt name=%s password=%s", name, pw)
```

Nobody writing that line was attacking anything. They wanted to debug sign-in. Question 2 is what turns it into a finding: anyone who can read the log file now has every password that was typed. Question 3 gives a one-line control: don't log passwords. Question 4 gives a test: sign in, then search the log for the password.

**When to make one.** The cheapest moment is before the code exists, when changing the design costs a conversation. After that, the useful moments are changes that move the risk:

- a new way in: an endpoint, a webhook, an upload, a scheduled job that reads outside data;
- a new kind of data, such as payments or health information;
- a new outside service your code sends to or trusts;
- a change to sign-in, roles or who can reach what;
- after an incident, to see what the model missed.

A change to a button's colour needs none.

**Small and often.** It is tempting to book two days and model the whole company. The result is long, out of date within weeks and read by nobody. Instead, model one feature or one change in thirty to sixty minutes, and add it to the file. The model grows with the system, and each session is short enough to happen.

**Who is in the room.** Someone who knows how the change works, someone who operates the service, and someone who knows what the users care about. One person can hold two roles. A security specialist helps when you have one, and the session still works when you don't.

**What it is not.** A threat model is not a penetration test, which probes a running system, and not a scanner report, which finds known patterns in code. It is the reasoning that tells you where to point both. It also does not prove the system is safe. It records what you thought about, so that someone else can tell you what you missed.

**A good first one is rough.** A few flows, a handful of threats, an owner next to each open item, and a date. Perfect comes later or not at all.

## 2 · Why it matters

- **Design mistakes are dear to fix late.** A missing ownership check is cheap on a whiteboard and costly once ten endpoints copy the pattern. Insecure Design is category A06 in the OWASP Top 10:2025.
- **It aims your other work.** Reviews, tests and scanners have limited time. The model says which paths deserve it.
- **It records decisions.** "We accept this because only two staff can reach it" can be revisited when a third arrives. An unwritten assumption cannot.
- **It spreads knowledge.** People who sit in one session start asking "who is allowed to call this?" in code review.

## 3 · Try it

Fifteen minutes, with your own copy of `helpdesk-lab` from [Lesson 0.4](../m00-orientation-and-the-lab/0-4-setting-up-the-lab-and-the-scanners.md). You write the answers for one feature, the **link preview**: a signed-in user sends a URL with a ticket, and the app fetches it and returns the start of the page.

1. If you don't have the lab yet, make it (this needs network once, for Flask):

```bash
node ~/security-course/practice/setup.mjs helpdesk-lab
cd ~/security-practice/helpdesk-lab
```

2. See how many routes the service already has, then read the preview handler:

```bash
grep -cE "@app\.(get|post|patch)\(" app.py
grep -n -A6 "def link_preview" app.py
```

3. Make a folder for the security documents:

```bash
mkdir -p docs/security
```

4. In your editor, create `docs/security/threat-model-notes.md`. Give it a title line starting with `# `, then these four headings, each with one or two sentences of your own about the link preview: `## What are we working on`, `## What can go wrong`, `## What will we do about it`, `## Did we do well enough`.

5. Paste the file into the check card of this lesson in the course app to check its shape.

6. Commit it:

```bash
git add docs/security/threat-model-notes.md
git commit -m "Add threat model notes for the link preview"
```

**What you should see:** (2) `24`, then the handler. Its comment says `PLANTED (Lesson 8.1): the server fetches whatever address the user sends`, which is your "what can go wrong": the app can be made to fetch addresses only the server can reach. Your line numbers may differ if you have edited the file. (3) No output. (5) The card says each of the four sections is there. It checks the headings, not the quality of your sentences. (6) Git reports one new file.

## 4 · On your service

Read and write only; nothing here touches a running system.

1. Pick one change your team is about to make, or the last one that added a way in.
2. Answer the four questions for it in ten lines. Write "I don't know" where you don't; those are your first open items.
3. Ask one teammate to read it and name one thing that is missing.
4. Keep the file next to the code, in `docs/security/`.

Questions to bring to the team: Which changes should trigger a model? Where does it live, and who keeps it current? Who do we invite when the change touches personal data or money?

## 5 · Check yourself

1. What are the four questions, in your own words? **What we are working on, what can go wrong, what we will do about it, and whether we did well enough.**
2. When is a threat model cheapest to act on? **At design time, before the code exists.**
3. Name two changes that should make you update the model. **Any two of: a new way in, a new kind of data, a new outside service, a change to sign-in or roles, an incident.**
4. Why prefer several short sessions to one large one? **A large model goes stale and unread; a short one per change stays true and actually happens.**
5. Does a finished threat model show the system is secure? **No. It records what was considered, so gaps can be found.**

## 6 · Record note

In section 4 of your [Security record](../../kit/security-record.md), write where your threat model lives, which changes trigger an update and who keeps it, each marked decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- Threat Modeling Manifesto, the source of the four questions (paraphrased here).
- OWASP Cheat Sheet Series, Threat Modeling: https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html (checked 2026-12-22).
- OWASP Top 10:2025, A06 Insecure Design: https://owasp.org/Top10/2025/

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

Before a long drive you check the tyres, the fuel and the weather. You don't list every way a journey can fail. A threat model is that habit for a system: a short written answer to what could go wrong here, and what you are doing about it.

It comes down to four questions, from the Threat Modeling Manifesto, in our own words. What are we working on? What can go wrong? What will we do about it? And did we do well enough?

Here is an example from our practice service. One line writes the user's name and password to the log when they sign in. Somebody wanted to debug. Ask what can go wrong, and you see that anyone who reads the log has the passwords. The control is one line: don't log them. The check is a test that signs in and searches the log.

When should you do this? Before the code exists is cheapest. After that, do it when a change moves the risk: a new way in, a new kind of data, a new outside service, a change to sign-in or roles, or after an incident. A button's colour needs none.

Keep it small and do it often. A two day model of everything goes out of date and nobody reads it. Thirty to sixty minutes on one change, added to a text file in the repository, stays true. It changes in the same pull request as the code.

Invite someone who knows the change, someone who runs the service and someone who knows what users care about. A security specialist helps, and the session works without one.

Remember what it is not. It isn't a penetration test or a scanner report. It tells you where to point them. It doesn't prove the system is safe either. It records what you thought about, so someone else can spot what you missed.

Why bother? A design mistake is cheap to fix on a whiteboard and costly once ten endpoints have copied it. The model also aims your reviews and tests, and records decisions that someone can revisit later.

Now try it. Answer the four questions for the link preview in the lab, where the server fetches whatever address a user sends. A few lines for each is enough. Then do the same for one change at work.

</details>
