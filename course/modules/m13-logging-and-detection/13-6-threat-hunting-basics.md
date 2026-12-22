# Lesson 13.6 · Threat hunting basics

**Covers:** what threat hunting is; a hypothesis, the data, the result and what to do with it; hunting for someone counting through ticket numbers in the lab's request log; turning a finding into a rule. **Does not cover:** writing and testing the rule itself ([Lesson 13.4](13-4-writing-detection-rules.md)); the attack models that suggest hypotheses ([Lesson 1.5](../m01-security-concepts/1-5-threats-and-attackers-kill-chain-attandck-and-the-diamond-model.md)); collecting evidence in an incident ([Lesson 15.5](../m15-incident-response/15-5-evidence-and-forensics-basics.md)).

## 1 · The idea

A smoke alarm waits. A night guard walks round, thinking "if someone got in, the cellar window is where", and goes to look. **Threat hunting** is the walk: you go looking in your logs for something that no alert has reported.

It is not scrolling until something looks odd. A hunt has four parts:

1. **Hypothesis:** one sentence that can be wrong. "Someone signed in is reading tickets by counting through their numbers."
2. **Data:** which log, which fields, what period. Write down if you do not have it.
3. **Result:** what you found, including "nothing, in these 14 days".
4. **Follow-up:** fix a hole, add a log field, or turn the question into a rule.

Where do hypotheses come from? A weakness you know ([Lesson 6.3](../m06-api-security/6-3-access-control-object-function-and-field-level.md): tickets were readable by number), an incident elsewhere, a threat model, or [MITRE ATT&CK](https://attack.mitre.org/).

A few starting hypotheses for a small service:

| Hypothesis | Data | Shape to look for |
|---|---|---|
| Someone guessed a password | sign-in events | many failures, then a success |
| A former colleague's account is still used | sign-ins and the staff list | a success for someone who left |
| A token is used from two places | API requests with account and source | one account, two addresses, minutes apart |
| Someone is taking data out | export events or flow records | far more bytes or rows than usual |

Pick one, and give it a time limit, for example an hour. A hunt that has no end is usually a question that is too wide. Write down what you looked at even if you stop early.

**Look for shapes, not single lines.** One request for ticket 3 is normal. One client asking for 1, 2, 3, 4, 5, 6 in a second is not. Count, group and compare with what is usual: distinct objects per account, refusals per source, first-time-seen addresses, activity at odd hours.

The lab's request log has the path, the status and the source:

```text
127.0.0.1 - - [22/Dec/2026 23:15:11] "GET /api/tickets/1 HTTP/1.1" 200 -
127.0.0.1 - - [22/Dec/2026 23:15:11] "GET /api/tickets/2 HTTP/1.1" 200 -
```

It has no account name. That is a result too: to hunt by user, the application must record ticket reads with `who`.

**Nothing found** is not proof of safety. It means these data, over this period, did not show this shape. Say exactly that.

**From hunt to rule.** If the shape is rare in normal use and worth acting on, write it as a rule: "one account is refused or reads more than N different tickets in 10 minutes". Test it on the sample that made you write it.

## 2 · Why it matters

- **Alerts only find what someone predicted.** A hunt looks for the rest.
- **It tests your logging.** A hunt that cannot be run shows which field is missing, before an incident does.
- **A written hunt can be repeated.** Run it again after the next release.

## 3 · Try it

Twenty-five minutes, on your own lab. You create the trace and then hunt for it.

1. Start the lab and save its request log to a new file:

```bash
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py 2> hunt.log
```

2. In a second terminal, sign in as alice and ask for tickets 1 to 6:

```bash
cd ~/security-practice/helpdesk-lab
curl -s -c jar.txt -d name=alice -d password=alice-practice-pw http://127.0.0.1:5050/login
for n in 1 2 3 4 5 6; do curl -s -b jar.txt -o /dev/null -w "%{http_code} " http://127.0.0.1:5050/api/tickets/$n; done; echo
```

3. Stop the lab. Hypothesis: one client asked for many different tickets. Count the distinct numbers, then the ones that were not found:

```bash
grep -oE 'GET /api/tickets/[0-9]+ HTTP' hunt.log | sort -u | wc -l
grep -E 'GET /api/tickets/[0-9]+ HTTP' hunt.log | grep -c ' 404 -'
```

4. Do the code card: hunt the same shape in a sample with account names.

5. Write the four parts of your hunt in a file named `hunt-01.md` in `~/security-practice/detections/`.

**What you should see:** (2) The sign-in, then six codes: `200 200 200 200 404 404` on a fresh lab, or `200 200 404 404 404 404` once Lesson 6.3 is fixed. (3) `6`, then `2` on a fresh lab or `4` on a fixed one. On the fresh lab, the two `200` answers for bob's tickets 3 and 4 are the worse finding: alice really read them. A refusal count alone would have undersold it. (4) The tests pass.

## 4 · On your service

Read-only, on logs you may read.

1. Write one hypothesis tied to a weakness or worry you know.
2. Name the data and the period, and check the data exists before you start.
3. Record the result, even "nothing found" or "cannot be answered".
4. Findings about a person are sensitive: tell the right owner privately, and if it looks real, start your incident process.

Questions to bring to the team: Which question could we not answer today? Who has an hour a month to hunt?

## 5 · Check yourself

1. How does hunting differ from alerting? **You go looking with a hypothesis, instead of waiting for a rule to fire.**
2. What makes a good hypothesis? **It names a behaviour, can be checked in data you have, and can turn out wrong.**
3. A hunt finds nothing. What may you claim? **Only that these data over this period did not show that shape.**
4. What can a hunt end in besides an incident? **A fixed hole, a new log field or a new detection rule.**

## 6 · Record note

In section 13 of your [Security record](../../kit/security-record.md), record one hunt: hypothesis, data, period, result and follow-up, marked decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- MITRE ATT&CK, a source of behaviours to hunt for: https://attack.mitre.org/

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A smoke alarm waits. A night guard walks round and checks the cellar window, because that's where someone would get in. Threat hunting is that walk. You look in your logs for something no alert has reported.

It isn't scrolling until something looks odd. A hunt has four parts. A hypothesis that can be wrong, like: someone signed in is reading tickets by counting through the numbers. The data: which log, which fields, what period. The result, even if it's nothing. And the follow-up: fix a hole, add a field, or make a rule.

Ideas come from a weakness you know, an incident elsewhere, your threat model or the attack catalogue from MITRE. For a small service, try these. Did someone guess a password, meaning many failures and then a success? Is the account of someone who left still in use? Is one account active from two addresses at once? Is far more data leaving than usual? Pick one and give it a time limit. Write down what you looked at even if you stop early.

Look for shapes, not single lines. One request for ticket three is normal. One client walking from one to six in a second isn't. Our lab's request log has path, status and source, but no account name. That's a finding too.

Count and compare with what's usual. Finding nothing doesn't prove safety. It means this data, for this period, didn't show this shape. If the shape is rare and worth acting on, turn it into a rule and test it on your sample.

In the exercise you save the request log, then ask for tickets one to six as alice. You count six different numbers. On a fresh lab two requests are not found, and on a fixed lab four are. The fresh lab holds the worse news: alice really read two of bob's tickets. Counting refusals alone would have missed that. The code card hunts the same shape in a sample with names, and you write your hunt down.

On your own logs, pick one worry, and check the data exists before you start. Record the result, even if the answer is that you can't tell. A finding about a person is sensitive, so tell the right owner privately, and if it looks real, start your incident process.

</details>
