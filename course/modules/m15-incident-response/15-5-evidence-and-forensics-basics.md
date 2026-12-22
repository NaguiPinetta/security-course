# Lesson 15.5 · Evidence and forensics basics

**Covers:** what evidence is and the order of volatility; working copies and hashes with `shasum`; a chain-of-custody note; building one timeline in UTC from two logs; when to stop and call a specialist. **Does not cover:** disk and memory imaging tools, legal rules about admissible evidence, or writing the review ([Lesson 15.6](15-6-lessons-learned-and-a-tabletop-exercise.md)).

## 1 · The idea

After a break-in, nobody mops the floor before the footprints are photographed. The photos go in a sealed bag with a label: who took them, when, and who has held the bag since.

**Evidence** is any record that helps show what happened: logs, database files, configuration, messages, a screenshot. **Forensics** is collecting and examining it so that others can trust the result. You do not need to be a forensic examiner to avoid ruining the job.

**Order of volatility.** Some data disappears sooner than other data, so collect it in that order. RFC 3227, an old and still useful guide, lists it roughly like this: processor registers and cache; memory, running processes and network tables; temporary files; disks; remote logs; physical set-up and network layout; archives. In practice, for a small service: note what is running and connected before you restart, then save logs that rotate or expire, then copy disks and databases. Check how long your provider keeps each log. Some are gone in days.

**Copies and hashes.** Work on a copy, not the original. A **hash** is a short value calculated from a file's content. Change one character and the value changes. Record the hash when you collect, and anyone can later show that the file is the same one. A hash does not prove who made the file, or that the log was honest before you copied it. An intruder who controlled the server may have edited it. A second record kept elsewhere, such as logs shipped to another system, is stronger.

**Chain of custody** is the written history of an item: what it is, where it came from, who collected it and when, its hash, where it is stored, and every time it changed hands.

```
Item: helpdesk.log, application log of the practice lab
Collected: 2026-12-22 14:05 UTC, by (your name), with cp -p
SHA-256: (from SHA256SUMS)
Stored: ~/security-practice/ir/case-15-5/, this computer only
Handed to: (nobody yet)
```

**One timeline.** Logs disagree about format and time zone. Put every entry in **UTC**, one global clock, keep the source and line number beside it, and sort. A clock that is wrong shifts a whole source, so note how you know each clock is right. Entries in the same second may not be in true order.

Keep in the timeline only what a source says. "14:02:11 sign-in succeeded for carol" belongs. "The intruder stole the list" is a conclusion, and goes in your notes with its reasons.

**When to stop and call a specialist.** Stop and get help if personal or payment data may be involved, if legal action or an insurance claim is possible, if you cannot find how the intruder got in or they keep coming back, if files are being encrypted or a ransom is asked for, or if the systems are beyond your skills. Until help arrives, do not wipe, rebuild or "tidy". Isolating a machine from the network is usually safer than switching it off, which loses memory, though RFC 3227 warns that some attackers set traps that fire when the network goes. Follow the specialist or your runbook. Ask your legal contact before you share evidence outside the team.

## 2 · Why it matters

- **Evidence you changed is evidence you can't rely on.** Opening, editing or restarting can alter it.
- **Short retention deletes the story for you.** Saving a log is urgent even when analysis can wait.
- **A timeline turns many logs into one account** that others can check line by line.
- **Logs can hold secrets and personal data.** A case folder needs the same care as the system it came from.

## 3 · Try it

Twenty-five minutes, on your own lab files. It uses the `drill` folder of [Lesson 15.4](15-4-containment-eradication-and-recovery.md). If you skipped that, run its steps 1 and 2 first. The lab is stopped.

1. Make a case folder, copy the three files with their times kept (`-p`), and record their hashes:

```bash
mkdir -p ~/security-practice/ir/case-15-5
cd ~/security-practice/ir/case-15-5
cp -p ../drill/helpdesk.db ../drill/helpdesk.log ../drill/server.log .
shasum -a 256 helpdesk.db helpdesk.log server.log > SHA256SUMS
shasum -a 256 -c SHA256SUMS
```

2. In the same folder, write `custody.md` with one block per file, like the sample above. `date -u` prints the time in UTC.

3. Save this as `~/security-practice/ir/timeline.py`:

```python
"""Merge the lab's app log and the server's request lines into one timeline in UTC."""
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

APP = re.compile(r"^(\d{4}-\d\d-\d\d \d\d:\d\d:\d\d),\d+ (.*)")
WEB = re.compile(r'^\S+ - - \[(\d\d/\w{3}/\d{4} \d\d:\d\d:\d\d)\] "(.*)" (\d{3})')
COLOUR = re.compile(r"\x1b\[[0-9;]*m")  # the server colours some lines


def events(path):
    for number, line in enumerate(path.read_text(errors="replace").splitlines(), 1):
        line = COLOUR.sub("", line)
        if m := APP.match(line):
            when, what = datetime.strptime(m[1], "%Y-%m-%d %H:%M:%S"), m[2]
        elif m := WEB.match(line):
            when, what = datetime.strptime(m[1], "%d/%b/%Y %H:%M:%S"), f"{m[2]} -> {m[3]}"
        else:
            continue  # tracebacks and start-up messages have no time of their own
        # Both logs write this computer's local time. astimezone() converts it to UTC.
        yield when.astimezone(timezone.utc), f"{path.name}:{number}", what


found = [e for name in sys.argv[1:] for e in events(Path(name))]
for when, source, what in sorted(found, key=lambda e: e[0]):  # equal times keep their file order
    print(when.strftime("%Y-%m-%dT%H:%M:%SZ"), source.ljust(17), what)
```

4. Build the timeline and read it:

```bash
python3 ../timeline.py helpdesk.log server.log > timeline.txt
cat timeline.txt
```

5. Under the timeline in a file `notes.md`, write three conclusions and the line numbers that support each. Write one thing the logs cannot show.

6. See what a hash is for. Change a second copy and compare:

```bash
cp helpdesk.log working.log
echo "edited" >> working.log
shasum -a 256 helpdesk.log working.log
shasum -a 256 -c SHA256SUMS
```

7. Do the exercise below, which merges logs from different time zones.

**What you should see:** (1) Three lines ending `: OK`. (4) Lines such as `2026-12-22T14:02:11Z helpdesk.log:1    INFO login attempt name='carol'` and `... server.log:8      POST /login HTTP/1.1 -> 200`, with your own times and line numbers. If you did Lesson 13.1, security events appear too. On the shipped lab the app lines also show passwords: the case folder now holds secrets, so keep it private. The times end in `Z`, meaning UTC, and may differ from your wall clock. (5) For example: the user list was requested after a successful sign-in. The logs cannot show who sat at the keyboard. (6) The two hashes differ completely, and the three originals still say `OK`.

## 4 · On your service

Read-only. Copying real logs may copy personal data, so agree where copies may go before you make one.

1. List your log sources, the time zone of each, and how long each is kept.
2. Check that your servers synchronise their clocks.
3. Decide where case folders live and who may read them.
4. Write down who you would call as a specialist, and whether your insurer or provider requires a particular one.

Questions to bring to the team: Which log do we lose first? Are logs copied somewhere an admin of the server cannot edit? Who is allowed to collect evidence?

## 5 · Check yourself

1. What does the order of volatility tell you to do? **Collect the data that disappears soonest first, such as memory and short-lived logs.**
2. What does a matching hash prove? **That the file has not changed since the hash was recorded, not that it was true before that.**
3. What goes in a chain-of-custody note? **What the item is, its source, who collected it and when, its hash, where it is and who has had it.**
4. Why convert every time to UTC? **So entries from sources in different time zones sort into one true order.**
5. Name two reasons to call a specialist. **Personal or payment data may be involved, legal action is possible, the intruder returns, ransomware, or the system is beyond your skills.**

## 6 · Record note

In section 15 of your [Security record](../../kit/security-record.md), write your log sources with their time zones and retention, where case folders live, and whom you call for forensics. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- RFC 3227, Guidelines for Evidence Collection and Archiving (2002): https://www.rfc-editor.org/rfc/rfc3227 (checked 2026-12-22).
- NIST SP 800-61 Rev. 3: https://csrc.nist.gov/pubs/sp/800/61/r3/final
- Python documentation, `datetime`: https://docs.python.org/3/library/datetime.html

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

After a break in, nobody mops the floor before the footprints are photographed. The photos get a label: who took them, when, and who has held them since. The same care applies to computers.

Evidence is any record that helps show what happened. Forensics is collecting and examining it so that others can trust the result. You do not need to be an expert to avoid ruining it.

Some data disappears sooner than other data, so collect in that order. Memory, processes and network tables go first, then temporary files, then disks and remote logs, and archives last. For a small service, note what is running before you restart, then save logs that expire. Some logs at a provider are gone in days.

Work on copies. A hash is a short value calculated from a file. Change one character and it changes. Record it when you collect, and anyone can later check that the file is the same one. It does not prove the log was honest before you copied it. A chain of custody note records what the item is, who collected it and when, its hash, and who has had it. Then comes the timeline. Logs disagree about format and time zone, so convert every entry to universal time, keep its source beside it, and sort. A wrong clock shifts a whole source, and entries in the same second may not be in true order.

In the lab you copy the database and two logs, keeping their times, and write their hashes to a file. Then a short script puts both logs into one timeline in universal time, with each line's source and number. Write conclusions separately, with the lines that support them. The logs show the user list was requested after a sign in. They cannot show who sat at the keyboard. Then you edit a second copy and watch its hash change.

Stop and call a specialist if personal or payment data may be involved, if legal action is possible, if the intruder keeps coming back, if a ransom is asked for, or if the system is beyond you. Until then, do not wipe or rebuild. Taking a machine off the network is usually safer than switching it off, which loses memory. Ask your legal contact before you share evidence outside the team.

On your service, list every log, its time zone and how long it is kept. Decide where case folders live and who may read them, because logs can hold secrets and personal data.

</details>
