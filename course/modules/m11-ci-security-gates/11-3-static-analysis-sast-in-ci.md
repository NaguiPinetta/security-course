# Lesson 11.3 · Static analysis (SAST) in CI

**Covers:** what static analysis finds and misses; Semgrep CE with rules kept in the repository; writing and testing one small rule; severity; failing a job with an exit code; a baseline so only new findings block. **Does not cover:** fixing the findings (Modules 7 and 8, starting at [Lesson 7.1](../m07-secure-coding-injection-and-the-browser/7-1-untrusted-input-and-the-owasp-top-10.md)), scanning dependencies, secrets and images ([Lesson 11.4](11-4-dependency-secret-and-image-scanning-in-ci.md)), or GitHub's own code scanning (the Git and GitHub course, [Lesson 14.1](https://naguipinetta.github.io/git-github-course/learn/modules/m14-more-github-features/14-1-security-features)).

## 1 · The idea

A spell checker reads your text without knowing what you meant. It catches "teh" at once. It will not notice that you sent the letter to the wrong person.

**SAST**, static application security testing, reads your source code without running it and looks for risky patterns. **Semgrep CE** (the free Community Edition; the course pins 1.187.0) matches rules that look like the code they search for. A rule is a short YAML file:

```yaml
rules:
  - id: course.lab.shell-true
    languages: [python]
    severity: ERROR
    message: >-
      A command runs through a shell. Pass a list of arguments and drop shell=True.
    pattern: subprocess.$FUNC(..., shell=True, ...)
```

Read it as code with blanks. `$FUNC` is a **metavariable**: it matches any name. `...` matches any arguments. So the rule finds `subprocess.run`, `subprocess.call` and the rest, whenever `shell=True` is passed. It is a smaller cousin of the course's rule from [Lesson 7.3](../m07-secure-coding-injection-and-the-browser/7-3-command-injection-and-other-interpreters.md). The `message` should tell the reader what to do, not only what is wrong.

**Test a rule before you trust it.** Keep a small file with one call that must be found and one that must not. A rule that never fires looks exactly like clean code.

**Severity** in Semgrep is `INFO`, `WARNING` or `ERROR`, and you choose it when you write the rule. It is your opinion about urgency, not a measurement. `--severity=ERROR` runs only the error rules. `--error` makes the command exit with a failing code when anything is found, which is what stops a CI job.

**The rules travel with the code.** Put them in a folder such as `.semgrep/` in the repository. Then your computer and CI run the same rules, and a change to a rule is reviewed like any other change. Semgrep also offers ready rule sets that need the network; the course uses local files only, so you can read every rule you run.

**Baseline: judge the change, not the history.** An old codebase may have hundreds of findings. If they all block, nobody can merge, and someone turns the scan off. `--baseline-commit` reports only findings that are **not** in an earlier commit. On a pull request, that commit is the base of the branch, so authors answer for what they add. The old findings do not vanish: give them an owner and a date. The option needs a git repository with no uncommitted changes, and enough history to reach the base commit.

**What it misses.** A pattern knows the shape of the code, not its purpose. The lab lets any signed-in user read any ticket, and no general rule can know that a ticket has an owner. It also cannot see how a value travels through code the rule does not follow, or anything in files it has no rules for. A clean report means these rules matched nothing.

## 2 · Why it matters

- **It catches known mistakes early.** The author sees the finding while the change is still fresh.
- **A review can focus elsewhere.** People stop hunting for `shell=True` and look at access rules.
- **Each bug can become a rule.** After you fix one, a rule keeps the same shape from returning.
- **A baseline makes it usable.** You can start today without first fixing every old finding.

## 3 · Try it

Twenty-five minutes, in your lab. The rule is scanned against code; nothing is run.

1. Go to the lab, run the course's rules, and set a short name for Semgrep:

```bash
cd ~/security-practice/helpdesk-lab
node ~/security-course/practice/scan.mjs semgrep
SEMGREP="$HOME/security-practice/.tools/semgrep-venv/bin/semgrep"
```

2. Create the two folders:

```bash
mkdir -p .semgrep security
```

In your editor, save the rule above as `.semgrep/helpdesk.yml`. Save this as `security/rule_samples.py`:

```python
# Test code for the rule in .semgrep/helpdesk.yml. Scanned only, never run.
import subprocess


def bad(label):
    subprocess.run(f"tar -czf {label}.tar.gz notes", shell=True)  # must be found


def good(label):
    subprocess.run(["tar", "-czf", f"{label}.tar.gz", "notes"])  # must not be found
```

3. Run your rule, then commit:

```bash
"$SEMGREP" scan --config .semgrep --metrics=off --disable-version-check .
git add .semgrep security
git commit -m "Add a Semgrep rule with samples"
```

4. Play the part of a pull request. In your editor, create `security/new_code.py`:

```python
import subprocess


def ping(host):
    subprocess.call("ping -c 1 " + host, shell=True)
```

5. Commit it, then ask only for findings that the last commit added:

```bash
git add security/new_code.py
git commit -m "Add ping helper"
"$SEMGREP" scan --config .semgrep --metrics=off --disable-version-check --severity=ERROR --error --baseline-commit HEAD~1 .
echo $?
```

6. Fix the new call to `subprocess.call(["ping", "-c", "1", host])`, commit, and run the same scan against the commit before your two:

```bash
git commit -am "Ping without a shell"
"$SEMGREP" scan --config .semgrep --metrics=off --disable-version-check --severity=ERROR --error --baseline-commit HEAD~2 .
echo $?
```

7. Check your work:

```bash
node ~/security-course/practice/check.mjs 11.3
```

**What you should see:** (1) The course's findings for bugs you have not fixed yet; which ones depends on your progress. (3) On a fresh lab, two findings: `archive.py` line 11 and `security/rule_samples.py` line 6. The rule name shows as `semgrep.course.lab.shell-true`, with the folder in front. If you did Lesson 7.3 you see only the sample. The safe call is not listed. (5) One finding, `security/new_code.py` line 5, and exit code `1`. The older findings are not reported. (6) `0 findings` and exit code `0`. (7) Three ✓ lines and `3 of 3 checks pass.`

## 4 · On your service

1. Pick one bug your service has had. Write the pattern that would have found it, with one sample that matches and one that does not.
2. Run it locally on your code. This only reads files.
3. Count the findings, and judge ten of them as true or false ([Lesson 1.6](../m01-security-concepts/1-6-teams-and-signals-blue-red-and-purple-true-and-false-positives.md)).
4. Agree with your team before adding a blocking step to shared CI.

Questions to bring to the team: Which mistake do we keep making in review? Who owns the old findings? Which languages in our repository have no rules at all?

## 5 · Check yourself

1. What does SAST look at? **Source code, without running it.**
2. What do `$FUNC` and `...` mean in a pattern? **Any name, and any run of arguments.**
3. Why keep a sample that must not match? **To catch a rule that is too wide and would report safe code.**
4. What does `--baseline-commit` change? **Only findings that did not exist in that commit are reported.**
5. Does a clean report mean the code is secure? **No. It means these rules matched nothing.**

## 6 · Record note

In section 11 of your [Security record](../../kit/security-record.md), write where your rules live, which severity blocks, and who owns the findings older than the baseline. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- Semgrep CE 1.187.0, `semgrep scan --help`, for `--baseline-commit`, `--severity` and `--error` (run 2026-12-22).
- Semgrep documentation: https://semgrep.dev/docs/
- MITRE CWE-78, OS Command Injection: https://cwe.mitre.org/data/definitions/78.html

All text, code and examples in this lesson are original. roadmap.sh (DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A spell checker reads your text without knowing what you meant. It catches a typo at once, and never notices you wrote to the wrong person. Static analysis is like that.

It reads your source code without running it and looks for risky patterns. The course uses Semgrep Community Edition. A rule is a short file that looks like the code it searches for. Ours finds any call in the subprocess module that passes shell equals true. A name starting with a dollar sign matches any name, and three dots match any arguments. The message says what to do about it.

Test a rule before you trust it. Keep a file with one call that must be found and one that must not. A rule that never fires looks just like clean code.

Each rule has a severity: info, warning or error. You choose it, so it is your opinion about urgency. One option runs only the error rules, and another makes the command fail when something is found, which stops the job.

Keep the rules in the repository. Then your computer and your pipeline run the same ones, and a change to a rule gets a review.

Old code may have hundreds of findings. If they all block, someone turns the scan off. A baseline reports only what was not there in an earlier commit, so authors answer for what they add. The old findings still need an owner and a date.

Know the gap. The lab lets any signed-in user read any ticket, and no general rule knows that a ticket has an owner. A clean report means these rules matched nothing.

Why bother, when people review code? The author sees the finding while the change is still fresh. Reviewers stop hunting for the same mistake and look at access rules instead. And each bug you fix can become a rule, so the same shape does not return.

On your own service, pick one bug you have had. Write the pattern and both samples, run it locally, and judge ten findings as true or false. Agree with your team before it blocks anyone.

In the lab, you write the rule and its samples, commit, then add a new risky call, as a pull request would. With the baseline, only that new call is reported and the command fails. You fix it, the scan passes, and the check confirms the rule finds the bad sample and leaves the good one alone.

</details>
