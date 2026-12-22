# Lesson 11.6 · Gates, exceptions and keeping the noise down

**Covers:** deciding what blocks and what only warns; exceptions with an owner, a reason and an expiry date; ignore files in Trivy and other scanners; measuring noise and cutting it. **Does not cover:** true and false positives from the start ([Lesson 1.6](../m01-security-concepts/1-6-teams-and-signals-blue-red-and-purple-true-and-false-positives.md)), ranking flaws with CVSS, EPSS and KEV ([Lesson 14.1](../m14-testing-your-own-systems/14-1-vulnerability-management-cvss-epss-and-kev.md)), or required checks on a branch (the Git and GitHub course, [Module 8](https://naguipinetta.github.io/git-github-course/learn/modules/m08-teams-organizations-and-projects/README)).

## 1 · The idea

At an airport, a few things stop you at the door. Others earn a note or a second look. If every beep closed the airport, people would find a way round the scanner.

A **gate** is a check that stops the work when it fails. A **warning** is a result that people see and that stops nothing. Decide which is which, and write it down. A reasonable starting point:

| Finding | Action |
|---|---|
| A real secret | Block, and revoke it |
| New HIGH or CRITICAL with a fix | Block |
| HIGH or CRITICAL without a fix | Warn, with an owner and a date to look again |
| MEDIUM and LOW | Warn, review on a schedule |
| The scanner failed to run | Block |

A gate is only real if a failed check stops the merge. In GitHub that means marking the check as required on the branch. A red mark that people can ignore is a warning.

**Exceptions.** Sometimes you must pass with a known finding. An **exception** is that decision, written down: which finding, where, why, who owns it, and **until when**. The date is what separates an exception from forgetting. When it passes, the gate fails again and a person decides again.

The scanners support this differently:

| Scanner | Where | Expiry |
|---|---|---|
| Trivy | `.trivyignore.yaml`, used with `--ignorefile` | `expired_at` |
| OSV-Scanner | `osv-scanner.toml` next to the lockfile | `effectiveUntil` |
| gitleaks | `.gitleaksignore`, one finding's fingerprint per line | none |
| Semgrep | a `nosemgrep` comment with the rule's id | none |

Where a tool has no date, keep the date in your record and review it. A gitleaks exception is only for a fake value or a secret you have already revoked.

Keep exception files in the repository, so a new one shows up in a pull request. Make the owner of the code, not only its author, approve it.

**Noise.** Count before you tune. For one rule or scanner, take the last results and mark each: fixed, accepted, or false. **Precision** is the share that were real ([Lesson 1.6](../m01-security-concepts/1-6-teams-and-signals-blue-red-and-purple-true-and-false-positives.md)). A rule that is mostly false should not block: narrow it, lower it to a warning, or remove it. Exclude only the folders you can justify, such as generated files. A broad ignore hides tomorrow's real finding too.

The other direction matters as well. A quiet pipeline may mean safe code, or a scan that reads nothing. Test each gate now and then with something planted that must fail.

## 2 · Why it matters

- **People route around noisy gates.** A scan that always fails gets switched off.
- **Silent ignores last for ever.** An entry with no date is permanent.
- **Owners make action happen.** A finding with no name stays open.
- **Written rules end arguments.** The team decides once, not at each failed build.

## 3 · Try it

Twenty-five minutes, in your lab, after Lesson 11.5.

1. Count what one scanner says about the whole lab:

```bash
cd ~/security-practice/helpdesk-lab
node ~/security-course/practice/scan.mjs trivy-config
```

2. In your editor, create `.trivyignore.yaml` in the lab folder. It records the bucket findings you chose to leave:

```yaml
misconfigurations:
  - id: AWS-0086
    paths: ["main.tf"]
    statement: "Public bucket, fixed in Lesson 12.4. Owner: alice."
    expired_at: 2027-02-01
  - id: AWS-0087
    paths: ["main.tf"]
    statement: "Public bucket, fixed in Lesson 12.4. Owner: alice."
    expired_at: 2027-02-01
  - id: AWS-0091
    paths: ["main.tf"]
    statement: "Public bucket, fixed in Lesson 12.4. Owner: alice."
    expired_at: 2027-02-01
  - id: AWS-0093
    paths: ["main.tf"]
    statement: "Public bucket, fixed in Lesson 12.4. Owner: alice."
    expired_at: 2027-02-01
  - id: AWS-0132
    paths: ["main.tf"]
    statement: "Sample data, default encryption accepted. Owner: alice."
    expired_at: 2027-02-01
```

Use your own name, and a date about six weeks from today if this one has passed.

3. Run the gate with the file:

```bash
export PATH="$HOME/security-practice/.tools/bin:$PATH"
trivy config --skip-check-update --severity HIGH,CRITICAL --exit-code 1 --ignorefile .trivyignore.yaml deploy/main.tf
echo $?
```

4. Change one `expired_at` to a date in the past, run step 3 again, then put the date back.
5. Commit the exceptions:

```bash
git add .trivyignore.yaml
git commit -m "Dated exceptions for the bucket findings"
```

6. Do the code exercise. You write the gate decision: block, warn or excepted, with expiry dates.

**What you should see:** (1) Findings in three files, with severities. On a fresh lab after Lesson 11.5 there are 29: 10 HIGH, 7 MEDIUM and 12 LOW; yours will be fewer if you did Module 12. That is one scanner on one tiny service. (3) No finding IDs listed, and exit code `0`. (4) The finding whose date passed is listed again, and the exit code is `1`. (5) One new file.

## 4 · On your service

1. List the checks that can stop a merge today, and which are only advice.
2. Find every ignore file and inline ignore comment. For each entry, look for an owner and a date.
3. Take the noisiest check and judge its last twenty findings.
4. Propose the block and warn table to your team. Changing branch rules needs their agreement.

Questions to bring to the team: Who may grant an exception? How long is the longest one we accept? What do we do when a gate fails during an urgent fix?

## 5 · Check yourself

1. What four things does an exception need, besides the finding? **Where it applies, a reason, an owner and an expiry date.**
2. What happens when an exception expires? **The gate fails again and a person decides again.**
3. A rule fired 20 times and 4 were real. What is its precision? **4 of 20, or 20 percent.**
4. Should a scanner that failed to start pass the gate? **No. It checked nothing.**
5. Why avoid ignoring a whole folder? **It also hides the real findings that appear there later.**

## 6 · Record note

In section 11 of your [Security record](../../kit/security-record.md), write your block and warn rules and every open exception with its owner and expiry date. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- Trivy 0.77.0 ignore file with `expired_at`, and OSV-Scanner 2.7.1 ignore entries, run on the practice repositories (2026-12-22).
- Trivy documentation: https://trivy.dev/
- OSV-Scanner configuration: https://google.github.io/osv-scanner/configuration/
- gitleaks, ignoring findings: https://github.com/gitleaks/gitleaks
- Semgrep documentation: https://semgrep.dev/docs/

All text, code and examples in this lesson are original. roadmap.sh (DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

At an airport, a few things stop you at the door and others earn a second look. If every beep closed the airport, people would find a way round.

A gate stops the work when it fails. A warning is seen and stops nothing. Decide which is which and write it down. A sensible start: block real secrets, block new high and critical findings that have a fix, block when the scanner fails to run, and warn about the rest with an owner. A gate is only real if the failed check stops the merge.

Sometimes you must pass with a known finding. That is an exception: which finding, where, why, who owns it, and until when. The date is what separates it from forgetting. When it passes, the gate fails again and someone decides again.

Scanners differ. Trivy and OSV-Scanner can expire an entry. Gitleaks and Semgrep cannot, so keep that date yourself. A gitleaks exception is only for a fake value or a secret already revoked. Keep these files in the repository, so a new exception shows up in review.

Measure noise before you tune. Mark recent results as fixed, accepted or false. Precision is the share that were real. A rule that is mostly false should not block. And avoid wide ignores, because they hide tomorrow's real finding.

Also check the quiet side. A silent pipeline may be safe code, or a scan reading nothing. Plant something that must fail.

These rules matter for practical reasons. People route around a gate that always fails. An ignore entry with no date is permanent. A finding with no name stays open. And written rules mean the team decides once.

On your own service, list which checks can stop a merge, look for an owner and a date on every ignore entry, and judge the noisiest check.

Keep the dates short enough that someone remembers why. When a date passes, the failed gate is the reminder, and you either fix the finding or decide again, with a name next to it.

In the lab, one scanner on one tiny service reports twenty-nine findings after the remote login fix. You write five dated exceptions for the bucket findings, and the gate passes. Move one date into the past, and it fails again. Then, in the code exercise, you write the decision yourself: block, warn or excepted.

</details>
