# Lesson 11.4 · Dependency, secret and image scanning in CI

**Covers:** which scan to run at which moment; the same commands on your computer and in CI; offline databases; reading exit codes, including "nothing was scanned"; OSV-Scanner, gitleaks and Trivy on practice repositories; where image scanning fits. **Does not cover:** reading an image report in depth (the Docker course, [Lesson 7.5](https://naguipinetta.github.io/docker-course/learn/modules/m07-image-size-and-security/7-5-scanning-images-and-reading-the-report)), secrets and rotation ([Module 9](../m09-secrets/9-2-finding-secrets-with-gitleaks.md)), or dependency policy ([Lesson 10.4](../m10-dependencies-and-the-supply-chain/10-4-scanning-dependencies-with-osv-scanner.md)).

## 1 · The idea

A building has a smoke alarm, a door lock and a yearly inspection. Each looks for a different trouble, at a different moment. One does not replace another.

Three scans look at things your own code review rarely does.

| Scan | Looks at | Tool here | When |
|---|---|---|---|
| Secrets | every commit, not only today's files | gitleaks | before commit and on each pull request |
| Dependencies | lockfiles against a list of known flaws | OSV-Scanner, Trivy | each pull request and on a schedule |
| Images | packages inside a built image | Trivy | after the build, before the push, then on a schedule |

The **schedule** matters because the list of known flaws grows. Code that passed on Monday can fail on Friday with no change.

**Same commands, both places.** If CI runs one thing and you run another, a red build becomes a guessing game. Pin the same versions, write the same flags, and keep ignore files in the repository.

**Offline databases.** A scanner compares against a **vulnerability database**. The course downloaded copies once, in [Lesson 0.4](../m00-orientation-and-the-lab/0-4-setting-up-the-lab-and-the-scanners.md), and scans with them offline. It is repeatable, but it goes stale. CI should fetch a fresh copy at the start of the run, then scan.

**Read the exit code.** A command ends with a number, and CI fails a step on anything but zero. Three cases hide behind that:

- **Findings.** Trivy returns a failing code only when you add `--exit-code 1`. Without it, it prints findings and succeeds.
- **The tool failed.** A missing database or a bad flag must fail the job. Never add `|| true` to a gate.
- **Nothing was scanned.** OSV-Scanner fails when it finds no lockfile. Trivy succeeds and shows a dash. A scan that read nothing is not a clean scan.

**Scanners differ.** They use different sources and different rules. In the Try it below, one finds two planted secrets and the other finds neither.

**Images.** An image scan reads the operating system packages and libraries inside the built image. Run it on the file you are about to ship. The Docker course shows how a failing scan stops the push in [Lesson 14.3](https://naguipinetta.github.io/docker-course/learn/modules/m14-continuous-integration/14-3-scanning-as-a-gate).

A secret that a scan finds is already exposed. Removing the line does not help. Revoke it, then clean up.

## 2 · Why it matters

- **Known flaws are public.** Attackers read the same lists you do.
- **History keeps what you deleted.** A removed token is still in an old commit.
- **A silent scan misleads.** A step that scanned nothing looks green for months.
- **Matching commands save time.** You reproduce a CI failure in one minute.

## 3 · Try it

Twenty-five minutes. All secrets here are fake, and the old package versions are only scanned, never installed.

1. Make two practice repositories:

```bash
node ~/security-course/practice/setup.mjs secrets-lab --to ~/security-practice/ci-secrets
node ~/security-course/practice/setup.mjs deps-lab --to ~/security-practice/ci-deps
```

2. Point your shell at the pinned tools and their databases:

```bash
export PATH="$HOME/security-practice/.tools/bin:$PATH"
export TRIVY_CACHE_DIR="$HOME/security-practice/.tools/trivy-cache"
export OSV_SCANNER_LOCAL_DB_CACHE_DIRECTORY="$HOME/security-practice/.tools/osv-db"
```

3. Look for secrets with two tools:

```bash
cd ~/security-practice/ci-secrets
gitleaks git --redact --no-banner .
echo $?
trivy fs --scanners secret --skip-db-update --offline-scan --skip-version-check --exit-code 1 .
echo $?
```

4. Look at old dependencies with two tools:

```bash
cd ~/security-practice/ci-deps
trivy fs --scanners vuln --severity HIGH,CRITICAL --skip-db-update --offline-scan --skip-version-check --exit-code 1 .
echo $?
osv-scanner scan source --offline -r .
echo $?
```

5. Run the gates on your lab:

```bash
cd ~/security-practice/helpdesk-lab
gitleaks git --redact --no-banner .
osv-scanner scan source --offline -r .
trivy fs --scanners vuln,secret --severity HIGH,CRITICAL --skip-db-update --offline-scan --skip-version-check --skip-dirs .venv --exit-code 1 .
```

6. Optional, needs Docker and an image already on your computer. Save it to a file and scan the file, writing its name in place of the placeholder:

```bash
docker save -o ~/security-practice/image.tar <an image you have>
trivy image --input ~/security-practice/image.tar --severity HIGH,CRITICAL --skip-db-update --offline-scan --skip-version-check --exit-code 1
```

7. Do the code exercise. You sort scan results into clean, findings, nothing scanned and error.

**What you should see:** (3) gitleaks reports `leaks found: 2` and exit code `1`. Trivy shows a dash under Secrets and exit code `0`: it missed both. (4) Trivy lists 4 HIGH findings for `lodash` and 2 CRITICAL for `pyyaml`, exit code `1`. OSV-Scanner reports 4 affected packages, with more findings because it shows every severity, exit code `1`. Your counts will differ as the databases change. (5) `no leaks found`, `No issues found`, and a Trivy table with `0` for `requirements.txt`. (6) On 2026-12-22, `alpine:3.22` gave `Total: 10 (HIGH: 10, CRITICAL: 0)` and exit code `1`.

## 4 · On your service

Read-only. Run scans on a copy or a clean checkout.

1. Run gitleaks on your repository's history. If it finds a real secret, stop and follow your team's process: revoke first.
2. Run one dependency scan and note how many HIGH and CRITICAL findings have a fixed version.
3. Check which lockfiles exist. No lockfile means the dependency scan sees little.
4. Check how old your CI scanner's database is, and whether anything scans on a schedule.

Questions to bring to the team: Who gets the result of a scheduled scan? Which image do we ship without scanning? What happens when a scanner fails to start?

## 5 · Check yourself

1. Why scan on a schedule as well as on pull requests? **New flaws are published for code that has not changed.**
2. Why scan git history for secrets? **A secret removed from a file stays in older commits.**
3. Trivy printed findings but the job passed. What is missing? **The `--exit-code 1` option.**
4. What does an offline database trade away? **Freshness, in exchange for repeatable scans with no network.**
5. A scan found no files to read. Is that a pass? **No. It checked nothing.**

## 6 · Record note

In section 11 of your [Security record](../../kit/security-record.md), write which scan runs at which moment, with which tool and version, and who reads a scheduled result. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- Trivy 0.77.0, OSV-Scanner 2.7.1 and gitleaks 8.30.1, run on the practice repositories with databases downloaded 2026-12-17 (checked 2026-12-22).
- Trivy documentation: https://trivy.dev/
- OSV-Scanner documentation: https://google.github.io/osv-scanner/
- gitleaks: https://github.com/gitleaks/gitleaks

All text, code and examples in this lesson are original. roadmap.sh (DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A building has a smoke alarm, a door lock and a yearly inspection. Each looks for a different trouble. Scanners in a pipeline are the same.

A secret scan reads every commit, not only today's files, because a removed token stays in history. Run it before a commit and on each pull request. A dependency scan compares your lockfiles with a list of known flaws. Run it on pull requests and on a schedule, because the list grows while your code stands still. An image scan reads the packages inside a built image. Run it after the build and before the push.

Run the same commands on your computer and in your pipeline, with the same versions. The scanner needs a vulnerability database. The course downloaded copies once and scans offline. That is repeatable, but it goes stale, so your pipeline should fetch a fresh copy first.

Read the exit code. Trivy fails a step only when you ask it to. A tool that crashes must fail the job, so never hide its error. And nothing scanned is not clean: one of these tools fails when it finds no lockfile, another succeeds and shows a dash.

In the lab, you make two practice repositories with fake secrets and old packages. The first secret tool finds two planted secrets. The second finds neither and succeeds. That is why you test a scanner on something you planted. On the old packages, both dependency tools fail the step, with different counts. On your helpdesk lab, all three gates pass. If you have Docker, you can also scan an image you already have.

On your own service, run these read only. Scan the history for secrets. Count the serious dependency findings that have a fix. Check that your lockfiles exist, because without one the scan sees little. And find out how old the database in your pipeline is, and who reads a scheduled result.

Why does this matter? Known flaws are public, and attackers read the same lists you do. A removed token is still in an old commit. A step that scanned nothing looks green for months. And when your commands match the pipeline, you can repeat a failure in one minute.

Last, one rule. A secret that a scan finds is already exposed. Deleting the line does not help. Revoke it first, then clean up.

</details>
