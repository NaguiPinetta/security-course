# Lesson 17.5 · Careers, certifications and where to go next

**Covers:** keeping what you built alive after the course; choosing one direction to learn next from the work you do; how to judge a certification before you pay; writing a 90-day plan. **Does not cover:** what the security roles are, and where to practise legally ([Lesson 14.6](../m14-testing-your-own-systems/14-6-practising-legally-ctfs-and-practice-platforms.md)); exam preparation; recommendations of a certificate or a vendor.

## 1 · The idea

After a first aid course you are not a doctor. You are the person who knows what to do in the first minutes, and who notices the missing fire extinguisher. Most teams have nobody like that.

That is where you are now. You can model threats, fix common flaws, run scanners in a pipeline and lead a first response. You are not a penetration tester or an auditor, and this course doesn't make you one.

**First, keep what you built.** Skills and documents fade the same way: nobody uses them. The programme page from [Lesson 17.4](17-4-a-security-programme-on-one-page.md) keeps the documents alive. Using them on real changes keeps you alive to the subject.

**Then choose one direction.** Look at the work that reaches your desk, not at a list of job titles:

| If you often | Go deeper in | A next step |
|---|---|---|
| review code and design | application security | threat model every large change for a quarter |
| run the pipeline and the platform | platform security | [IAM in the AWS course](https://naguipinetta.github.io/aws-course/learn/modules/m02-iam-access-control/README), or [cluster security](https://naguipinetta.github.io/production-course/learn/modules/m06-cluster-security/README) |
| answer alerts | detection and response | write one detection rule each month, and test it |
| answer customers' questionnaires | governance | keep the control map and its evidence current |
| build features with models | AI security | repeat Module 16 for each new tool the model gets |

A **security champion** is a builder who does some of this inside a product team: the person others ask first, with agreed time for it. You don't need a new job to start. You do need the agreement, because unpaid extra work stops at the first busy month.

**Judging a certification.** A certificate shows that somebody passed an exam on a date. Before you pay for one, answer these:

- Who asks for it? Count it in ten job adverts you would really answer, or ask your manager.
- What does the exam test: choosing answers, or doing tasks?
- What does it cost in total: fee, study time, renewal and yearly charges?
- Does the current outline contain things you would use this year?
- What else could the same time and money give you?

It can open a door, and for some contracts it is required. It doesn't prove skill by itself. What you can show, such as a threat model, a fix with its test, or a runbook that survived a tabletop, answers a different question: what have you done? Remove confidential details, and ask your employer before you show anything from work.

**Learn from real failures.** Read one public incident report each month and ask three questions. Would this have worked on us? Would we have noticed? What would the first hour have looked like?

## 2 · Why it matters

- **A direction beats a list.** One area used every week teaches more than five courses started.
- **Agreed time survives.** Work that nobody planned is the first to go.
- **Certificates have a running cost.** Many must be renewed, so the price is not only the exam fee.
- **The subject moves.** Tools and rankings from this course will age. The questions will age more slowly.

## 3 · Try it

Fifteen minutes. You write a plan for the next 90 days.

1. Make the notes folder:

```bash
mkdir -p ~/security-practice/notes
```

2. Create `~/security-practice/notes/90-days.md`. Keep the headings and replace the text with your own:

```markdown
# My next 90 days in security

## Direction
Detection and response, because I am on call every third week.

## Keep
Weekly: look at new scan findings, 20 minutes on Tuesday.

## Build
One detection rule each month, each with a test. First: ten refused admin requests in five minutes.

## Learn
One public incident report each month, with the three questions.

## Time
Two hours a week, agreed with my lead on 2026-12-22.

## Stop
No new certificate this quarter. Look again in April.
```

3. Paste the plan into the check card of this lesson.

4. Put one date in your calendar, 90 days from today, to read it again.

**What you should see:** (3) The card finds a title and all six sections. It can't judge the plan. Do that yourself: does "Time" name a person who agreed, and does "Stop" name something you would really like to do?

The Stop section is the useful one. A plan that only adds things fails in the second week.

## 4 · On your service

1. Show your lead the plan and the [Security record](../../kit/security-record.md). Ask for the time by name: two hours a week, for these two things.
2. Offer one thing to the team: a one-hour threat modelling session on the next large change is a good first one.
3. Find the people in your company who already do security. Tell them what you are working on, and ask what they wish product teams did.
4. Do the [capstone](../../capstone/README.md), if you haven't yet. It joins all the parts, and it is what you can show.

Questions to bring to the team: Who do people ask about security today? Would two hours a week from one person change something? What should we stop doing to make room?

## 5 · Check yourself

1. How do you choose what to learn next? **From the work that already reaches you, one direction at a time.**
2. What does a certificate show? **That somebody passed an exam on a date; it doesn't prove skill by itself.**
3. What is a security champion? **A builder in a product team whom others ask first about security, with agreed time for it.**
4. Which three questions do you ask about a public incident? **Would it have worked on us, would we have noticed, and what would the first hour have looked like?**

## 6 · Record note

In section 17 of your [Security record](../../kit/security-record.md), write your direction, the time that was agreed and by whom, and the date you will read the record again. Mark each decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- This lesson is orientation, based on the course's own judgement. Costs, renewal rules and exam outlines change: read them on the issuer's own site before you decide.
- Module 16 of this course and the linked modules of the AWS and Running services in production courses, for the next steps in the table.

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

After a first aid course you are not a doctor. You are the person who knows what to do in the first minutes, and who notices the missing fire extinguisher. Most teams have nobody like that.

That is where you are now. You can model threats, fix common flaws, run scanners in a pipeline and lead a first response. You are not a penetration tester or an auditor, and this course doesn't make you one.

First, keep what you built. Skills and documents fade the same way: nobody uses them. So use yours on real changes.

Then choose one direction, and take it from the work that reaches your desk. If you review code and design, go deeper in application security. If you run the pipeline and the platform, platform security. If you answer alerts, detection and response. If you answer customers' questionnaires, governance. And if you build features with models, AI security.

A security champion is a builder who does some of this inside a product team: the person others ask first, with agreed time for it. You don't need a new job to start. You do need the agreement, because unpaid extra work stops at the first busy month.

What about certifications? A certificate shows that somebody passed an exam on a date. Before you pay, ask who wants it, and count it in ten job adverts you would really answer. Ask what the exam tests, what it costs in total with renewals, and whether the outline contains things you would use this year. It can open a door, and for some contracts it is required. It doesn't prove skill by itself. A threat model, or a fix with its test, answers a different question: what have you done? Ask your employer before you show anything from work.

And learn from real failures. Read one public incident report each month. Would this have worked on us? Would we have noticed? What would the first hour have looked like?

This matters because one area used every week teaches more than five courses started. Tools and rankings will age. The questions will age more slowly.

In the exercise, you write a plan for the next ninety days, with six headings: direction, keep, build, learn, time and stop. The last one is the useful one. A plan that only adds things fails in the second week.

On your own service, show your lead the plan and your security record, and ask for the time by name. Offer the team one threat modelling session. And do the capstone. It joins all the parts, and it is what you can show.

</details>
