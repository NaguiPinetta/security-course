# Lesson 9.5 · A leaked-secret drill

**Covers:** the order of work when a secret has leaked; running a timed drill on `secrets-lab` with a stand-in provider on your own computer; revoking, replacing, checking a sample access log for use, cleaning up and recording; writing a drill note. **Does not cover:** the drill on a Kubernetes service (the Running services in production course, [Lesson 12.5](https://naguipinetta.github.io/production-course/learn/modules/m12-secrets/12-5-rotation-and-the-leaked-secret-drill)), a full incident runbook ([Lesson 15.2](../m15-incident-response/15-2-preparation-and-runbooks.md)) or keeping evidence for an investigation ([Lesson 15.5](../m15-incident-response/15-5-evidence-and-forensics-basics.md)).

## 1 · The idea

A fire drill is run when there is no fire. It finds the locked exit while finding it is cheap. A **leaked-secret drill** does the same for the day a key appears where it should not.

The work has five steps, and the order matters.

1. **Revoke.** Make the leaked value stop working. While it works, everything else you do is slow motion. If revoking would stop the service, issue the new value first and revoke straight after.
2. **Replace.** Give the service a new value and confirm that it works.
3. **Check for use.** Read the logs of the system that accepted the value, from the time it was exposed until it was revoked. Look for places, times or actions that are not yours.
4. **Clean up.** Remove the value from the code, and from the other places it was written. This comes after revoking, because it changes nothing for someone who has a copy.
5. **Record.** Write what leaked, where, when, what you did, what you found and what will stop a repeat. Never the value.

Two points make step 3 honest. You can only say "no sign of use in the logs we have": logs may be missing, short or silent about the action. And if you find use that is not yours, this is now an incident (Module 15): keep the logs and tell the person who handles incidents, before you tidy anything.

**The stand-in.** `secrets-lab` has no real provider, so the drill makes one: a short script that keeps a list of accepted key hashes. It can adopt the leaked key, test a key file, revoke a key and issue a new one. It also writes a **sample** access log, with invented lines and addresses reserved for documentation. It is a model for practice, not a security product.

**Timing.** Note the time when you start and when you finish. The first number you want to know is how long it took until the old value was refused.

## 2 · Why it matters

- **The slow part is usually finding out who can revoke.** A drill finds that on a quiet day.
- **Cleaning first wastes the worst minutes.** The key still works while you edit commits.
- **A written record answers the questions that come later**: since when, who saw it, was it used.
- **A drill on fakes has limits.** It will not find your provider's permissions. Do a tabletop for your real service too.

## 3 · Try it

Thirty minutes. Everything here is fake and local.

1. Start from a fresh copy. If you did Lesson 9.2, rename that folder first, which keeps your work:

```bash
mv ~/security-practice/secrets-lab ~/security-practice/secrets-lab-9-2
node ~/security-course/practice/setup.mjs secrets-lab
```

2. Make the stand-in provider outside the repository:

```bash
mkdir -p ~/security-practice/drill-provider
cd ~/security-practice/drill-provider
cat > provider.py <<'PY'
import hashlib, json, os, re, secrets, sys
from pathlib import Path

HERE = Path(__file__).parent
STORE = HERE / "accepted.json"
ids = json.loads(STORE.read_text()) if STORE.exists() else []

def key_id(value):
    return hashlib.sha256(value.encode()).hexdigest()[:12]

def write_key(name, value):
    fd = os.open(HERE / name, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    os.write(fd, value.encode())
    os.close(fd)

command = sys.argv[1]
if command == "adopt":  # the leaked key, as someone who copied the file has it
    value = re.search(r'MAIL_API_KEY = "([^"]+)"', sys.stdin.read()).group(1)
    write_key("leaked.key", value)
    ids.append(key_id(value))
    lines = [("08:00:11", "192.0.2.10"), ("09:00:09", "192.0.2.10"), ("09:41:52", "203.0.113.77")]
    (HERE / "access.log").write_text("".join(f"2026-12-22T{t}Z key={ids[-1]} src={ip} action=send\n" for t, ip in lines))
    print("leaked key id:", ids[-1])
elif command == "issue":
    value = secrets.token_urlsafe(32)
    write_key(sys.argv[2], value)
    ids.append(key_id(value))
    print("new key id:", ids[-1])
elif command == "revoke":
    ids.remove(sys.argv[2])
    print("revoked", sys.argv[2])
elif command == "try":
    print("accepted" if key_id((HERE / sys.argv[2]).read_text()) in ids else "refused")
STORE.write_text(json.dumps(ids))
PY
```

3. **Start the clock.** Write down the time (`date +%H:%M`). The leak: someone outside the team has a copy of `settings.py`. Register that copy, and confirm the threat:

```bash
git -C ../secrets-lab show HEAD:settings.py | python3 provider.py adopt
python3 provider.py try leaked.key
```

4. Start `drill-note.md` in the repository (step 9 lists its headings). Then **revoke**, using the key ID from step 3, and test the old key again:

```bash
python3 provider.py revoke <leaked key id>
python3 provider.py try leaked.key
```

5. **Replace**, and test the new key:

```bash
python3 provider.py issue mail.key
python3 provider.py try mail.key
```

6. **Check for use.** Your service sends from `192.0.2.10`. Read the sample log:

```bash
cat access.log
```

7. **Clean up.** In `~/security-practice/secrets-lab/settings.py`, delete the comment and the `MAIL_API_KEY` line, and add `import os` and `MAIL_API_KEY = os.environ["MAIL_API_KEY"]` at the top, as in Lesson 9.2. Then check that the program refuses to start without the key, works with it, and commit:

```bash
cd ~/security-practice/secrets-lab
python3 -B -c 'import settings'
MAIL_API_KEY="$(cat ../drill-provider/mail.key)" python3 -B -c 'import settings; print("loaded")'
git commit -am "Read the mail key from the environment"
```

8. The history still holds the old key, and the token from `notify.py`. Note both in your record. Adding their fingerprints to `.gitleaksignore`, with a reason, is Lesson 9.2's step 6.
9. **Record.** Finish `drill-note.md`, with a title line and these headings. Under Timeline, write the start and end times as `HH:MM`:

```markdown
# Drill: mail key leaked in settings.py

## Timeline
## Revoke
## Replace
## Check for use
## Clean up
## Record
```

10. Check and commit:

```bash
node ~/security-course/practice/check.mjs 9.5
git add drill-note.md
git commit -m "Record the leaked-key drill"
```

**What you should see:** (3) `leaked key id:` and 12 characters, then `accepted`: the copy works, and nothing you have done to files would change that. (4) `revoked` with the same ID, then `refused`. (5) `new key id:` with a different ID, then `accepted`. (6) Three lines. Two come from `192.0.2.10`. The third, at 09:41:52, comes from `203.0.113.77`, which is not yours. At work this would now be an incident; write it under "Check for use". (7) The first command ends with `KeyError: 'MAIL_API_KEY'`, the second prints `loaded`, and Git records one commit. (10) `4 of 4 checks pass.`, then a commit.

## 4 · On your service

Do this on paper. Do not revoke a real secret for practice without agreement.

1. Pick the secret whose leak would hurt most.
2. Write who can revoke it, where, and how you would know it worked.
3. Find the log that would show its use, and how far back it goes.
4. Name who is told, and who decides that it is an incident.

Questions to bring to the team: Could someone who joined last week run this? Who covers when the owner is away?

## 5 · Check yourself

1. Why revoke before cleaning the code? **The copy keeps working until the value is refused; editing files changes nothing for it.**
2. What can a log check prove? **Only that the logs you have show use or no sign of it, not that there was none.**
3. You find a use that is not yours. What now? **Treat it as an incident: keep the logs and tell the person who handles incidents.**
4. Why write the key ID and not the key? **The note is shared and kept, so it must not become another leak.**
5. What is the first time worth measuring? **From the start until the old value is refused.**

## 6 · Record note

In section 9 of your [Security record](../../kit/security-record.md), write the drill date, how long it took until the old value was refused, and the one step that was hardest. Mark open items with a name.

<details>

<summary>Sources and further reading</summary>

- NIST SP 800-61 Rev. 3, Incident Response Recommendations: https://csrc.nist.gov/pubs/sp/800/61/r3/final
- GitHub Docs, Removing sensitive data from a repository: https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository
- RFC 5737, address blocks reserved for documentation: https://www.rfc-editor.org/rfc/rfc5737

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A fire drill runs when there is no fire. It finds the locked exit while that is cheap. A leaked-secret drill does the same for keys.

There are five steps, in this order. Revoke, so the leaked value stops working. Replace, so the service has a new one. Check for use, in the logs of the system that accepted it. Clean up the code. Record what happened, without the value. If revoking would stop the service, issue the new value first and revoke straight after.

Our practice repository has no real provider, so you write a small stand-in that keeps a list of accepted key hashes, and a sample access log. Everything is fake and on your computer.

Start the clock. Someone has a copy of the settings file. You register that copy, and the provider accepts it. Deleting the file would not change that.

Revoke it, and the same copy is refused. Issue a new key into a file only you can read, and confirm it is accepted.

Now read the log. Two sends come from your service's address. A third comes from an address that is not yours. At work, that turns a leak into an incident: keep the logs and tell whoever handles incidents. And if you had found nothing, the honest answer would be no sign of use in the logs we have.

Cleaning first would waste the worst minutes, because the key keeps working while you edit commits.

Then clean up. The code reads the key from the environment. Without it the program stops with an error, and with it the program loads. The old value stays in the history, which is why revoking came first.

Finish the drill note with a timeline, one heading for each step, and the end time. The check looks for those headings and for a clean files scan.

Note the time when you start and when you finish. The first number you want is how long it took until the old value was refused. Write it, with the drill date and the hardest step, in your security record.

At work, do it on paper first. Who can revoke the secret that would hurt most? Which log shows its use, and how far back? Who decides it is an incident? Could someone who joined last week run it?

</details>
