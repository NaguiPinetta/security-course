# Lesson 15.3 · Identification and classification

**Covers:** how to decide whether something is an incident; three severity levels and what each one starts; the first ten minutes; the first questions to ask and where the answers are; classifying events by written rules. **Does not cover:** what to log and how alerts are made ([Module 13](../m13-logging-and-detection/README.md)), containment ([Lesson 15.4](15-4-containment-eradication-and-recovery.md)) or keeping copies as evidence ([Lesson 15.5](15-5-evidence-and-forensics-basics.md)).

## 1 · The idea

A nurse at the door of a busy clinic does not treat anyone. They ask a few fixed questions and decide who is seen now, who is seen today and who can wait. They may be wrong, so they look again when something changes.

**Identification** is deciding that something is, or may be, an incident. **Classification** is giving it a level, so that the right people move at the right speed. This course uses three levels. Your team may use others; what matters is that they are written down.

| Level | Meaning, for example | What it starts |
|---|---|---|
| SEV1 | confirmed misuse of an admin account or of personal data, or the service is down | lead and decision maker now, day or night |
| SEV2 | confirmed misuse of an ordinary account, or a live secret exposed with no sign of use yet | lead today, work starts at once |
| SEV3 | suspicious, not confirmed | one person investigates, with a time to report back |
| event | nothing suspicious | nothing beyond normal logging |

Two rules keep the levels honest. **When a fact that matters is unknown, take the higher level** and lower it when you know. And **changing the level is normal**. Write the time and the reason each time.

**The first ten minutes.** Resist the urge to fix.

1. Write the time and what you were told, in the words used.
2. Declare a level, even a provisional one, and say who is lead.
3. Open the out-of-band channel if the normal one might be exposed.
4. Ask the questions below.
5. Protect the evidence: do not delete, restart or rebuild anything yet.

The exception is harm that is happening now, such as data leaving. Then contain first and note what you lost by doing it.

**The first questions.**

- What exactly was seen, by whom, and when?
- Is it still happening?
- Which account, system or secret is involved, and what can it reach?
- Is personal or customer data within reach?
- What changed recently: a deployment, a new user, a new key?
- What do we know, and what are we only guessing?

The last question matters most. "The admin signed in from a new place" is a fact if a log says so. "The admin was hacked" is a guess.

**Answering from logs.** In the lab you have two sources. The application's `helpdesk.log` records sign-in attempts by name. The web server's output records the time, the path and the status code. Neither says which account read a page. A source address helps on a real service; in the lab every request comes from `127.0.0.1`, so it tells you nothing. Say what your logs cannot answer. That gap is a finding, and [Lesson 13.1](../m13-logging-and-detection/13-1-what-to-log-for-security.md) is where you close it.

**Rules you can test.** Severity decided by mood is decided differently at three in the morning. Writing the table as code is one way to find the holes in it: what happens when you don't know whether data was involved? The exercise below does that.

## 2 · Why it matters

- **Too low wastes the hours that count.** Nobody is woken and the intruder keeps working.
- **Too high, too often, teaches people to ignore you.** A level must mean something.
- **A written level ends the debate.** People act on "SEV2" without arguing about "serious".
- **Facts separated from guesses stop rumours becoming the story.**

## 3 · Try it

Twenty minutes, on your own lab on `127.0.0.1`, under the [rules of engagement](../m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md). You play both the guesser and the responder.

1. In the first terminal, start the lab on a new database:

```bash
mkdir -p ~/security-practice/ir/triage
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py --db ~/security-practice/ir/triage/helpdesk.db 2>&1 | tee -a ~/security-practice/ir/triage/server.log
```

2. In the second terminal, send four wrong passwords for the admin, then the right one, then list the users. Stop at four: with the [Lesson 6.6](../m06-api-security/6-6-abuse-rate-limits-resource-limits-and-monitoring.md) fix, a sixth try is blocked:

```bash
cd ~/security-practice/ir/triage
for i in 1 2 3 4; do curl -s -o /dev/null -w "%{http_code} " -d name=carol -d password=guess-$i http://127.0.0.1:5050/login; done; echo
curl -s -c stranger.txt -d name=carol -d password=carol-practice-pw http://127.0.0.1:5050/login
curl -s -b stranger.txt http://127.0.0.1:5050/api/admin/users
```

3. Now you are the responder. Collect the facts:

```bash
grep -c "login attempt name=.*carol" helpdesk.log
grep "HTTP/1.1" server.log
```

4. Create `~/security-practice/ir/triage/first-ten.md`. Write the time, the lead, a level with its reason, and answers to the six first questions. Put "known" or "guess" after each answer.

5. Stop the lab, then do the exercise below.

**What you should see:** (2) `401 401 401 401`, then carol's sign-in and three users. (3) `5`. The request lines show four `401` and one `200` for `POST /login`, then a `200` for `/api/admin/users`. They are coloured on screen and may show odd characters in an editor. If you did Lesson 13.1, `helpdesk.log` also has security lines that say success or failure. (4) A level of SEV3 if you can't tell whether carol did this, and SEV1 once carol says they did not, because the account is an admin.

## 4 · On your service

1. Write your own level table with one real example per level from your service. Agree it with your team first.
2. For each of the six questions, write where the answer would come from: which log, which dashboard, which person.
3. Mark the questions nobody can answer today. Those are your logging gaps.
4. Time yourself: how long until you can list the recent sign-ins of one account?

Questions to bring to the team: Who can declare SEV1 alone? What do we do with a report from outside? Which alert would have told us about four wrong passwords and a success?

## 5 · Check yourself

1. What is the first thing to do in the first ten minutes? **Write the time and what was reported, in the words used, then declare a level and a lead.**
2. What level do you choose when you don't know whether personal data was reached? **The higher one, and lower it when you find out.**
3. Why not restart the server at once? **A restart can destroy evidence, such as memory and temporary files, before you have looked.**
4. When would you contain before collecting facts? **When harm is happening now, such as data leaving; note what evidence the action cost.**
5. Why separate facts from guesses? **Decisions and messages built on a guess may send the team the wrong way.**

## 6 · Record note

In section 15 of your [Security record](../../kit/security-record.md), write your severity levels, one example of each, and the questions your logs cannot answer yet. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- NIST SP 800-61 Rev. 3, on prioritising incidents and estimating severity: https://csrc.nist.gov/pubs/sp/800/61/r3/final (checked 2026-12-22).
- The three levels in this lesson are the course's own. FIRST publishes service frameworks for response teams, for further reading: https://www.first.org/standards/frameworks/

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A nurse at the door of a busy clinic does not treat anyone. They ask a few fixed questions, decide who is seen now, and look again when something changes. They may be wrong, which is why they look again.

Identification is deciding that something is, or may be, an incident. Classification gives it a level, so the right people move at the right speed. This course uses three. Severity one is confirmed misuse of an admin account or personal data, or the service is down, and it wakes people. Severity two is confirmed misuse of an ordinary account, or a live secret exposed with no sign of use yet. Severity three is suspicious and not confirmed. Everything else is an event. Your team may use other levels. What matters is that they are written down, because too low wastes the hours that count, and too high teaches people to ignore you.

Two rules keep this honest. When a fact that matters is unknown, take the higher level and lower it later. And changing the level is normal, so write the time and the reason.

In the first ten minutes, do not rush to fix. Write the time and what you were told. Declare a level and a lead. Open the spare channel if the normal one may be exposed. Ask what was seen, whether it is still happening, what the account can reach, whether personal data is in reach, what changed, and which answers are guesses. A sign in from a new place is a fact if a log says so. That the admin was hacked is a guess. Keep the evidence. The exception is harm happening now, which you contain at once.

In the lab, you send four wrong passwords for the admin, then the right one, then list the users. The application log has five attempts for that name. The server output shows four refusals, one success and then the list. Neither says who was at the keyboard. So it stays severity three until the admin says it was not them, and then it becomes severity one. The exercise then turns the table into code, which shows where it has holes, such as what to do when nobody knows whether personal data was involved.

On your service, write your own table with real examples, and mark the questions your logs cannot answer. Those are your logging gaps, and module thirteen is where you close them. Then time yourself listing the recent sign ins of one account.

</details>
