# Lesson 13.3 · SIEM, alerts and triage

**Covers:** what a SIEM is; when a small team needs one; alerts; a five-step triage routine; measuring alert quality from your own verdicts. **Does not cover:** the four outcomes of an alarm and the base rate ([Lesson 1.6](../m01-security-concepts/1-6-teams-and-signals-blue-red-and-purple-true-and-false-positives.md)); writing the rules ([Lesson 13.4](13-4-writing-detection-rules.md)); which alerts may wake a person ([Production course, Lesson 14.5](https://naguipinetta.github.io/production-course/learn/modules/m14-slos-and-alerting/14-5-alerts-worth-waking-up-for)); running an incident ([Module 15](../m15-incident-response/README.md)).

## 1 · The idea

A building with one door can be watched by looking up from your desk. A building with forty doors needs a panel in one room: every door reports to it, a light comes on when something is wrong, and someone is paid to look.

A **SIEM** (security information and event management system) is that panel for logs. It does five jobs: **collect** events from many sources, **normalise** them into common fields ([Lesson 13.2](13-2-log-sources-event-logs-syslog-netflow-and-packet-captures.md)), **keep** them for a set time under access control, **search** across them, and **alert** when a rule matches.

An **alert** is a rule saying "a person should look at this". It is not the same as an incident. Most alerts turn out to be harmless.

**Does a small team need one?** Not on day one. A single service whose platform keeps searchable logs can start with three saved searches and an email. A SIEM starts to pay off when:

- you search more than two or three places to follow one person;
- logs must survive the machine and be kept longer than the platform keeps them;
- a customer or an audit asks for evidence that someone watches;
- more than one person handles alerts and needs the same history.

Give every rule a **severity** before it fires, so that nobody has to decide at night how much to care. High means look now: a success after many failures, or a canary touched. Medium means today. Low is a count you read once a week. If everything is high, nothing is.

It costs money, often by volume, and time to tune. A tool that nobody reads is only storage.

**Triage** means deciding what an alert is, quickly and the same way each time. Five steps:

1. **What fired?** Rule, time, account, source.
2. **Is it real?** Read the events around it. Ask the account's owner through a channel you already trust.
3. **How bad?** What can this account reach? Did anything succeed?
4. **Decide one:** close as false positive, keep investigating, or declare an incident ([Module 15](../m15-incident-response/README.md)).
5. **Feed back.** Write the verdict and reason. If the rule was wrong, fix the rule.

Write a short note even for a false positive. The next person, possibly you at night, starts from it.

**Alert quality.** [Lesson 1.6](../m01-security-concepts/1-6-teams-and-signals-blue-red-and-purple-true-and-false-positives.md) defined **precision**: the share of alerts that were real. Your verdicts give you that number per rule. A rule that fired 40 times with 1 real case has precision 1 in 40. Tune it, lower it to a daily summary, or remove it, and say which. A rule that never fired is not proven good either: test it with a known bad sample, which the next lesson does.

## 2 · Why it matters

- **An unread alert is the same as no alert.** OWASP names alerting failures, not only logging ones.
- **Speed matters after a success.** One sign-in that follows many failures deserves a look today, not at month end.
- **Consistent triage beats heroics.** A written routine works when the expert is away.

## 3 · Try it

Twenty-five minutes, on your own lab. You need [Lesson 13.1](13-1-what-to-log-for-security.md) done. You play both parts: a guesser on your own test account, then the person on duty.

1. Start the lab:

```bash
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py
```

2. In a second terminal, type three wrong passwords for bob, then the right one:

```bash
curl -s -o /dev/null -w "%{http_code}\n" -d name=bob -d password=wrong-1 http://127.0.0.1:5050/login
curl -s -o /dev/null -w "%{http_code}\n" -d name=bob -d password=wrong-2 http://127.0.0.1:5050/login
curl -s -o /dev/null -w "%{http_code}\n" -d name=bob -d password=wrong-3 http://127.0.0.1:5050/login
curl -s -d name=bob -d password=bob-practice-pw http://127.0.0.1:5050/login
```

3. Stop the lab. Read the latest four events as if an alert had just fired:

```bash
cd ~/security-practice/helpdesk-lab
grep 'security {' helpdesk.log | tail -n 4
```

4. Make a folder for your detection work and write a triage note in it, in a file named `triage-01.md`:

```bash
mkdir -p ~/security-practice/detections
```

```markdown
# Triage: failed sign-ins then success

## What fired
rule, time (UTC), account, source

## What we saw
the events, and what you checked

## Decision
false positive, investigate or incident, and why

## Next step
owner and date; what to change in the rule
```

5. Paste your note into the note card, then do the code card: a report of precision per rule.

**What you should see:** (2) `401`, `401`, `401`, then `{"ok":true,"user":"bob"}`. (3) Three `login.failure` events and one `login.success`, all for bob from `127.0.0.1`, seconds apart. Here the right decision is "false positive: this was my own test", written down with that reason. (5) The note card finds four sections, and the code tests pass.

## 4 · On your service

Read-only first.

1. List the alerts your team receives today and who reads each.
2. Take the last five security-related ones. Could you write the five triage answers for each?
3. Name the person on duty when one arrives on a Saturday. "Nobody" is an honest answer to record.
4. Agree with the team before changing or muting a rule.

Questions to bring to the team: Where is one list of past verdicts? At what point do we call something an incident, and who may do that?

## 5 · Check yourself

1. What five jobs does a SIEM do? **Collect, normalise, keep, search and alert.**
2. Is an alert an incident? **No. It asks a person to look; triage decides.**
3. Why write a note for a false positive? **So the next person knows the reason and the rule can be fixed.**
4. A rule fired 40 times and 1 was real. What do you do with it? **Its precision is 1 in 40: tune it, demote it to a summary or remove it, and record which.**

## 6 · Record note

In section 13 of your [Security record](../../kit/security-record.md), write who reads security alerts, where verdicts are kept and whether you need a SIEM yet, marked decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- OWASP Top 10:2025, A09 Security Logging and Alerting Failures: https://owasp.org/Top10/2025/
- NIST SP 800-61 Rev. 3, Incident Response Recommendations: https://csrc.nist.gov/pubs/sp/800/61/r3/final

All text, code and examples in this lesson are original, and the numbers are samples. roadmap.sh (Cyber Security, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

One door you can watch from your desk. Forty doors need a panel in one room, with lights, and someone paid to look.

A SIEM, a security information and event management system, is that panel for logs. It collects events from many places, turns them into common fields, keeps them under access control, lets you search them, and alerts when a rule matches. An alert asks a person to look. It isn't an incident yet.

Does a small team need one? Not on day one. Three saved searches and an email can be enough for one service. It pays off when you search many places to follow one person, when logs must outlive the machine, when someone asks for proof that you watch, or when several people share the alerts. Give each rule a severity in advance: high means look now, medium means today, low means a weekly count. It costs money and tuning time, and unread it's only storage.

Triage is deciding quickly and the same way each time, in five steps. What fired: which rule, when, which account and from where? Is it real? Read the events around it, and ask the account's owner through a channel you already trust. How bad is it, what can that account reach, and did anything succeed? Then decide one of three: false positive, investigate, or incident. And feed back: write the verdict, and fix a wrong rule. Write the note even for a false positive, because the next person starts from it.

Your verdicts give you precision, the share of alerts that were real. A rule that fired forty times with one real case needs tuning, a daily summary, or removal. And a rule that never fired isn't proven good until you test it.

In the exercise you type three wrong passwords for bob on your own lab, then the right one. Then you switch roles, read the four events as if an alert had fired, and write a triage note. The honest decision is false positive, because it was your own test. The code card turns a list of verdicts into precision per rule.

Then list the alerts your team receives today. Ask who reads each one, especially on a Saturday, and where past verdicts are kept. Nobody is an honest answer, so record it.

</details>
