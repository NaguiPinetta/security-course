# Lesson 10.3 · Lockfiles, pinning and updates

**Covers:** version ranges and exact pins; lockfiles and hashes (`pip --require-hashes`, `npm ci`); pinning versus updating and why you need both; an update rhythm, a waiting period for new releases, and Dependabot; an exercise that picks a version that has waited long enough. **Does not cover:** turning Dependabot on in GitHub (the Git and GitHub course, [Lesson 14.1](https://naguipinetta.github.io/git-github-course/learn/modules/m14-more-github-features/14-1-security-features)), how `uv.lock` works (the Python course, [Lesson 8.3](https://naguipinetta.github.io/python-developer-course/learn/modules/m08-packaging-and-environments/8-3-uv)), pinning container base images (the Docker course, [Lesson 7.4](https://naguipinetta.github.io/docker-course/learn/modules/m07-image-size-and-security/7-4-pinning-base-images-and-dependencies)), or finding flaws in pinned versions ([Lesson 10.4](10-4-scanning-dependencies-with-osv-scanner.md)).

## 1 · The idea

A recipe that says "flour, any recent brand" gives a slightly different cake each month. A receipt that lists the exact bag, with its batch number, lets you bake the same cake again. Dependency files come in the same two kinds.

A **version range** says what you accept: `"lodash": "^4.17.15"` means 4.17.15 or any later 4.x. An exact **pin** names one version: `requests==2.25.0`. A **lockfile** is the receipt: every package in the graph, direct and transitive, at one exact version, written by a tool. `package-lock.json` and `uv.lock` are lockfiles. A `requirements.txt` is one only if every line, transitive ones included, is pinned.

A pin fixes the version number. A **hash** fixes the bytes. A hash is a short fingerprint of a file; change one byte and it changes completely (Lesson 3.1). With a hash recorded, a replaced or tampered file is refused:

```text
requests==2.34.2 \
    --hash=sha256:<64 hex characters>
```

`pip install --require-hashes -r requirements.txt` refuses any package that has no matching hash. It needs every package, transitive ones too, to be pinned and hashed, so a tool should write the file, for example `pip-compile --generate-hashes` or `uv export`. A package usually has several files (one per platform), so several hash lines are normal.

npm records an `integrity` hash for each package in `package-lock.json`. In builds, use **`npm ci`**, not `npm install`. `npm ci` installs exactly what the lockfile says, never rewrites it, and stops with an error if `package.json` and the lockfile disagree. `npm install` may quietly update the lockfile.

**Pinning is half the job.** A pinned version never changes, so it never gets a fix either. Pinning gives you repeatable builds and a change you can review. **Updating** is how flaws get closed. You want both: locked at any moment, and moved forward on purpose.

A workable **update rhythm**:

- Security fixes: as soon as triage says so (Lesson 14.1), outside the normal rhythm.
- Minor and patch updates: in a group, every week or two, merged when the tests pass.
- Major updates: one at a time, with the change notes read.

Some malicious releases are noticed and pulled within hours or days. A **waiting period** (or cooldown) means you do not take a version until it has been public for a while, for example 14 days. Recent tools have this built in: `pip install --uploaded-prior-to P14D` ignores files uploaded in the last 14 days, and npm has a `min-release-age` setting. Waiting is not proof of safety: a quiet attack can outlast it. A waiting period delays good fixes too, so let security updates skip it.

**Dependabot** opens pull requests that raise versions in your files. A small configuration, `.github/dependabot.yml`:

```yaml
version: 2
updates:
  - package-ecosystem: "pip"
    directory: "/"
    schedule:
      interval: "weekly"
    cooldown:
      default-days: 14
    groups:
      small-updates:
        update-types: ["minor", "patch"]
```

`cooldown` applies to version updates, not to security updates. Even without it, Dependabot waits 3 days by default for version updates.

## 2 · Why it matters

- **Unlocked builds are different builds.** What you tested on Monday may not be what you deploy on Friday.
- **Hashes catch swapped files.** A pin alone trusts that the file behind a version is still the same one.
- **Stale pins pile up.** After a year without updates, one urgent fix can require many breaking changes at once.
- **Haste has a cost too.** Taking releases the minute they appear puts you first in line for a bad one.

## 3 · Try it

Fifteen minutes on `deps-lab` (made in Lesson 10.1). You read, you hash, you never install.

1. Compare what is asked for with what is locked:

```bash
cd ~/security-practice/deps-lab
grep -n lodash package.json package-lock.json
```

2. Count the recorded hashes:

```bash
grep -c integrity package-lock.json
grep -c -- --hash requirements.txt
```

3. See what a pip hash line looks like. `pip hash` is meant for package files, and it will hash any file, so try it on this one:

```bash
python3 -m pip hash requirements.txt
shasum -a 256 requirements.txt
```

4. In the app, do the exercise "pick a version that has waited long enough" below.

**What you should see:** (1) Three lines: `^4.17.15` in `package.json` and in the lockfile's root entry, and the `node_modules/lodash` entry. The version under that entry is `4.17.15`: the range allows later 4.x, the lock chose one. (2) `0` and `0` (grep then exits with code 1, which is fine). This practice lockfile has no hashes; one written by npm from the public registry normally does. (3) `--hash=sha256:321ed86f...` from pip and the same 64 characters from `shasum`, if you have not edited the file yet. Change one character and both change. (4) All four tests pass.

## 4 · On your service

Read-only first.

1. Is there a lockfile, is it committed, and does the build use it? Look for `npm ci`, `uv sync --locked` or `--require-hashes` in your build and container files.
2. Find the age of your oldest direct dependency's version.
3. Draft your rhythm and waiting period in [the dependency policy](../../kit/dependency-sbom-policy.md).
4. Adding Dependabot or changing how the build installs affects everyone. Agree with your team first.

Questions to bring to the team: Who merges update pull requests, and by when? How fast could we ship a security fix today? Which dependency are we afraid to upgrade, and why?

## 5 · Check yourself

1. What is the difference between a version range and a lockfile? **The range says what is acceptable; the lockfile records the exact version chosen for every package.**
2. What does a hash add to a pin? **It checks the file's bytes, so a different file under the same version is refused.**
3. Why use `npm ci` in a build? **It installs exactly the lockfile and fails if it disagrees with `package.json`, instead of changing it.**
4. What does a waiting period protect against, and what does it cost? **It avoids some short-lived bad releases, and it delays good releases too.**
5. Why is pinning without updating unsafe? **Flaws found in the pinned version are never fixed.**

## 6 · Record note

In section 10 of your [Security record](../../kit/security-record.md), write whether each build installs from a lockfile with hashes, your update rhythm, your waiting period and who merges updates. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- npm documentation, `npm ci`: https://docs.npmjs.com/cli/v12/commands/npm-ci and `min-release-age`: https://docs.npmjs.com/cli/v12/using-npm/config (checked 2026-12-22).
- `pip help install`, `--require-hashes` and `--uploaded-prior-to`, pip 26.2.2 (checked 2026-12-22).
- GitHub, Dependabot options reference, `cooldown` and `groups`: https://docs.github.com/en/code-security/dependabot/working-with-dependabot/dependabot-options-reference (checked 2026-12-22).

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A recipe that says any recent flour gives a slightly different cake each month. A receipt with the exact bag lets you bake the same one again.

A version range says what you accept, such as four point seventeen point fifteen or any later four. An exact pin names one version. A lockfile is the receipt: every package, direct and transitive, at one exact version, written by a tool.

A pin fixes the number. A hash fixes the bytes. It is a fingerprint of the file, and one changed byte changes it completely. With pip's require hashes option, a package with no matching hash is refused, and every package must be listed, so let a tool write the file. npm records an integrity hash for each package in its lockfile. In builds use npm c i, not npm install. It installs exactly what the lockfile says, never rewrites it, and stops if the two files disagree.

Pinning is only half the job. A pinned version never gets a fix either. So lock at any moment, and move forward on purpose. Take security fixes as soon as triage says so. Group minor and patch updates every week or two. Do major updates one at a time, reading the change notes.

Some malicious releases are noticed and pulled within hours or days. A waiting period means you take a version only after it has been public for a while, for example fourteen days. pip has an option for that, and npm has a minimum release age setting. Waiting is not proof of safety, and it delays good fixes too, so let security updates skip it.

Dependabot opens pull requests that raise versions. In its file you can set a weekly schedule, a cooldown in days and groups. The cooldown applies to version updates, not security updates. Even without one, Dependabot waits three days for version updates.

Why care? Unlocked builds are different builds. Hashes catch swapped files. Stale pins pile up into one big painful upgrade, and grabbing every release at once puts you first in line for a bad one.

In the hands-on part you compare a range with its lock in the practice lab, count the recorded hashes, which is zero there, make a hash yourself, and write the function that picks a version old enough to take.

</details>
