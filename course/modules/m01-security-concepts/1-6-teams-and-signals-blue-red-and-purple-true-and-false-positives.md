# Lesson 1.6 · Teams and signals: blue, red and purple; true and false positives

**Covers:** what blue, red and purple teams do, and the small-team version; the four outcomes of any alarm; precision and recall in plain words; why a good alarm for a rare event is still mostly wrong; judging a scanner finding from the lab. **Does not cover:** building alerts and a triage routine ([Lesson 13.3](../m13-logging-and-detection/13-3-siem-alerts-and-triage.md)); planning a real test ([Lesson 14.2](../m14-testing-your-own-systems/14-2-planning-a-test-scope-and-rules-of-engagement.md)); tuning scanners in a pipeline ([Lesson 11.6](../m11-ci-security-gates/11-6-gates-exceptions-and-keeping-the-noise-down.md)).

## 1 · The idea

A fire drill has two sides. Some people run the building every day: they keep the exits clear and answer the alarm. Others plan the drill and see whether everyone gets out. The drill is only worth it if both sides sit down afterwards.

**Three colours:**

- The **blue team** defends: it builds controls, watches the signals and responds.
- The **red team** tests: with permission, it acts like an attacker to see whether the defences work.
- **Purple** isn't a third group. It is what happens when red and blue work together: red tries one thing, blue looks for it, and they fix the gap the same day.

In a team of five, nobody has a colour on their badge. You wear them in turn. When you write a probe for the lab, you are red. When you fix the bug and add a test, you are blue. When you do both in one afternoon, you're purple. That is how this course works.

**Every alarm has four outcomes.** A smoke alarm either beeps or doesn't, and there either is a fire or there isn't:

| | There is a problem | There is no problem |
|---|---|---|
| **The alarm sounds** | True positive: well done | False positive: burnt toast |
| **The alarm is silent** | False negative: the dangerous one | True negative: a normal day |

A **false positive** costs attention. Too many, and people stop looking. That's called **alert fatigue**, and it turns real alarms into noise. A **false negative** costs you the incident. You learn about it late, usually from someone else.

**Two numbers describe an alarm:**

- **Precision**: of the alarms that sounded, how many were real? Low precision wastes your time.
- **Recall**: of the real problems, how many did the alarm catch? Low recall gives you false comfort.

They pull against each other. Make a rule stricter, and you get fewer false alarms and miss more. Make it looser, and the reverse happens. No setting is right for everything. For a rule that blocks a release, you want high precision, because it stops people's work. For a search during an incident, you want high recall, because you'd rather look at too much.

**The rare-event trap.** Suppose that 10 of 10,000 sign-ins today are attacks. Your rule catches 9 of the 10. It also wrongly flags 1 in 100 of the honest ones. That sounds excellent. Count it:

- Real attacks flagged: 9.
- Honest sign-ins flagged: 1 in 100 of 9,990, about 100.
- So about 109 alarms, of which 9 are real. Precision is about 8 percent.

Nothing is broken. Attacks are rare, so even a small error rate on a huge honest crowd drowns them. This is called the **base rate** effect. The cure is rarely "try harder". Combine two weak signals, or send only the strong ones to a person and count the rest.

## 2 · Why it matters

- **Untrusted alarms are worse than none.** The team believes that it's covered, and nobody reads them.
- **"The scanner found nothing" is not a result.** It says that the rules you ran matched nothing. The false negatives are silent.
- **It makes disputes short.** "Do we need precision or recall here?" settles many arguments about a noisy rule.

## 3 · Try it

Twenty minutes. You judge real findings, as you will every week from Module 7 on. The lab doesn't have to run.

1. Scan the lab with the course's rules:

```bash
cd ~/security-practice/helpdesk-lab
node ~/security-course/practice/scan.mjs semgrep
```

2. Take the finding in `app.py` whose rule name ends in `sql-built-from-strings`. Open the file at that line. Ask: can text from a user reach this query? Follow `q` back to where it comes from. Then decide: true or false positive?

3. Now look for a false negative. In Lesson 0.1 you saw that the route `api_ticket` lets any signed-in user read any ticket. Is it in the scanner's list?

```bash
node ~/security-course/practice/scan.mjs semgrep | grep -c api_ticket
```

4. Work the numbers of the rare-event example on paper with one change: your rule wrongly flags 1 in 1,000 honest sign-ins instead of 1 in 100. How many alarms, and what precision?

5. Do the code card. You write `precision` and `recall`, and meet the case in which nothing was flagged at all.

**What you should see:** (1) A list of findings, each with a file, a line and a rule. (2) `q` comes from `request.args`, which means from the address that the user typed. It is pasted into the query, so this is a true positive. (3) `0`. The scanner is silent about a real hole. No rule describes "this ticket isn't yours", because only somebody who knows the service knows that rule. That is a false negative, and the reason why reading code still matters. (4) About 10 honest sign-ins flagged plus 9 attacks: 19 alarms, and precision near 47 percent. Being ten times more careful with the honest crowd did far more than catching the tenth attack would have.

## 4 · On your service

1. Find one alarm that your team already gets: a scanner report, a monitoring alert, a security email. Look at its last ten messages.
2. For each, write true or false positive. If nobody can say, write "nobody looked". That is a finding too.
3. Work out the precision. Ten messages are a small sample, so treat it as a hint.
4. For recall, think of one real problem from the last year. Did any alarm sound before a person noticed?

Read only. Don't switch a noisy alarm off yet. Agree with the team what will replace it.

Questions to bring to the team: Which alert do we all ignore? What would we lose if we deleted it? Which problem did a customer find before we did?

## 5 · Check yourself

1. What is a purple team? **Red and blue working together: one tries something, the other looks for it, and they close the gap.**
2. Which of the four outcomes is the dangerous one, and why? **The false negative, because a real problem is there and nothing tells you.**
3. A rule sounded 20 times and 5 were real. What is its precision? **5 of 20, or 25 percent.**
4. Why can a rule that catches 9 of 10 attacks still be mostly wrong? **Attacks are rare, so a small error rate on the many honest events produces more alarms than the attacks do.**
5. Would you prefer precision or recall for a rule that blocks a release? **Precision, because every false alarm stops people's work and they will soon switch it off.**

## 6 · Record note

In section 1 of your [Security record](../../kit/security-record.md), write one line about the alarm you looked at: what it watches, how many of the last ten were real, and who reads it. Mark it decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- The Semgrep rules used here: `practice/rules/semgrep/` in the course repository.

All text, numbers and examples in this lesson are original, and the sign-in numbers are made up for the calculation. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A fire drill has two sides. Some people run the building every day. They keep the exits clear and answer the alarm. Others plan the drill, and see whether everyone gets out. It's only worth it if both sides sit down afterwards.

Security uses colours for this. The blue team defends: it builds controls, watches the signals and responds. The red team tests, with permission, by acting like an attacker. And purple isn't a third group. It's what happens when the two work together. Red tries one thing, blue looks for it, and they fix the gap the same day. In a team of five, you wear all the colours in turn.

Now the alarms. Every alarm has four outcomes. It sounds, and there is a problem: a true positive. It sounds, and there isn't: a false positive, like burnt toast. It's silent, and all is well: a true negative. Or it's silent, and there is a fire. That's the false negative, the dangerous one.

Two numbers describe an alarm. Precision: of the alarms that sounded, how many were real? Recall: of the real problems, how many did it catch? They pull against each other. For a rule that blocks a release, you want precision, because it stops people's work. During an incident, you want recall, because you'd rather look at too much.

Here's a trap. Ten of ten thousand sign-ins today are attacks. Your rule catches nine of them, and wrongly flags one in a hundred of the honest ones. Sounds excellent. But one in a hundred of almost ten thousand is about a hundred false alarms, next to nine real ones. Precision is about eight percent. Nothing is broken. Attacks are rare, so a small error on a huge honest crowd drowns them. That's the base rate effect.

In the lab, you'll judge real findings. The scanner points at a query built from text. You follow that text back to the address the user typed, so it's a true positive. Then you ask about the ticket route that lets any signed-in user read any ticket. The scanner says nothing. No rule can know that this ticket isn't yours. That's a false negative, and it's why reading code still matters.

So "the scanner found nothing" isn't a result. It means the rules you ran matched nothing.

Then take one alarm that your team already gets. Look at its last ten messages. How many were real? And if the answer is "nobody looked", you've found something too.

</details>
