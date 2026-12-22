# Lesson 14.2 · Planning a test: scope and rules of engagement

**Covers:** the difference between a scan, a penetration test, a red team and a bug bounty; a one-page test plan: goal, permission, scope and out of scope, time window, methods, stop conditions, contacts, data handling and provider rules; writing one for your own lab. **Does not cover:** what rules of engagement are and who can give permission ([Lesson 0.2](../m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md)); running the tools ([Lesson 14.3](14-3-scanning-your-lab-with-nmap.md) and [Lesson 14.4](14-4-dynamic-testing-with-zap.md)); legal advice, which this course does not give.

## 1 · The idea

A fire drill is planned. Somebody picks the day, tells the people who would otherwise call the fire brigade, decides which doors are used and agrees when to call it off. Without that, the same alarm is just an incident. A security test is planned the same way, and the plan is what you show when an alert fires at night.

**Four kinds of test**, one line each:

- A **vulnerability scan** is a tool that compares your system with a list of known problems. It is cheap, can run often, and misses anything it has no rule for.
- A **penetration test** is a person who tries to break a defined target and shows what really works, including logic flaws a tool cannot see.
- A **red team** exercise imitates an attacker with a goal, such as reaching a database, to test whether your people and alerts notice. It suits teams that already fix the basics.
- A **bug bounty** is a standing, public invitation: outsiders report problems under published rules and may be paid. You need the capacity to answer them.

The kinds answer different questions. A scan asks "do we have known holes?", a penetration test "what can be done to this service?", a red team "would we notice?".

**The plan.** One page, built on the rules of engagement from Lesson 0.2:

| Part | What to write |
|---|---|
| Goal | The question the test answers |
| Permission | Who approved it, in writing, and when |
| Scope | Exact addresses, ports, accounts and builds |
| Out of scope | What could be confused with the scope: production, shared services, suppliers |
| Time window | Start, end, time zone |
| Methods | Each activity and tool, and whether it changes data |
| Stop conditions | What halts the test at once |
| Contacts | Who runs it, who decides, who is on call |
| Data handling | Test data only, where notes go, what is deleted when |
| Provider rules | The cloud or hosting provider's testing policy, with a link and the date you read it |

Three parts deserve care.

**Scope is a list, not a description.** "The helpdesk" could mean the app, its database, the login provider and the mail service. `http://127.0.0.1:5050` means one thing. Include test accounts by name, so that nobody tests with a real person's account.

**Methods say what may change.** A tool that only reads responses is different from one that submits forms, and forms create records, send mail or lock accounts. Write it down, and use a copy with test data when you can.

**Provider rules are a second permission.** When your system runs on somebody else's platform, their policy applies as well as your organisation's. Providers differ: some allow testing of your own resources, and some activities, such as flooding, are commonly forbidden. Read the current policy for yours. The [shared responsibility model](https://naguipinetta.github.io/aws-course/learn/modules/m01-introduction-to-aws/1-2-the-shared-responsibility-model) shows why: part of what you would be probing is not yours.

**Before you start and after you stop.** Before: take a backup or use a throwaway copy, tell the on-call person, and check that the logs are on. After: list what you created, remove test accounts, write the findings with a due date each (Lesson 14.1), and retest the fixes.

## 2 · Why it matters

- **An unplanned test looks like an attack.** The on-call person can only tell them apart if somebody told them.
- **Unclear scope causes harm.** The wrong environment variable can point a test at production.
- **A plan makes results comparable.** The same scope and methods next quarter show whether things got better.

## 3 · Try it

Twenty minutes. You write the plan that the next two lessons follow. Its only target is your own `helpdesk-lab` on `127.0.0.1`, under the [rules of engagement](../m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md).

1. Make the notes folder and copy the course's testing document:

```bash
mkdir -p ~/security-practice/notes
cp ~/security-course/course/kit/files/docs/security/testing.md ~/security-practice/notes/testing.md
```

2. Open the copy. Under "Test plan", fill in every part for the lab. Use these facts: the scope is `http://127.0.0.1:5050`, the accounts are alice, bob and carol, the methods are a loopback port check and an optional ZAP baseline scan, and ZAP submits forms, so data in the lab may change. You are the owner.

3. Under "Out of scope", name at least three things, such as other programs on your computer and any address that is not this machine.

4. Start the lab in one terminal:

```bash
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py
```

5. In a second terminal, confirm the target in your scope is the one that answers:

```bash
curl -s http://127.0.0.1:5050/health
```

6. Paste the whole document, title line included, into the check card in this lesson. Then stop the lab with Ctrl+C.

**What you should see:** (1) A new file in your notes folder. (5) `{"ok":true}`. (6) The card lists the ten parts it found. It checks that they exist, not that your answers are good.

If you do not have the lab yet, make it first with `node ~/security-course/practice/setup.mjs helpdesk-lab` (this needs network once, for Flask).

## 4 · On your service

Nothing is tested today.

1. Write the goal of the next test as one question, and pick the kind of test that answers it.
2. List the scope with whoever runs the service, and name a test environment that is safe to change.
3. Find your provider's testing policy and record the link and the date.
4. Ask the owner to approve the plan in writing. Until then it is a draft.

Questions to bring to the team: Do we have a test environment with no real personal data? Who can stop a test, and how fast can we reach them? When did we last retest a fix?

## 5 · Check yourself

1. Which kind of test asks "would we notice an attacker?" **A red team exercise.**
2. Why does "Methods" say whether data changes? **Submitting forms can create records, send mail or lock accounts, so it needs a safe copy and agreement.**
3. Your service runs on a cloud provider. Whose rules apply? **Your organisation's permission and the provider's testing policy, both.**
4. What belongs after the test stops? **Removing test data and accounts, writing findings with due dates, and retesting the fixes.**

## 6 · Record note

In section 14 of your [Security record](../../kit/security-record.md), write when your service was last tested, by which kind of test, and where the plan is kept. Mark the line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- NIST SP 800-115, Technical Guide to Information Security Testing and Assessment (planning, rules of engagement): https://csrc.nist.gov/pubs/sp/800/115/final

This lesson is general information, not legal advice. All text, code and examples in this lesson are original. roadmap.sh (Cyber Security) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A fire drill is planned. Somebody picks the day, tells the people who would otherwise call the fire brigade, and agrees when to call it off. Without that, the same alarm is an incident. A security test is planned the same way.

There are four kinds, and they answer different questions. A vulnerability scan is a tool that looks for known problems. A penetration test is a person who tries to break a defined target and shows what really works. A red team imitates an attacker with a goal, to see whether you notice. A bug bounty is a public invitation to report problems under published rules. A scan asks whether you have known holes. A penetration test asks what can be done to this service. A red team asks whether you would notice.

Then write one page. The goal, as a question. Who gave permission, in writing. The scope, as exact addresses and accounts. What is out of scope. The time window. The methods. The stop conditions. The contacts. How you handle data. And the provider's testing rules.

Take care with three of these. Scope is a list, not a description. The helpdesk could mean four different systems, while one address means one thing. Name the test accounts too, so nobody tests with a real person's account.

Methods say what may change. A tool that submits forms can create records, send mail or lock accounts, so use a copy with test data when you can.

And provider rules are a second permission. If you run on somebody else's platform, their policy applies too. Read the current one. An unplanned test looks like an attack, and unclear scope can point a test at production.

Before you start, use a copy you can throw away, tell the on-call person, and check that logs are on. After you stop, remove test data, give each finding a due date, and retest the fixes.

In the exercise, you'll fill in a plan whose only target is your own practice lab on your own computer. You'll name three things that are out of scope, start the lab, and ask its health page to confirm that the address in your plan is the one that answers. A card then checks that all ten parts are there.

On your own service, write the plan with whoever runs it, and treat it as a draft until the owner approves it. Note the last test in section fourteen of your security record.

</details>
