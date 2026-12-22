# Lesson 1.2 · Risk: likelihood, impact and what to do about it

**Covers:** asset, threat, vulnerability and risk, and how they fit together; writing a risk as a sentence; rough scales for likelihood and impact; the four answers to a risk (reduce, avoid, transfer, accept); owners and review dates; starting a risk register. **Does not cover:** finding threats step by step ([Module 4](../m04-threat-modelling/README.md)); scoring a known software flaw ([Lesson 14.1](../m14-testing-your-own-systems/14-1-vulnerability-management-cvss-epss-and-kev.md)); putting money on a risk ([Lesson 17.3](../m17-governance-for-small-teams/17-3-putting-numbers-on-risk.md)).

## 1 · The idea

You cycle to work. You could be hit by a car, get a flat tyre, or have the bike stolen. You don't treat these the same. You wear a helmet, because the harm would be terrible. You carry a repair kit, because flats happen often. You lock the bike. And a meteorite could hit you too, but you ride anyway.

That is risk thinking, and you already do it. This lesson gives it words, so that a team can do it together.

**Four words that get mixed up:**

- An **asset** is something you value: customer data, the service's good name, an hour of working time.
- A **threat** is something that could harm it: a thief, a bored student, a spilled coffee, a colleague's typo.
- A **vulnerability** is a weakness that lets the threat succeed: a missing check, a shared password.
- **Risk** is the combination: how likely the harm is, and how bad it would be.

Remove any one and the risk changes. A weakness in a system that holds nothing of value is a small risk. So is a valuable thing that nobody can reach.

**Write it as a sentence.** "SQL injection: high" helps nobody. This does:

> Because *the search builds SQL from user text*, *any signed-in user* could *read every ticket*, which would *expose payroll details to all staff*.

Cause, who, what, harm. If you can't fill in the last part, it may be a weakness worth fixing, but you don't yet know why it matters.

**Rough scales are enough.** Use three steps for each:

| | Low (1) | Medium (2) | High (3) |
|---|---|---|---|
| **Likelihood** | Would need luck or rare skill | Could happen this year | Easy, or already happening |
| **Impact** | Annoying, fixed in an hour | A bad week, some customers affected | Lasting harm to people or the business |

Multiply the two for a number from 1 to 9, and sort by it. The number is only for sorting. A 6 isn't "twice as risky" as a 3, because the steps are opinions, not measurements. When two risks tie, look at the impact first: you can recover from many small problems, and maybe not from one very large one.

**Four answers.** For every risk on the list, choose one:

1. **Reduce** it. Fix the code, add a check, limit the damage. This is the usual answer.
2. **Avoid** it. Stop doing the risky thing. If nobody uses the export, remove it.
3. **Transfer** part of it. Insurance, or a provider that runs the hard part. You can hand over work and cost. You can't hand over the trust of your customers.
4. **Accept** it. Sometimes the fix costs more than the harm.

Accepting is a real decision, not a silence. It has a name and a date: *who* accepted it, and *when* we look at it again. A risk that everybody knows about and nobody decided on isn't accepted. It's ignored.

**The risk register** is the list where these sentences live. One row per risk: the sentence, likelihood, impact, answer, owner, review date. Ten honest rows are worth more than a hundred copied ones.

**What is left over** after your controls is called **residual risk**. It is never zero. The aim is to know what it is, and to have the right person agree to it.

## 2 · Why it matters

- **You can't fix everything.** A sorted list lets you start with what hurts, instead of what was reported last.
- **It moves the talk from fear to choice.** "Which of these do we accept?" is a question a manager can answer.
- **It protects you later.** When something accepted does happen, the record shows that it was a decision with a reason.

## 3 · Try it

Twenty minutes. You write a small register for the lab.

1. Copy the template:

```bash
mkdir -p ~/security-practice/notes
cp ~/security-course/course/kit/files/docs/security/risk-register.md ~/security-practice/notes/risk-register.md
```

2. Look at three weaknesses that the lab admits to in its own comments:

```bash
cd ~/security-practice/helpdesk-lab
grep -nE "PLANTED \(Lesson (3.6|6.3|6.6)\)" app.py
```

3. Write one row for each, using the sentence with its four parts. For the harm, imagine that a real company with 200 staff used this app.

4. Give each row a likelihood and an impact from 1 to 3. Then choose an answer, an owner and a review date.

5. Do the code card. You write the function that sorts a register.

**What you should see:** (2) Six lines: one for Lesson 3.6, three for 6.3 and two for 6.6. They mention a guessable code, tickets that any signed-in user can read, and missing limits. (3) Your sentences will differ from mine. For the readable tickets, one version is: "Because the API checks only that you are signed in, any staff member could read every ticket, which would expose payroll and health details to colleagues." (4) Most people give that row 3 for likelihood, since it takes no skill, and 2 or 3 for impact. If you and a colleague disagree by one step, that is normal. If you disagree by two, you're probably imagining different harms, and the talk is worth having.

## 4 · On your service

1. Copy the template to your service's repository as `docs/security/risk-register.md`.
2. Write five risks as sentences. Take them from what you know: past incidents, a part of the code that everybody avoids, a password that was never changed.
3. Score them alone, then ask one colleague to score them without seeing yours. Compare.
4. Choose an answer for the top two. Where the answer is "accept", find out who is allowed to accept it. It's usually not you.

Don't put step-by-step details of an open hole in the register. Say what kind of problem it is and link to a place with limited access.

Questions to bring to the team: Which risk do we all know and nobody has written down? Who may accept a risk for this service? What did we accept a year ago that nobody has looked at since?

## 5 · Check yourself

1. What is the difference between a threat and a vulnerability? **A threat is something that could cause harm; a vulnerability is the weakness that lets it succeed.**
2. Which four parts does a risk sentence have? **The cause, who could act, what they could do, and the harm that follows.**
3. Is a score of 6 twice as risky as a score of 3? **No. The scales are rough opinions, so the number is only good for sorting.**
4. What are the four answers to a risk? **Reduce, avoid, transfer or accept.**
5. What turns "ignored" into "accepted"? **A named person who decided, a reason, and a date to look at it again.**

## 6 · Record note

In section 1 of your [Security record](../../kit/security-record.md), write your top three risks as sentences, with their score, their answer and an owner. Link to the [risk register](../../kit/risk-register.md) for the rest.

<details>

<summary>Sources and further reading</summary>

- NIST SP 800-30 Rev. 1, Guide for Conducting Risk Assessments: https://csrc.nist.gov/pubs/sp/800/30/r1/final

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

You cycle to work. You could be hit by a car, get a flat tyre, or have the bike stolen. You don't treat these the same. You wear a helmet, because the harm would be terrible. You carry a repair kit, because flats happen often. And a meteorite could hit you too, but you ride anyway.

That's risk thinking, and you already do it. We just need words, so that a team can do it together.

An asset is something you value, like customer data. A threat is something that could harm it: a thief, or a colleague's typo. A vulnerability is the weakness that lets the threat succeed. And risk is the combination: how likely the harm is, and how bad it would be.

Write a risk as a sentence with four parts. The cause, who could act, what they could do, and the harm. For our lab: because the search builds SQL from user text, any signed-in user could read every ticket, which would expose payroll details to all staff. That's far more useful than "SQL injection, high".

Then score it, roughly. Likelihood from one to three. Impact from one to three. Multiply them, and sort the list. The number is only for sorting. A six isn't twice as risky as a three, because the steps are opinions, not measurements. When two risks tie, look at the impact first.

For every risk, choose one of four answers. Reduce it: fix the code or limit the damage. Avoid it: stop doing the risky thing. Transfer part of it, with insurance or a provider. You can hand over work and cost, but not the trust of your customers. Or accept it, because sometimes the fix costs more than the harm.

Accepting is a real decision. It has a name and a date: who accepted it, and when we look at it again. A risk that everybody knows about and nobody decided on isn't accepted. It's ignored.

All of this lives in a risk register. One row per risk: the sentence, the scores, the answer, an owner and a review date. Ten honest rows are worth more than a hundred copied ones. And whatever is left after your controls is called residual risk. It's never zero. You want to know what it is, and have the right person agree to it.

In the exercise, you write three rows for the lab. Then do it for your service, and ask a colleague to score the same risks without seeing yours. If you differ by one step, that's normal. If you differ by two, you're imagining different harms, and that's a conversation worth having.

</details>
