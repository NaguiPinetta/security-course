# Lesson 10.1 · Dependency risk

**Covers:** what a dependency is and why most of your running code was written by others; direct and transitive dependencies; the ways a dependency can hurt you (known flaws, abandoned projects, malicious updates, install scripts); how to judge a package before you add it; walking a dependency graph to find who pulls a package in. **Does not cover:** look-alike names and private package names ([Lesson 10.2](10-2-typosquatting-and-dependency-confusion.md)), lockfiles and updates ([Lesson 10.3](10-3-lockfiles-pinning-and-updates.md)), scanning for known flaws ([Lesson 10.4](10-4-scanning-dependencies-with-osv-scanner.md)), or reading an AI assistant's change to your dependency file (the Python course, [Lesson 8.7](https://naguipinetta.github.io/python-developer-course/learn/modules/m08-packaging-and-environments/8-7-coding-with-ai-dependencies)).

## 1 · The idea

Picture a restaurant that buys sauce instead of cooking it. It saves hours. It also means the kitchen serves something it never watched being made, and the sauce maker buys ingredients from suppliers the restaurant has never heard of.

A **dependency** is code someone else wrote that your program needs. The code around it that gets it to you (the author's account, the build system, the package registry, your installer) is the **software supply chain**. A **registry** is the public shop where packages are published: PyPI for Python, npm for JavaScript.

A **direct dependency** is one you asked for by name. A **transitive dependency** is one that arrived because something you asked for needs it. `helpdesk-lab` (the course's practice service) imports Flask. Ask the installer what Flask needs, and what needs MarkupSafe:

```text
Name: Flask
Requires: blinker, click, itsdangerous, jinja2, markupsafe, werkzeug
Required-by:
---
Name: MarkupSafe
Requires:
Required-by: Flask, Jinja2, Werkzeug
```

You chose one package and got seven. Each runs with the same rights as your own code: it can read the same files, the same environment variables and the same database. Together they form a **dependency graph**: your program at the top, arrows to what each package needs. A lockfile or a tool can print this graph; reading it tells you which line of yours to change.

A dependency can hurt you in four different ways, and each needs a different defence.

- **A known flaw.** Someone found a bug with security impact and published it with an identifier. The fix is usually a newer version. A scanner finds these (Lesson 10.4).
- **An abandoned package.** Nobody answers issues or releases fixes. Nothing is wrong today, and nothing will be fixed tomorrow. A scanner says nothing about this.
- **A malicious update.** An attacker who takes over an author's account or build system, or a new maintainer with bad intent, publishes a release that steals data. The package name is right and the version is new. A scanner knows only after somebody has noticed and reported it.
- **An install script.** Some packages run code on your machine while being installed, before your program has imported them.

That last one depends on the tool. Installing a Python **source package** (an sdist, as opposed to a ready-built **wheel**) runs the package's build code. `pip install --only-binary :all:` refuses source packages. In npm, version 12 blocks dependencies' install scripts until you approve them with `npm approve-scripts`; earlier versions ran them unless you passed `--ignore-scripts`. A wheel or a script-free npm package still runs its code when you import it, so this closes one door, not all of them.

**Judging a package before you add it** takes about ten minutes:

1. **Do you need it?** Twenty lines you can read and test may be cheaper than a package you must watch for years.
2. **Is it the right one?** Follow the link from the project's own documentation to the registry page, not a search result.
3. **Is someone looking after it?** Look at the date of the last release, how issues are answered, and whether more than one person can release.
4. **What comes with it?** Count its transitive dependencies. Check for install scripts or a source-only release.
5. **What is its record?** Past advisories are normal. What matters is how quickly fixes came.
6. **May you use it?** Check the licence.

The OpenSSF Scorecard project automates some of these questions for public repositories, such as whether code is reviewed and releases are signed. A score is a hint, not a verdict. A popular, well-kept package can still ship a malicious release, and a tiny quiet one can be perfectly safe.

## 2 · Why it matters

- **It ranks high.** Software Supply Chain Failures is A03 in the OWASP Top 10:2025.
- **You inherit flaws you never chose.** Most of the packages in a graph are transitive, and they are the ones nobody on the team remembers adding.
- **The code runs with your rights.** A malicious release in a build job can read the secrets that job holds.
- **Adding is easy, removing is hard.** After a year of use, swapping a dependency is a project. Ten minutes of judging is cheap by comparison.

## 3 · Try it

Fifteen minutes, offline. You read a dependency graph from your own lab.

1. Look at what the lab asks for:

```bash
cd ~/security-practice/helpdesk-lab
cat requirements.txt
```

2. Ask the installed environment how two packages are related. This only reads what is already there:

```bash
.venv/bin/python -m pip show flask markupsafe
```

3. The lab's code imports two packages by name. Find them:

```bash
grep -hE "^from (flask|werkzeug)" app.py
```

4. Make the Module 10 lab, a folder of dependency files that you read and scan but **never install**:

```bash
node ~/security-course/practice/setup.mjs deps-lab
cd ~/security-practice/deps-lab
cat requirements.txt package.json
```

5. In the app, do the exercise "who pulls this package in?" below: write the function that finds every path to a package.

**What you should see:** (1) Seven lines, each a name, `==` and a version: blinker, click, Flask, itsdangerous, Jinja2, MarkupSafe, Werkzeug. (2) The `Requires` and `Required-by` lines shown in section 1, along with versions and your own file paths. (3) Lines beginning `from flask` and `from werkzeug`. So Werkzeug is both imported by the lab and pulled in by Flask: an upgrade of either one affects it. (4) `deps-lab` names four Python packages (flask, jinja2, requests, pyyaml) and two JavaScript ones (lodash, ms). Several are old on purpose. Nothing here says what these pull in themselves, because nothing has resolved them: a list of direct names is not a graph. (5) All four tests pass.

## 4 · On your service

Read-only first, on the service you chose in [Lesson 0.3](../m00-orientation-and-the-lab/0-3-your-service-and-the-security-record.md).

1. Count direct and total dependencies. In Python, compare your `pyproject.toml` or `requirements.in` with `pip list` in the service's environment (or your lock file). In Node, `package.json` against `package-lock.json`.
2. Pick the three packages that handle the most sensitive work, such as parsing untrusted input, sign-in or payments. Run the six questions on each.
3. Pick one transitive package you have never heard of and find who needs it: `pip show <name>`, `uv tree` or `npm explain <name>`.
4. Ask who reviews a change that adds a dependency. Agree with your team before making it a rule.

Questions to bring to the team: Which dependency would hurt most if its next release were malicious? Which ones has nobody updated in two years? Do our builds run install scripts, and do they need to?

## 5 · Check yourself

1. What is a transitive dependency? **A package you did not ask for, installed because something you did ask for needs it.**
2. Why does a vulnerability scanner not protect you from a brand-new malicious release? **It matches versions against reported problems, and nobody has reported this one yet.**
3. What is an install script, and why does it matter? **Code a package runs during installation, so it can act on your machine before your program imports anything.**
4. Name two signs that a package may be abandoned. **No release for a long time, and issues or security reports left unanswered.**
5. Your scanner flags a package you never added. What do you do first? **Find who pulls it in, because the line to change is usually the direct dependency above it.**

## 6 · Record note

In section 10 of your [Security record](../../kit/security-record.md), write your service's direct and total dependency counts, the three most sensitive packages with their owner or maintainer status, and whether install scripts run in your builds. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- OWASP Top 10:2025, A03 Software Supply Chain Failures: https://owasp.org/Top10/2025/ (checked 2026-12-22).
- npm documentation, npm 12, `npm approve-scripts`: https://docs.npmjs.com/cli/v12/commands/npm-approve-scripts (checked 2026-12-22).
- `pip help install`, `--only-binary`, pip 26.2.2 (checked 2026-12-22).
- OpenSSF Scorecard: https://openssf.org/

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A restaurant that buys its sauce saves hours. It also serves something it never watched being made, built from suppliers it has never heard of. Software does the same thing every day.

A dependency is code someone else wrote that your program needs. A direct dependency is one you asked for by name. A transitive dependency arrived because something you asked for needs it. In our practice service we chose Flask, one package, and got seven. MarkupSafe alone is needed by three of them: Flask, Jinja two and Werkzeug. And every one of those packages runs with the same rights as your own code. It can read the same files, the same environment variables and the same database.

A dependency can hurt you in four ways. It can have a known flaw, which a scanner will find and a newer version usually fixes. It can be abandoned, so nothing will ever be fixed, and a scanner says nothing about that. It can receive a malicious update, when someone takes over the author's account or build system. The name is right and the version is new, and nobody has reported it yet. And it can run an install script, code that acts on your machine before your program imports anything.

Install scripts depend on the tool. In Python, installing a source package runs its build code, and you can tell pip to accept only ready-built wheels. In npm, version twelve blocks dependencies' install scripts until you approve them. Code still runs when you import a package, so this closes one door, not all.

Before you add a package, spend ten minutes. Do you need it at all? Is it the right one, reached from the project's own documentation? Is someone looking after it? What comes with it? How quickly were past problems fixed? May you use its licence? Tools like OpenSSF Scorecard answer some of this, but a score is a hint, not a verdict.

Why bother? Software supply chain failures are number three in the OWASP Top ten for 2025. Adding a dependency takes a minute, and removing one a year later is a project.

In the hands-on part you read a graph from your own lab, set up a second lab whose packages you scan and never install, and write a small function that finds every path to a package. That is the question you ask when a scanner flags something you never added: who pulls it in?

</details>
