# Lesson 0.1 · Security for people who build software

**Covers:** what security work means for someone who builds and runs a service; the three questions behind every control; the chain of work this course follows, from threat model to incident drill; what a planted bug is; your first look at the practice service with nothing but normal requests. **Does not cover:** installing the lab ([Lesson 0.4](0-4-setting-up-the-lab-and-the-scanners.md)); the rules for testing ([Lesson 0.2](0-2-rules-of-engagement-test-only-what-you-own.md)); careers and certificates ([Lesson 17.5](../m17-governance-for-small-teams/17-5-careers-certifications-and-where-to-go-next.md)).

## 1 · The idea

Think of a small shop. The owner locks the door at night, keeps little cash in the till, checks who gets a key, and has a phone number to call if a window is broken. None of this needs a security career. It is part of running a shop.

A service is the same. **Security** is the work of making sure a system does what its owners intend, and nothing else, even when somebody is trying to make it misbehave. That somebody may be a stranger with a script, a careless colleague, or a library you installed last year.

Most books on the topic are written for specialists who break into systems for a living. You are on the other side: you write the code, choose the settings and answer the phone at night. You have two advantages over any specialist. You know what the service is supposed to do, and you can change it.

**Three questions.** Every control in this course answers one of these:

1. **What can go wrong here?** You look at the design before an attacker does.
2. **How do we stop it, or make it hurt less?** You fix code, narrow permissions, keep secrets out of reach.
3. **How will we know, and what then?** You log the right events and practise the response.

People often start with the second question and buy a tool. The first question tells you whether the tool matters. The third covers everything you missed.

**The chain of work.** The course follows one service from design to incident:

| Step | What you do | Modules |
|---|---|---|
| Understand | Words, networks, cryptography, then a threat model | 1 to 4 |
| Build | Identity, API checks, safe code, secrets | 5 to 9 |
| Ship | Dependencies, build pipeline, platform settings | 10 to 12 |
| Run | Logs, detection, testing your own systems, incidents | 13 to 15 |
| Beyond | AI features, and governance for a small team | 16, 17 |

Each step leaves something behind: a template, a policy or a ready file. Together they form your [security kit](../../kit/README.md). What you learn about your own service goes into one document, the [Security record](../../kit/security-record.md).

**Two services.** You practise on **helpdesk-lab**, a small support-ticket app that runs only on your computer. It contains **planted bugs**: mistakes put there on purpose, each marked in the code with the word `PLANTED` and the lesson that fixes it. Then you apply the same idea to a real service you look after, starting with reading, not changing.

**Defensive first.** You will see attacks, because a fix you don't understand is a fix you will undo by accident. Each attack goes only as far as needed to explain the fix and to write a test that keeps the bug from coming back. All of it runs against your own lab.

**What good looks like.** Not a system with no bugs, because nobody has one. Good means that common mistakes are hard to make, the damage from one mistake is limited, somebody notices, and the team knows what to do next. A small team can reach that.

## 2 · Why it matters

- **The people who build decide most of it.** A default setting or a missing check is chosen long before any security team sees the service.
- **Early is cheap.** Changing a line in a design discussion costs minutes. Changing it after a leak costs customers, sleep and trust.
- **Most problems are ordinary.** Weak access checks and wrong settings head the OWASP Top 10:2025, a well-known list of web application risks. They are builder mistakes with builder fixes.

## 3 · Try it

Fifteen minutes. You need the course folder at `~/security-course`. The lab itself comes in Lesson 0.4, so today you only read.

1. List the planted bugs. This searches the lab's files for the marker:

```bash
cd ~/security-course/practice/helpdesk-lab
grep -rhoE "PLANTED \(Lessons? [0-9., and]+\)" --include="*.py" --include="*.html" . | sort | uniq -c
```

2. Open `app.py` and find the function called `show`. It returns one ticket page. Read `own_ticket`, the helper it calls, and say in one sentence what that helper protects.

3. Now find `api_ticket`, further down. It returns the same ticket as JSON. Compare it with `show`. What is missing? Don't fix it yet; Lesson 6.3 does.

4. Do the short exercise in this lesson's code card. It sorts a team's to-do list into the three questions.

**What you should see:** (1) A list of markers with counts, from Lesson 3.6 to Lesson 13.1. Several lessons have more than one. (2) `own_ticket` looks a ticket up by its number and its owner, so a person can only open their own. (3) `api_ticket` calls `current_user`, which checks that somebody is signed in, and then looks the ticket up by number alone. Any signed-in user can read any ticket. The page was right and the API forgot. You will meet this kind of mistake again: a rule applied in one place and not in the next. (4) All tests pass when each task is filed under the question it answers.

## 4 · On your service

Read only today. Pick a service you know at work and answer three questions in a few lines, without looking anything up:

1. What could go wrong that would really hurt? Name one thing, in plain words, such as "somebody downloads every customer's address".
2. What stops it today? If you're not sure, write "not sure". That is a useful answer.
3. How would you find out that it had happened?

Then look at two routes or endpoints that return the same data, for example a page and an API call, or a screen and an export. Do they apply the same access rule?

Questions to bring to the team: Which of the three questions do we spend most time on? Who would get the call if data leaked tonight? Is there a rule we apply in one place and forget in another?

## 5 · Check yourself

1. What are the three questions behind every control? **What can go wrong, how do we stop it or limit it, and how will we know and respond?**
2. Why does this course show attacks at all? **To explain why a fix works and to write the test that keeps the bug from coming back.**
3. What advantage does a builder have over an outside tester? **The builder knows what the service is meant to do and can change it.**
4. What was missing in `api_ticket`? **The ownership check: it only checked that somebody was signed in.**
5. What does "good" look like if not "no bugs"? **Common mistakes are hard to make, damage is limited, somebody notices, and the team knows what to do.**

## 6 · Record note

Open your [Security record](../../kit/security-record.md). In section 0, write your three answers from "On your service" in one line each, and mark every line **decided**, **guess (?)** or **open**. Most will be guesses today. You will replace them as the course goes on.

<details>

<summary>Sources and further reading</summary>

- OWASP Top 10:2025: https://owasp.org/Top10/2025/ (checked 2026-12-17).
- The lab's source code: `practice/helpdesk-lab/` in the course repository.

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

Think of a small shop. The owner locks the door at night, keeps little cash in the till, checks who gets a key, and has a number to call if a window is broken. Nobody calls that a security career. It's part of running a shop.

A service is the same. Security is the work of making sure a system does what its owners intend, and nothing else, even when somebody is trying to make it misbehave.

Most books on this are written for specialists who break into systems for a living. You're on the other side. You write the code, choose the settings, and answer the phone at night. And you have two advantages. You know what the service is supposed to do, and you can change it.

Every control in this course answers one of three questions. First: what can go wrong here? Second: how do we stop it, or make it hurt less? Third: how will we know, and what then? People often jump to the second question and buy a tool. The first one tells you whether the tool matters. The third covers everything you missed.

We follow one service from start to finish. You understand it and make a threat model. You build it with safe code and careful secrets. You ship it through a pipeline you can trust. You run it, with logs, tests and an incident drill. Each step leaves something you can use at work: a template, a policy or a ready file.

You practise on helpdesk-lab, a small ticket app that runs only on your computer. It has planted bugs, put there on purpose and marked in the code. Then you take the same idea to a real service, and you start by reading, not changing.

You'll see attacks, but only as far as needed to explain the fix, and to write a test that keeps the bug away.

Here's a first taste. In the lab, the ticket page looks a ticket up by its number and its owner. The API version of the same ticket checks that somebody is signed in, and then uses the number alone. So any signed-in user can read any ticket. The page was right, and the API forgot. You'll meet that kind of mistake again and again: a rule applied in one place and not in the next.

So what does good look like? Not a system without bugs, because nobody has one. Good means common mistakes are hard to make, the damage from one is limited, somebody notices, and the team knows what to do. A small team can get there. Let's start.

</details>
