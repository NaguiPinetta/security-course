# Lesson 10.4 · Scanning dependencies with OSV-Scanner

**Covers:** what a dependency scanner compares; running OSV-Scanner 2.7.1 offline on a lockfile; reading a finding and its advisory; deciding by reading whether your code can reach the flaw; choosing a fixed version, and why the first "fixed" number may not be enough; recording an exception with a reason and an end date. **Does not cover:** ranking findings with CVSS, EPSS and KEV ([Lesson 14.1](../m14-testing-your-own-systems/14-1-vulnerability-management-cvss-epss-and-kev.md)), running the scan in CI ([Lesson 11.4](../m11-ci-security-gates/11-4-dependency-secret-and-image-scanning-in-ci.md)), or scanning container images (the Docker course, [Lesson 7.5](https://naguipinetta.github.io/docker-course/learn/modules/m07-image-size-and-security/7-5-scanning-images-and-reading-the-report)).

## 1 · The idea

A car maker announces a recall by model and production dates. You don't test-drive your car to find out if it is affected. You compare its number with the list. A dependency scanner does the same: it reads the names and versions in your lockfiles and compares them with a list of published flaws. It does not run or read your code.

**OSV** (Open Source Vulnerabilities) is a public database that gathers advisories from many sources in one format. An **advisory** is one published report: an identifier, the affected versions, the version that fixes it and a description. **OSV-Scanner** is the matching tool. The course pins version 2.7.1 and downloads the database once, so scans run **offline** and nothing about your project leaves your machine. The price: the list is only as new as your last download.

Each finding names a package, a version and one or more identifiers. `GHSA-...` is a GitHub advisory, `PYSEC-...` comes from the Python advisory database, and two identifiers are often **aliases**, two names for one flaw. A score column shows CVSS severity, which is how bad the flaw can be in general, not how bad it is for you.

**Reachability** asks whether the flaw matters in your program. Read the advisory and answer three questions:

1. Do we use this package at run time, or only in a build or test tool?
2. Does our code call the affected function or feature, directly or through another package?
3. Can input from someone we don't trust reach that call?

For example, one advisory for `requests` says standard use of the library is not affected: only programs that call `extract_zipped_paths()` themselves are. You can search your code for that name. A "no" lowers the urgency; it doesn't delete the flaw, and next month's code may call the function. When reading is uncertain, assume it is reachable and update. Updating is often less work than proving you don't need to.

**Choosing the version.** The table has a "fixed version" for each advisory. Take the highest of them, then **scan again**, because a fixed version can have its own, later advisories. Read the change notes too: a jump such as PyYAML 5 to 6 changes behaviour (`yaml.load` now needs a `Loader` argument). Check that the version you take is healthy: a release can be marked bad by its own authors.

**Regenerating the lockfile.** In a real project you change the range or pin and let the tool rewrite the lock (`npm install --package-lock-only`, `uv lock`, `pip-compile`), then run your tests. These commands contact the registry. In this lab you edit the files by hand, only because `deps-lab` exists to be scanned and never installed.

**Exceptions.** Sometimes you can't or need not upgrade yet. Write that down where the scanner reads it, `osv-scanner.toml` next to the lockfile:

```toml
[[IgnoredVulns]]
id = "GHSA-gc5v-m9x4-r6x2"
effectiveUntil = 2027-01-31
reason = "Only extract_zipped_paths() is affected and our code does not call it. Raise requests in January."
```

The **end date** matters most. After it, the finding comes back and someone has to decide again. An exception without a date is a way to forget.

## 2 · Why it matters

- **Known flaws are the cheapest to find.** The list is public, and attackers read it too.
- **Findings pile up fast.** Four old packages in `deps-lab` give 16 known vulnerabilities.
- **Severity is not priority.** A critical flaw in a function you never call can wait behind a medium one on your sign-in page.
- **A clean scan is narrow.** It says "no known flaw in these versions, as of this database". It says nothing about abandoned or unreported malicious packages.

## 3 · Try it

Twenty-five minutes on `deps-lab`. **Never run `pip install` or `npm install` there.**

1. Scan it, with the full table:

```bash
cd ~/security-practice/deps-lab
OSV_SCANNER_LOCAL_DB_CACHE_DIRECTORY=~/security-practice/.tools/osv-db ~/security-practice/.tools/bin/osv-scanner scan source --offline --no-ignore -r .
```

2. Read one advisory from your offline database:

```bash
unzip -p ~/security-practice/.tools/osv-db/osv-scalibr/PyPI/all.zip GHSA-gc5v-m9x4-r6x2.json | python3 -I -c 'import json,sys; a=json.load(sys.stdin); print(a["summary"]); print(a["details"])'
```

3. Try the obvious fix for lodash. In `package.json` and in both places in `package-lock.json`, change `4.17.15` to `4.17.21`. Then scan only that package:

```bash
node ~/security-course/practice/scan.mjs osv --only lodash
```

4. Change `4.17.21` to `4.18.1` in the same three places. In `requirements.txt`, set `jinja2==3.1.6`, `pyyaml==6.0.3` and `requests==2.32.4`. Scan everything:

```bash
node ~/security-course/practice/scan.mjs osv
```

5. Suppose your team can't move `requests` past 2.32.4 this week. Read the remaining finding (step 2 showed it) and decide whether it is reachable.
6. Make the file `osv-scanner.toml` in `deps-lab` with the block from section 1. Set `effectiveUntil` about a month after today. Scan again with the command from step 4.
7. Check your work, then commit:

```bash
node ~/security-course/practice/check.mjs 10.4
git add -A
git commit -m "Update dependencies and record one exception"
```

**What you should see:** (1) A table of advisories, after a summary line. With the database of 2026-12-17 it reads:

```text
Total 4 packages affected by 16 known vulnerabilities (2 Critical, 5 High, 9 Medium, 0 Low, 0 Unknown) from 2 ecosystems.
16 vulnerabilities can be fixed.
```

A newer database may list more. (2) "Requests has Insecure Temp File Reuse in its extract_zipped_paths() utility function", then the impact, the sentence that standard usage is not affected, and the fix in 2.33.0. (3) Still a finding: `npm lodash 4.17.21  GHSA-r5fr-rjxr-66jc, GHSA-xxjr-mmjv-4gpg`. The table's fixed versions for these are higher. One of them is 4.18.0, which the npm registry marks as a bad release, so you take 4.18.1. (4) One line left: `PyPI requests 2.32.4  PYSEC-2026-2275, GHSA-gc5v-m9x4-r6x2`. Two names, one flaw. (6) `Nothing found.` The scanner leaves out the listed identifier and its aliases. (7) `5 of 5 checks pass.` If you would rather have no exception, set `requests==2.34.2`, remove the block and run the check again.

If your database is newer and shows a new finding, raise the version again or record a second exception. To refresh the database on purpose, run `node ~/security-course/practice/tools.mjs install` again (needs network).

## 4 · On your service

Scanning only reads your files, so it is safe to start today.

1. Run `node ~/security-course/practice/scan.mjs osv <path to your repository>`. It reads lockfiles; with none, it has little to work on.
2. Take the three worst findings. For each, answer the three reachability questions and write the answer down.
3. Update on a branch and run the tests. Merging an upgrade, or adding an ignore file the whole team will rely on, is something to agree with your team.

Questions to bring to the team: How many findings do we have, and how old is the oldest? Who may record an exception, and who reviews it when it expires?

## 5 · Check yourself

1. What does the scanner compare? **Package names and versions from your lockfiles against published advisories.**
2. What does reachability ask? **Whether your program actually uses the flawed function with input an attacker can influence.**
3. Why scan again after raising a version? **The new version may have later advisories of its own.**
4. What three things does a recorded exception need? **The identifier, a reason and an end date.**
5. The scan is clean. What can still be wrong? **A package may be abandoned or malicious with nothing reported yet, or your database may be old.**

## 6 · Record note

In section 10 of your [Security record](../../kit/security-record.md), write the number of findings in your service, the date of the database you used, and each exception with its reason and end date. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- OSV-Scanner documentation: https://google.github.io/osv-scanner/ and the database: https://osv.dev/ (checked 2026-12-22).
- Outputs above come from OSV-Scanner 2.7.1 with its offline database downloaded 2026-12-17.
- npm registry, lodash releases (4.18.0 is marked as a bad release): https://www.npmjs.com/package/lodash (checked 2026-12-22).

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A car recall names a model and production dates. You don't test-drive your car to learn whether it is affected. You compare its number with the list. A dependency scanner works the same way. It reads names and versions from your lockfiles and compares them with published flaws. It doesn't run your code.

OSV is a public database of advisories, and OSV-Scanner is the matching tool. We use version two point seven point one with a downloaded database, so the scan runs offline and nothing about your project leaves your machine. The price is that the list is only as new as your last download.

Then comes the judgement. Reachability asks three things. Do we use this package at run time? Does our code call the affected feature? Can input from someone we don't trust reach that call? One advisory for requests says standard use is not affected, only programs that call one particular function themselves. That lowers the urgency. It doesn't remove the flaw. When reading leaves you unsure, update.

Take the highest fixed version, then scan again. In the lab, the obvious lodash fix, four point seventeen point twenty one, still has findings. One table entry says four point eighteen point zero fixes it, but the registry marks that release as bad. So you take four point eighteen point one.

A jump between major versions can also change behaviour, so read the change notes and run your tests.

Sometimes you can't upgrade yet. Record an exception in the scanner's ignore file: the identifier, a reason and an end date. When the date passes, the finding comes back and someone decides again.

Why do this? Known flaws are public, and attackers read the list too. Four old packages in our lab give sixteen known vulnerabilities. Severity is not the same as priority. And a clean scan is narrow: it says no known flaw in these versions, as of this database. It says nothing about abandoned packages, or malicious ones nobody has reported.

In the hands-on part you scan the lab, read one advisory, try the obvious fix and watch it fall short, fix the rest, and write one dated exception. You edit the files by hand only because this lab is never installed. In a real project the package tool rewrites the lockfile, and then your tests run.

</details>
