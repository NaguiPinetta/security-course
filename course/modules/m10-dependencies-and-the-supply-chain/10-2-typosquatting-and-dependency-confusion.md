# Lesson 10.2 · Typosquatting and dependency confusion

**Covers:** how a name can lead you to the wrong package: typosquatting (a look-alike name) and dependency confusion (a public package that takes the place of your private one); private names, scoped names, one index per name, and the registry settings to check; a Python exercise that flags names one edit away from an approved list. **Does not cover:** publishing anything to a registry, hashes and lockfiles ([Lesson 10.3](10-3-lockfiles-pinning-and-updates.md)), or how PyPI and pip work (the Python course, [Lesson 8.1](https://naguipinetta.github.io/python-developer-course/learn/modules/m08-packaging-and-environments/8-1-pypi-and-pip)).

## 1 · The idea

Think of a phone call to your bank. You can dial one digit wrong and reach a stranger who answers as the bank. Or your office can have an internal extension called "payroll", while someone outside sets up a line with the same name, and the switchboard connects you to whichever it finds "best". Package names go wrong in both ways.

**Typosquatting** is a package published under a name close to a popular one, hoping for a slip. The slip can be a swapped letter (`reqeusts` for `requests`), a missing or extra character, or a plausible variant such as adding `-python`. It can come from a person typing, from a copied command, or from an AI assistant that invents a name that sounds right. The installer does what you asked, because the name exists.

**Dependency confusion** concerns names that only exist inside your organisation. Suppose your team keeps a package `acme-billing` on a private registry. If an installer is configured to look in both the private registry and the public one, and somebody else publishes `acme-billing` publicly with a higher version number, the installer may take the public one. Nobody mistyped anything.

With pip, the setting to watch is `--extra-index-url`. An **index** is a place pip looks for packages. `--index-url` names the main one (PyPI by default), and `--extra-index-url` adds more. pip does not prefer one over another: it gathers candidates from all of them and takes the version it likes best. So this file asks for trouble:

```text
--extra-index-url https://pypi.internal.example.com/simple
acme-billing==1.4.0
```

The rule that fixes it is **one index per name**: for every package, exactly one place may answer.

- **Point pip at one index only.** Use `--index-url` (not the extra one) and give it a private server that serves your own names itself and passes everything else through from PyPI. It must never fetch your private names from outside.
- **Scope your npm names.** A **scope** is the `@acme/` prefix in `@acme/billing`. A scope can be tied to one registry in the project's `.npmrc` file, so every `@acme` package comes from there.
- **Own your scope or organisation on the public registry** too, so nobody else can use it.
- **Lock with hashes.** A file from somewhere else has a different hash and is refused (Lesson 10.3). This does not help on the day you first add or upgrade a package.

Settings can come from several places, and the one that bites is often not in the repository: a user's config file, an environment variable on a build machine, a line in a container file. Ask the tool what it actually sees:

```bash
.venv/bin/python -m pip config list
npm config get registry
```

For typosquatting, the defences are habits. Copy names from the project's own documentation. Review every new line in a dependency file. Keep a list of approved packages and flag new names that are **one edit** away from an approved one: one character added, removed or replaced, or two neighbours swapped. A check like this raises a question for a person; it cannot tell a trap from an honest package.

Note one trap in the comparison itself. PyPI treats `-`, `_` and `.` as the same and ignores upper and lower case, so `Python_Dateutil` and `python-dateutil` are one project. Normalise names before you compare them, or you flag harmless spellings.

## 2 · Why it matters

- **One install is enough.** A wrong package's build or install script, or its first import, runs with your rights (Lesson 10.1).
- **Build machines are the prize.** They install often, unattended, and hold publish and deploy credentials.
- **Nothing looks broken.** A malicious look-alike can contain the real library's code plus a little extra, so tests pass.
- **The fix is configuration.** One index per name costs an afternoon and keeps working.

## 3 · Try it

Fifteen minutes, offline. No package is installed and nothing is sent anywhere.

1. See which registry settings your own machine has:

```bash
cd ~/security-practice/helpdesk-lab
.venv/bin/python -m pip config list
npm config get registry
```

2. Watch a setting arrive from outside the repository. This environment variable lasts for one command only, and `config list` does not contact the address:

```bash
PIP_EXTRA_INDEX_URL=https://pypi.internal.example.com/simple .venv/bin/python -m pip config list
```

3. Make a small folder with a scoped registry and ask npm what it would use:

```bash
mkdir -p ~/security-practice/registry-demo
cd ~/security-practice/registry-demo
printf '@acme:registry=https://npm.internal.example.com/\n' > .npmrc
printf '{"name":"registry-demo","version":"1.0.0","private":true}\n' > package.json
npm config get @acme:registry
npm config get registry
```

4. In the app, do the exercise "flag names one edit away" below.

**What you should see:** (1) `config list` prints nothing if pip has no settings, or one line per setting. The npm line is `https://registry.npmjs.org/` unless someone changed it. (2) `:env:.extra-index-url='https://pypi.internal.example.com/simple'`, after any lines from step 1. The `:env:` prefix says it came from the environment. (3) First `https://npm.internal.example.com/`, then the public registry: only the `@acme` names go to the private one. (4) All five tests pass.

## 4 · On your service

Read-only first.

1. List your private package names. If there are none, say so in the record and do step 2 anyway.
2. Search the repository and the build configuration for `extra-index-url`, `index-url`, `registry=` and `.npmrc`. Also run the two `config` commands on a build machine if your team lets you, without printing any token they may show.
3. For each private name, write which single place may answer for it.
4. Changing a registry setting can break every build. Agree with your team first, and try it on one branch.

Questions to bring to the team: Could a public package stand in for any of our private names today? Who owns our scope or organisation name on the public registry? Who looks at a new dependency line before it is merged?

## 5 · Check yourself

1. What is typosquatting? **Publishing a package under a name close to a popular one so that a slip installs it.**
2. How can dependency confusion happen without anyone mistyping? **The installer also searches a public registry, where someone has published your private name with a version it prefers.**
3. Why is `--extra-index-url` risky for private packages? **pip does not give either index priority, so the public one can win.**
4. What does an npm scope registry setting do? **It sends every package under that scope to one chosen registry.**
5. Your check flags a new name one edit from an approved package. What now? **A person checks who publishes it and whether it was intended; the flag alone proves nothing.**

## 6 · Record note

In section 10 of your [Security record](../../kit/security-record.md), write your private package names (or "none"), the one index or registry that may answer for each, and where that setting lives. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- `pip help install`, `--index-url` and `--extra-index-url`, pip 26.2.2 (checked 2026-12-22).
- npm documentation, scopes and per-scope registries (`npm help scope`), npm 10.9.8 (checked 2026-12-22).
- PyPI, project name normalisation (PEP 503): https://pypi.org/

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

Dial one digit wrong and a stranger can answer as your bank. Package names go wrong in a similar way, and in a second way that needs no mistake at all.

Typosquatting is a package published under a name close to a popular one, hoping for a slip. A swapped letter, a missing character, a plausible variant. The slip can come from your fingers, from a copied command, or from an AI assistant that invents a name that sounds right. The installer does what you asked, because the name exists.

Dependency confusion is about names that exist only inside your organisation. Your team keeps a billing package on a private registry. The installer is set to look there and on the public registry too. Somebody publishes the same name publicly, with a higher version number, and the installer may take that one. In pip the setting to watch is extra index U R L. pip gives neither index priority. It takes the version it likes best.

The rule that fixes this is one index per name. For every package, exactly one place may answer. With pip, use a single index U R L, a private server that serves your own names itself and passes the rest through. With npm, put your names under a scope, such as at acme, and tie that scope to one registry. Own that scope or organisation name on the public registry too. Hashes in a lockfile help, though not on the day you first add or upgrade something.

Settings often hide outside the repository, in a user's config file or an environment variable on a build machine. So ask the tool what it sees: pip config list, and npm config get registry.

Against typosquatting the defences are habits. Copy names from the project's own documentation, review every new dependency line, and flag names that are one edit away from an approved list. Normalise names first, because PyPI treats dashes, underscores and dots as the same. A flag is a question for a person, not a verdict.

Why care? One install is enough to run someone else's code with your rights, and build machines hold publish and deploy credentials. The fix is mostly configuration.

In the hands-on part you read your own settings, watch one arrive from the environment, set up a scoped registry in a small folder, and write the one edit check in Python. Nothing gets installed and nothing is published.

</details>
