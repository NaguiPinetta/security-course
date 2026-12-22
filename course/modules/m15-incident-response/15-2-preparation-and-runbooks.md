# Lesson 15.2 · Preparation and runbooks

**Covers:** what to have ready before an incident: contacts, access, decision rights, an out-of-band channel, legal and notification duties, and backups that were restored; the incident runbook from the course kit, with a restore test on your own lab. **Does not cover:** how to write a runbook for one alert (the Production course, [Lesson 15.2](https://naguipinetta.github.io/production-course/learn/modules/m15-on-call-and-incidents/15-2-runbooks)), database backups and restore drills in depth (the Working with data course, [Lesson 12.3](https://naguipinetta.github.io/data-course/learn/modules/m12-backups-and-replication/12-3-the-restore-drill)), cluster recovery (the Production course, [Lesson 16.3](https://naguipinetta.github.io/production-course/learn/modules/m16-cluster-operations/16-3-backup-and-disaster-recovery)) or legal advice.

## 1 · The idea

A theatre keeps its exit map on the wall, not in the manager's head. It names the doors, who opens them and where people meet. Nobody reads it for pleasure. It exists so that a frightened person can follow it.

An **incident runbook** is that map for your service: a short document that says who does what, who to call, and what to do first. It is prepared on a quiet day, because on a bad day people forget things. Six things belong in it, or next to it.

**Contacts.** Names and phone numbers for the lead, a deputy, the owner of the service, the hosting provider's support, a legal contact and an outside specialist. Write how to reach each one out of working hours.

**Access.** Who can reach the logs, the hosting console, the database, the secret store and the domain settings. An **emergency account**, sometimes called break-glass, is a rarely used account with high rights, kept for the day normal sign-in fails. Store its credentials safely, alert when it is used, and test it.

**Decision rights.** Some actions hurt users: taking the service offline, revoking every session, blocking a country. Write who may decide each, and who decides if that person cannot be reached. Without this, the team waits.

**An out-of-band channel.** **Out-of-band** means a way to talk that does not depend on the systems that may be compromised. If someone is reading your company chat, do not plan the response there. A phone bridge or a separate messaging group works. Set it up before you need it, and write how to join.

**Legal and notification duties.** Laws and contracts may require you to tell a regulator, customers or a partner, sometimes within a fixed time. Which duties apply depends on where you work, what data you hold and what you have signed. This course gives no legal advice. Ask your legal contact now, and write their answer into the runbook, including who starts that clock.

**Backups that were restored.** A backup is a copy. Until you have restored it, you do not know that it is complete, readable or recent enough. Write down the last restore date, how long it took and how much data would be lost. Keep at least one copy where an intruder with your normal access cannot change it.

Here is the shape of the runbook in the [kit](../../kit/incident-runbook.md). The headings are fixed so that a person can find a section fast:

```
# Incident runbook
## Roles
## Contacts
## Preparation
## Identification
## Containment
## Eradication
## Recovery
## Lessons learned
```

Keep a copy that can be read when the service and your sign-in system are down: on paper, or on a phone. A runbook stored only inside the system that failed is not available.

## 2 · Why it matters

- **Time is lost on access, not on analysis.** "Who has the DNS password?" is a bad first question at night.
- **An untested backup is a hope.** You find a broken one when you can least afford it.
- **A compromised channel tells the intruder your plan.**
- **A runbook goes stale.** People leave and systems move. It needs an owner and a review date.

## 3 · Try it

Twenty-five minutes, on your own lab on `127.0.0.1`. You restore a backup and prove it works, then start your runbook.

1. In the first terminal, start the lab on a database of its own. If `restore` exists already, pick another folder name:

```bash
mkdir -p ~/security-practice/ir/restore
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py --db ~/security-practice/ir/restore/live.db
```

2. In the second terminal, sign in and add a comment, so there is something to lose. `TOKEN` is the form token of [Lesson 7.5](../m07-secure-coding-injection-and-the-browser/7-5-cross-site-request-forgery-csrf.md); on an unfixed lab it is empty and the server ignores it:

```bash
cd ~/security-practice/ir/restore
curl -s -c jar.txt -d name=alice -d password=alice-practice-pw http://127.0.0.1:5050/login
TOKEN=$(curl -s -c jar.txt -b jar.txt http://127.0.0.1:5050/ | grep -o 'name="csrf_token" value="[^"]*"' | head -1 | cut -d'"' -f4)
curl -s -b jar.txt -d "csrf_token=$TOKEN" -d body=before-backup -o /dev/null -w "%{http_code}\n" http://127.0.0.1:5050/tickets/1/comments
```

3. Take a backup while the lab runs. SQLite's backup function makes a consistent copy:

```bash
python3 -c 'import sqlite3; a=sqlite3.connect("live.db"); b=sqlite3.connect("backup.db"); a.backup(b); print("backup written")'
```

4. Stop the lab (Ctrl+C). Restore the backup into a new file and inspect it. Never restore over the only copy:

```bash
python3 -c 'import sqlite3; a=sqlite3.connect("backup.db"); b=sqlite3.connect("restored.db"); a.backup(b); print("restored")'
python3 -c 'import sqlite3; d=sqlite3.connect("restored.db"); print(d.execute("PRAGMA integrity_check").fetchone()[0]); [print(t, d.execute(f"SELECT count(*) FROM {t}").fetchone()[0]) for t in ("users","tickets","comments")]'
```

5. A count is not a working service. In the first terminal, start the lab on the restored file:

```bash
.venv/bin/python app.py --db ~/security-practice/ir/restore/restored.db
```

6. In the second terminal, sign in and look for the comment. Then stop the lab:

```bash
curl -s -c jar.txt -d name=alice -d password=alice-practice-pw http://127.0.0.1:5050/login
curl -s -b jar.txt http://127.0.0.1:5050/tickets/1 | grep before-backup
```

7. Copy the runbook into your practice folder and fill it in for the lab. Use role names and `example.com` addresses, and add your restore result under Preparation:

```bash
cp ~/security-course/course/kit/files/docs/security/incident-runbook.md ~/security-practice/ir/incident-runbook.md
```

8. Paste it into the check card below.

**What you should see:** (2) The sign-in answer, then `302`. (3) `backup written`. (4) `restored`, then `ok`, `users 3`, `tickets 4` and `comments 1`. If you did Lesson 13.5 there is one more ticket, the canary. (6) The sign-in answer, then a line holding `before-backup`. (8) Eight "Has ..." lines, one per heading.

## 4 · On your service

Read-only first. A restore test on real data goes to a separate place, and you agree it with your team first.

1. Fill the Contacts and Roles tables of the runbook for your service.
2. List the access each responder needs, and check that each person can sign in today.
3. Ask when a backup was last restored, how long it took, and who did it.
4. Ask your legal contact which notification duties apply, and who decides to notify.
5. Pick the out-of-band channel and send one test message.

Questions to bring to the team: Where is the runbook when the service is down? Who reviews it, and how often? Can an intruder with an admin account delete the backups?

## 5 · Check yourself

1. Why is a backup without a restore test not enough? **You don't know that it is complete, readable or recent enough until you have restored it.**
2. What is an out-of-band channel for? **To talk about the incident without using systems the intruder may be reading.**
3. What should decision rights cover? **Who may take costly actions, and who decides when that person cannot be reached.**
4. Where do notification deadlines come from? **Laws and contracts that apply to you; ask your legal contact and write the answer down.**
5. Where should the runbook live? **Somewhere you can read it when the service and normal sign-in are down, with an owner and a review date.**

## 6 · Record note

In section 15 of your [Security record](../../kit/security-record.md), write where the runbook lives, the out-of-band channel, the date of the last restore test with its duration, and who your legal contact is. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- NIST SP 800-61 Rev. 3, on roles, policies and procedures: https://csrc.nist.gov/pubs/sp/800/61/r3/final (checked 2026-12-22).
- Python documentation, `sqlite3`, `Connection.backup`: https://docs.python.org/3/library/sqlite3.html

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A theatre keeps its exit map on the wall, not in the manager's head. An incident runbook is that map for your service. It says who does what, who to call and what to do first, and you write it on a quiet day. On a bad day people forget things, and time is usually lost on access and phone numbers rather than on clever analysis.

Six things belong in it, or next to it. Contacts, with a way to reach each one out of hours. Access: who can reach the logs, the console, the database and the secret store, plus a tested emergency account. Decision rights: who may take the service offline, and who decides if that person is away. An out of band channel, meaning a way to talk that does not depend on systems an intruder may be reading. Legal and notification duties, which depend on where you work and what you signed, so ask your legal contact and write the answer down. This course gives no legal advice. And backups that were restored.

That last one deserves a test. A backup is only a copy until you have restored it. In the lab, you add a comment, take a backup while the service runs, restore it into a new file, check its integrity and count the rows. Then you start the lab on the restored file, sign in and find your comment. A count alone is not a working service. Never restore over your only copy. Keep at least one backup where an intruder with your normal access cannot change it, and write down the date of the last restore, how long it took and how much data would be lost.

The kit holds a runbook with fixed headings: roles, contacts, preparation, identification, containment, eradication, recovery and lessons learned. Copy it, fill it in, and paste it into the check card, which looks for all eight.

Keep a copy you can read when the service and your sign in system are down. Give it an owner and a review date, because people leave and systems move.

On your service, check that each responder can sign in today, ask when a backup was last restored and how long it took, and send one test message on the spare channel. Restore tests on real data go to a separate place, agreed with your team first. Then ask where the runbook is when the service is down.

</details>
