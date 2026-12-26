# Lesson 13.4 · Writing detection rules

**Covers:** a detection rule as a question, a threshold, a time window and exceptions; writing it down as YAML; testing it with good and bad samples; a sliding window of failed sign-ins followed by a success. **Does not cover:** the attack behind the pattern ([Lesson 5.4](../m05-identity-and-access/5-4-credential-attacks-stuffing-spraying-pass-the-hash-and-replay.md)); limiting sign-in attempts ([Lesson 6.6](../m06-api-security/6-6-abuse-rate-limits-resource-limits-and-monitoring.md)); what to do when it fires ([Lesson 13.3](13-3-siem-alerts-and-triage.md)).

## 1 · The idea

A smoke detector is a rule in a box: if smoke stays above a level for a few seconds, sound. Somebody chose the level, the seconds, and what to do about the toaster.

A **detection rule** is the same thing for events. Write four parts before any query:

- **Question:** what would I want to know? "Did someone guess a password and get in?"
- **Threshold:** how much is too much? "Five or more failures on one account, then a success."
- **Window:** over how long? "Within 10 minutes."
- **Exception:** what looks the same and is fine? "Our own monitoring probe, from one known address."

A **sliding window** looks back from each new event over the last N seconds. Counting in fixed blocks, such as each hour, misses five failures split across two blocks.

Here is the rule as YAML, in a small layout made up for this course. [Sigma](https://github.com/SigmaHQ/sigma) is an open format for sharing rules that many tools can convert; the idea is the same.

```yaml
title: Failed sign-ins followed by a success
question: Did someone guess a password and get in?
source: helpdesk security events
group_by: who
count: { event: login.failure, at_least: 5 }
then: { event: login.success }
window_seconds: 600
exceptions:
  - source: 192.0.2.10
    reason: SAMPLE monitoring probe
    owner: SAMPLE name
    review_by: 2027-03-01
severity: high
first_action: Ask the account owner. If it was not them, end their sessions and reset the password.
```

`group_by` matters. Grouped by account, this finds guessing against one person. A **password spray**, one or two tries on many accounts, needs a second rule grouped by source.

**The rule depends on the log.** It reads the fields `event`, `who`, `time` and `source` by name. Write those names in the rule, and treat a change of log format as a change to every rule that reads it. `first_action` tells whoever is woken what to do, so the rule and its response are reviewed together.

**Exceptions** need a reason, an owner and a review date. Without them they pile up until the rule sees nothing. Excepting an address also means that an attacker using it is invisible.

**Test it both ways.** Keep a **bad sample** (events that must alert) and a **good sample** (similar events that must not). Run both when the rule or the log format changes. A rule that silently stopped matching because a field was renamed is a common false negative.

**Know what it misses.** Slow guessing, one try an hour, stays under any 10-minute window. A limit such as the one in Lesson 6.6 slows guessing; the rule tells you it happened.

## 2 · Why it matters

- **A rule without a test is a hope.** It may never have been able to fire.
- **Thresholds are trade-offs.** Lower catches more and interrupts more; [Lesson 1.6](../m01-security-concepts/1-6-teams-and-signals-blue-red-and-purple-true-and-false-positives.md) names them recall and precision.
- **Written rules can be reviewed.** A colleague can question a YAML file, not a query saved in one person's browser.

## 3 · Try it

Thirty minutes, on your own lab. You need [Lesson 13.1](13-1-what-to-log-for-security.md) done.

1. Save the YAML rule above as `~/security-practice/detections/failed-then-success.yml`, with `at_least: 3` so your samples stay under the lab's sign-in limit:

```bash
mkdir -p ~/security-practice/detections
```

2. Start the lab in one terminal with `.venv/bin/python app.py`. In a second, sign bob in first, which ends any run of failures left from earlier lessons. Then make the bad sample on bob and the good sample on alice:

```bash
curl -s -d name=bob -d password=bob-practice-pw http://127.0.0.1:5050/login
curl -s -o /dev/null -w "%{http_code}\n" -d name=bob -d password=wrong-1 http://127.0.0.1:5050/login
curl -s -o /dev/null -w "%{http_code}\n" -d name=bob -d password=wrong-2 http://127.0.0.1:5050/login
curl -s -o /dev/null -w "%{http_code}\n" -d name=bob -d password=wrong-3 http://127.0.0.1:5050/login
curl -s -d name=bob -d password=bob-practice-pw http://127.0.0.1:5050/login
curl -s -o /dev/null -w "%{http_code}\n" -d name=alice -d password=wrong-1 http://127.0.0.1:5050/login
curl -s -d name=alice -d password=alice-practice-pw http://127.0.0.1:5050/login
```

3. Stop the lab. Do the code card: write `detect`, the sliding window.

4. Copy your working `detect` function into `~/security-practice/detections/detect.py`, keeping its `from datetime import datetime` line. Then save this next to it as `run_rule.py`:

```python
import json
import sys
from pathlib import Path

from detect import detect

events = [json.loads(line.split(" security ", 1)[1])
          for line in Path(sys.argv[1]).read_text().splitlines() if " security {" in line]
for alert in detect(events, threshold=3, window=600):
    print(alert)
```

5. Run your rule on the lab's real events:

```bash
cd ~/security-practice/detections
~/security-practice/helpdesk-lab/.venv/bin/python run_rule.py ~/security-practice/helpdesk-lab/helpdesk.log
```

6. In `run_rule.py`, change `threshold=3` to `threshold=4` and run again. The script does not read the YAML file: the YAML is the written rule, the script has its own copy of the numbers, so change both when a rule changes.

**What you should see:** (2) `{"ok":true,"user":"bob"}`, three `401`, bob's success again, one `401`, then alice's success. (3) All tests pass. (5) A line for bob, for example `{'who': 'bob', 'source': '127.0.0.1', 'failures': 3, 'time': '2026-12-22T22:20:05Z'}`, and none for alice. Older events in your log that match, such as your test from Lesson 13.3, appear too. (6) The alert with 3 failures that you just made is gone: the same events, one number higher, and the rule misses them. That is a false negative you chose. Older runs of 4 or more still show.

## 4 · On your service

Read-only first.

1. Pick one question your team would hate to answer late.
2. Write the four parts and the YAML. Name the events it needs; if they are not logged, that is the first task.
3. Run it by hand over last week's logs. Count what it would have flagged and judge ten.
4. Agree the threshold, the exceptions and who receives it before it alerts anyone.

Questions to bring to the team: What known bad sample proves each of our rules still fires? Which exceptions have no owner?

## 5 · Check yourself

1. What are the four parts of a rule? **Question, threshold, window and exception.**
2. Why use a sliding window, not fixed hours? **A burst split across two blocks can stay under the threshold in both.**
3. What does an exception need? **A reason, an owner and a review date.**
4. Why keep a good sample as well as a bad one? **To show the rule stays quiet on normal behaviour that looks similar.**
5. Does a rule grouped by account find password spraying? **Not reliably; spraying needs counting by source across accounts.**

## 6 · Record note

In section 13 of your [Security record](../../kit/security-record.md), write your first rule's question, threshold, window, exceptions, owner and test samples, marked decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- Sigma, the open signature format for SIEM systems: https://github.com/SigmaHQ/sigma
- MITRE ATT&CK T1110, Brute Force: https://attack.mitre.org/techniques/T1110/

All text, code and examples in this lesson are original; the YAML layout is not Sigma syntax. roadmap.sh (Cyber Security, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A smoke detector is a rule in a box. Somebody chose how much smoke, for how many seconds, and what to do about the toaster.

A detection rule has four parts. A question: did someone guess a password and get in? A threshold: five or more failures on one account, then a success. A window: within ten minutes. And an exception: what looks the same but is fine, like our own monitoring probe.

The window slides. It looks back from each new event, so five failures can't hide by straddling two fixed hours.

Write the rule down as a small file that a colleague can question. Sigma is an open format for this, and the course uses a simpler layout of its own. Grouping matters. By account, you find guessing against one person. A password spray needs counting by source.

The rule depends on the log, because it reads fields by name. A change of log format is a change to the rule. Write the first action in the file too, so whoever gets the alert knows what to do.

Give every exception a reason, an owner and a review date, or they pile up until the rule sees nothing. An exception also hides anyone using that address. Then test both ways: a bad sample that must alert, and a good sample that must not. Run both when the rule or the log format changes.

And know what it misses. One try an hour stays under a ten minute window. A sign-in limit slows guessing, and the rule tells you it happened.

In the exercise you save the rule with a threshold of three, then make a bad sample on bob and a good one on alice. You write the sliding window as a small function, copy it to your practice folder and run it on the lab's real events. It flags bob and not alice. Raise the threshold to four and run it again: bob disappears. That's a false negative that you chose.

On your own service, start with one question you'd hate to answer late. Check that the events it needs are logged, and run it over last week before it alerts anyone. Judge ten of the things it would have flagged, and agree the threshold, the exceptions and who receives it.

</details>
