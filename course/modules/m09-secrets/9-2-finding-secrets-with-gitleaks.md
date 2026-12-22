# Lesson 9.2 · Finding secrets with gitleaks

**Covers:** how a secret scanner decides what looks like a secret; scanning files and scanning history; reading a gitleaks report without printing the values; fingerprints; handling a finding by revoking it; narrow exceptions in `.gitleaksignore` and `.gitleaks.toml` with a reason; a pre-commit hook that stops a new secret; why rewriting history is no substitute for revoking. **Does not cover:** how hooks work and how a team shares them (the Git and GitHub course, [Lesson 10.3](https://naguipinetta.github.io/git-github-course/learn/modules/m10-tags-releases-and-hooks/10-3-git-hooks-what-why-client-and-server) and [Lesson 10.4](https://naguipinetta.github.io/git-github-course/learn/modules/m10-tags-releases-and-hooks/10-4-pre-commit-and-commit-msg-hooks)), how to rewrite history ([Lesson 9.7](https://naguipinetta.github.io/git-github-course/learn/modules/m09-history-undo-and-rewriting/9-7-rewriting-shared-history-and-pushing-with-force) of the same course) or scanning in CI ([Lesson 11.4](../m11-ci-security-gates/11-4-dependency-secret-and-image-scanning-in-ci.md)).

## 1 · The idea

A customs dog does not open every suitcase. It reacts to smells it was trained on, and sometimes to a sausage. A **secret scanner** is the same. It reads text and reports strings that look like secrets.

**gitleaks** is the scanner this course pins, at version 8.30.1. It has two kinds of evidence. **Known shapes**: many providers give their keys a fixed prefix and length, so one rule matches them well. **Guesses**: a variable named like a key, assigned a long random-looking string. "Random-looking" is measured as **entropy**, a score of how unpredictable the characters are. Guesses catch more and are wrong more often.

It can read two different things:

- `gitleaks dir` reads the **files** as they are now.
- `gitleaks git` reads the **history**: the lines that each commit added.

The difference matters. `secrets-lab`, a small practice repository that the course generates, once had a token in `notify.py`. A later commit removed it. A files scan sees nothing there. A history scan still finds it, because Git keeps every version, and so does every clone.

A finding looks like this, with `--redact` so that the value is not printed again:

```text
RuleID:      github-pat
File:        notify.py
Line:        2
Commit:      <40 characters, different in your copy>
Fingerprint: <commit>:notify.py:github-pat:2
```

The **fingerprint** names one finding: commit, file, rule and line. It contains no secret, so it is safe to write down.

**What to do with a finding.** Decide which of two things it is.

A **real secret** is revoked first, at the system that accepts it. **Revoking** means making the value stop working. Then you replace it, check whether it was used, remove it from the code and record the finding. A value that was committed is treated as leaked, even in a private repository: you do not control every copy.

A **false positive** is a string that is not a secret. Silence that one thing, and say why.

**Exceptions, from narrow to broad.** An entry in `.gitleaksignore` is one fingerprint, so it silences one finding in one commit. Lines that start with `#` are comments, and that is where the reason goes:

```text
# 2026-12-22 alice: GitHub token in notify.py, revoked
<commit>:notify.py:github-pat:2
```

When the same harmless string will keep appearing, `.gitleaks.toml` can hold an **allowlist**. Keep the default rules, and name both the rule and the path:

```toml
# Keep every default rule.
[extend]
useDefault = true

# docs/demo-request.txt holds a made-up value that shows the request format. Owner: alice. Review: 2027-06.
[[allowlists]]
targetRules = ["generic-api-key"]
paths = ['''^docs/demo-request\.txt$''']
```

A path such as `.*`, or a whole rule switched off, silences the next real leak too. A `gitleaks:allow` comment on the line also works, and it is easy to add without review, so search for it in code review.

**Rewriting history does not replace revoking.** You can rewrite commits so that the value is gone from your repository. Clones, forks, build caches and anyone who already copied it keep it. The key still works until you revoke it. Rewrite if you want the history clean, after revoking, and agree it with the team.

**Stopping the next one.** A **pre-commit hook** is a script that Git runs before it records a commit; a non-zero exit stops the commit. It runs on the developer's computer and can be skipped with `--no-verify`, so it is a seat belt, not the gate. CI is the gate.

## 2 · Why it matters

- **Deleting the line feels like a fix.** A files scan goes green while the value sits in history.
- **A broad exception is a hole nobody sees.** The scan stays green, and the next leak passes through it.
- **Scanners miss things.** A short password in a sentence may match no rule. A clean report means "nothing matched", not "nothing is there".
- **The report is sensitive.** Without `--redact` it prints the values into your terminal and your CI log.

## 3 · Try it

Thirty minutes. All the credentials in this repository are fake and were never valid anywhere.

1. Make the practice repository and go into it. You installed gitleaks in [Lesson 0.4](../m00-orientation-and-the-lab/0-4-setting-up-the-lab-and-the-scanners.md):

```bash
node ~/security-course/practice/setup.mjs secrets-lab
cd ~/security-practice/secrets-lab
```

2. Scan the files, then the history. A scan that finds something ends with exit code 1:

```bash
~/security-practice/.tools/bin/gitleaks dir --redact -v --no-banner .
~/security-practice/.tools/bin/gitleaks git --redact -v --no-banner .
```

3. Revoke. These values are fake, so there is no provider to call. At work you would do it now, before any editing.
4. Open `settings.py`. Delete the comment and the `MAIL_API_KEY` line, and put these at the top, keeping the `MAIL_FROM` line:

```python
import os

MAIL_API_KEY = os.environ["MAIL_API_KEY"]
```

5. Commit, then scan both again:

```bash
git commit -am "Read the mail key from the environment"
~/security-practice/.tools/bin/gitleaks dir --redact --no-banner .
~/security-practice/.tools/bin/gitleaks git --redact -v --no-banner .
```

6. Now that both are "revoked", create `.gitleaksignore`. For each finding, write one comment line with the date, your name, what it was and the word "revoked", then the `Fingerprint` from your own report. Scan the history again.
7. Make a hook that scans what you are about to commit, and tell Git where it is:

```bash
mkdir .githooks
printf '%s\n' '#!/bin/sh' 'exec "${SECURITY_TOOLS:-$HOME/security-practice/.tools}/bin/gitleaks" git --pre-commit --staged --redact --no-banner -v' > .githooks/pre-commit
chmod +x .githooks/pre-commit
git config core.hooksPath .githooks
```

8. Commit your work, then try to commit a new random value:

```bash
git add .gitleaksignore .githooks
git commit -m "Record old findings and block new secrets"
python3 -c 'import secrets; print("API_KEY = \"" + secrets.token_urlsafe(32) + "\"")' > oops.py
git add oops.py
git commit -m "Add a key"
```

9. Take the file out again, without deleting your work, and check:

```bash
git restore --staged oops.py
mv oops.py ../oops.py
node ~/security-course/practice/check.mjs 9.2
```

**What you should see:** (2) The files scan reports `leaks found: 1`, a `generic-api-key` in `settings.py`. The history scan reports `leaks found: 2`: that one, and a `github-pat` in `notify.py`. (5) The files scan says `no leaks found`. The history scan still reports 2. (6) `no leaks found`. (8) The first commit succeeds. The second shows a `generic-api-key` finding in `oops.py` and no commit is made. (9) `5 of 5 checks pass.`

## 4 · On your service

Read-only first. A scan changes nothing.

1. Run a history scan on a clone of your repository, with `--redact`: `node ~/security-course/practice/scan.mjs gitleaks <path to your clone>`. It prints file, line, rule and commit.
2. For each finding, ask the owner whether the value still works. Do not try it yourself against a real system without agreement.
3. Treat every working value as leaked and plan its rotation ([Lesson 9.4](9-4-rotation-and-revocation.md)). Do not paste findings into chat or tickets.
4. Agree with your team before adding a hook, an ignore file or a history rewrite to a shared repository. A hook does not reach a clone until its owner sets `core.hooksPath`, and a global hook path is replaced by a local one.

Questions to bring to the team: Who handles a scanner finding, and how fast? Who reviews changes to the ignore file?

## 5 · Check yourself

1. Why can a files scan be clean while a history scan is not? **A later commit removed the line, but the old commit still holds it.**
2. What does a fingerprint contain, and why is it safe to write down? **Commit, file, rule and line; not the value.**
3. You rewrote history to remove a key. What is still needed? **Revoke it: other copies remain and the key still works.**
4. What makes an exception narrow? **It names one finding, or one rule on one path, and says why.**
5. Why is a pre-commit hook not enough alone? **It runs only where it is set up and can be skipped, so CI must check too.**

## 6 · Record note

In section 9 of your [Security record](../../kit/security-record.md), write the date of your history scan, the number of findings, and for each one: revoked, false positive or open, with a name. Never the value.

<details>

<summary>Sources and further reading</summary>

- gitleaks, README and default configuration, version 8.30.1: https://github.com/gitleaks/gitleaks
- GitHub Docs, Removing sensitive data from a repository: https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository
- Git documentation, `githooks`: https://git-scm.com/docs/githooks

All text, code and examples in this lesson are original. roadmap.sh (DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A customs dog reacts to smells it was trained on, and sometimes to a sausage. A secret scanner is the same. It reports strings that look like secrets.

We use gitleaks, version eight point thirty point one. It knows the shapes of many providers' keys, and it also guesses: a variable named like a key, holding a long random-looking value. How random it looks is called entropy.

It can read the files as they are now, or the history, meaning what every commit added. That difference matters. In our practice repository, a token was committed in notify dot py and removed later. The files scan says nothing about it. The history scan still finds it, and so would anyone with a clone.

Each finding has a fingerprint: commit, file, rule and line. It holds no secret, so you can write it down. Use the redact option, so the report does not print the value again.

Then decide. A real secret is revoked first, at the system that accepts it. After that you replace it, check for use, remove it from the code and record it. In the lab you move the mail key into an environment variable, and the files scan turns clean. The history still holds two findings.

A false positive, or an old finding you have revoked, gets an exception. Keep it narrow. In the ignore file, one fingerprint silences one finding, with a comment that says why. In the configuration file, name the rule and the path. A path that matches everything hides the next leak too.

In the lab you also build the habit of reading the report before acting. Note which file, which rule and which commit, and ask whether the value still works.

What about rewriting history? It removes the value from your repository. It does not remove it from clones, forks or anyone who copied it. The key works until you revoke it.

Last, stop the next one. A pre-commit hook runs gitleaks on what you are about to commit, and a finding stops the commit. You try it with a fresh random value and watch Git refuse. The hook can be skipped and must be set up in each clone, so CI checks again later in the course.

At work, run a history scan on a clone, with redaction, and treat every value that still works as leaked. Do not paste findings into chat or tickets, and agree with your team before changing a shared repository.

A clean report means nothing matched. It does not mean nothing is there.

</details>
