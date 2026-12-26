# Lesson 0.4 · Setting up the lab and the scanners

**Covers:** installing the course's four scanners and what each one looks for; how a checksum protects a download; making your own copy of helpdesk-lab; starting and stopping it; the safety rails that keep a vulnerable app harmless; running a scan and the `check` command. **Does not cover:** what the findings mean (each scanner has its own lesson, from [Lesson 7.2](../m07-secure-coding-injection-and-the-browser/7-2-sql-injection.md) on); running scanners in a build pipeline ([Module 11](../m11-ci-security-gates/README.md)).

## 1 · The idea

A chemistry student doesn't start with the experiment. They start with the room: goggles, a fume hood, and a tap that works. A place where a mistake stays small.

This lesson builds that room. It has three parts: the scanners, the lab and the checker.

**The scanners.** A scanner is a program that reads your files and reports patterns that often mean trouble. You use four:

| Tool | Reads | Finds |
|---|---|---|
| Semgrep | Source code | Risky code patterns, using the course's own rules |
| gitleaks | Files and git history | Strings that look like secrets |
| OSV-Scanner | Lockfiles | Dependencies with publicly known vulnerabilities |
| Trivy | Dockerfiles, Kubernetes and Terraform files | Unsafe settings |

A scanner is a smoke alarm. It's fast and it never gets bored, but it doesn't know your building. It can beep at toast, and it can miss a fire in a room without a sensor. You'll learn when to trust each one.

**Trusting the download.** You are about to install programs from the internet for security work, so ask the obvious question: how do you know that you got the real ones? The installer uses a **checksum**, a short fingerprint computed from every byte of a file. Change one byte and the fingerprint is different. The expected fingerprints are written in the course's own code. The installer computes the fingerprint of what arrived and stops if they don't match.

Note where the expected value comes from. If it were fetched from the same website as the file, someone who replaced the file could replace the value too. This isn't theory. In March 2026, attackers published a malicious release of Trivy itself. Lesson 10.6 tells that story.

The versions are **pinned**: exact numbers, chosen on purpose. The installer also fetches two databases of known vulnerabilities. After that, the scanners work offline, and nothing you scan leaves your computer.

**The lab, and its safety rails.** helpdesk-lab has real bugs, so it also has rails that you should not remove:

- It listens only on `127.0.0.1`, the address that means "this computer". Other machines can't reach it. Ask for another address and it refuses to start.
- It answers only requests that are addressed to this computer by name. That stops a trick in which a web page in your browser tries to talk to local programs.
- Its file bugs can't leave the lab's own folder, and its fetching bug can reach only the lab itself.

The rails live in one file, `lab_guard.py`. They make the lab safe to be wrong in. They don't make it safe to publish, so never deploy it, never share its port and never put real data in it.

**The checker.** `check.mjs` answers "did I really fix it?" It starts its own copy of your lab on a free local port, sends the same probe the lesson used, runs the scanners, and prints a tick or a cross with a hint. It refuses to contact anything that isn't your own machine.

## 2 · Why it matters

- **A lab makes you bold.** You can break things on purpose only where breaking them hurts nobody.
- **Security tools are targets too.** They run with your permissions and read your code. Install them with care.
- **Same versions, same results.** Pinned tools mean that your output looks like the output in the lesson.

## 3 · Try it

About twenty minutes, most of it downloading. You need Node 22 or later, Python 3.10 or later, and git. On Windows, use WSL 2.

1. Install the scanners. This step needs the network:

```bash
node ~/security-course/practice/tools.mjs install
```

2. Ask what is installed:

```bash
node ~/security-course/practice/tools.mjs verify
```

3. Make your own copy of the lab. This also needs the network once, for Flask:

```bash
node ~/security-course/practice/setup.mjs helpdesk-lab
```

4. Start it, and leave this terminal open:

```bash
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py
```

5. In a second terminal, ask whether it's alive:

```bash
curl -s http://127.0.0.1:5050/health
```

6. Test a safety rail. Address the same request to another name:

```bash
curl -s -o /dev/null -w '%{http_code}\n' -H 'Host: helpdesk.example.com' http://127.0.0.1:5050/health
```

7. Test the other rail. Ask the lab to listen on every network address:

```bash
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py --host 0.0.0.0
```

8. Run your first scan, and then the check for this lesson:

```bash
node ~/security-course/practice/scan.mjs semgrep
node ~/security-course/practice/check.mjs 0.4
```

9. Stop the lab with Ctrl+C in the first terminal.

**What you should see:** (1) One line per tool, saying that it's downloading and checking the SHA-256, then a tick. If a checksum doesn't match, nothing is installed and the message tells you not to retry from another source. (2) Six ticks: `trivy 0.77.0`, `osv-scanner 2.7.1`, `gitleaks 8.30.1`, `semgrep 1.187.0`, and the two databases. (4) `helpdesk-lab on http://127.0.0.1:5050/ (loopback only, sample data)`, and a line about an internal metadata service that belongs to the lab. (5) `{"ok":true}`. (6) `400`: the request reached the app and the guard refused it. (7) `Refusing to listen on 0.0.0.0: helpdesk-lab is deliberately vulnerable and only runs on 127.0.0.1 or ::1.` (8) The scan lists findings in `app.py`, `templates/ticket.html` and other files, each with the lesson that explains it. Leave them for now. The check ends with `4 of 4 checks pass.`

## 4 · On your service

Read only. Find out which of these alarms your service already has.

1. Look in the repository and its build pipeline for a code scanner, a secret scanner and a dependency scanner. Write down the ones you find, and who reads their output.
2. Pick one tool that your team installs from the internet, such as a build plugin. Is its version pinned? Does anything check a fingerprint?
3. Run a read-only scan of your service's folder on your own machine. The course's rules cover Python and web templates: `node ~/security-course/practice/scan.mjs semgrep <path to your code>`.

Nothing leaves your computer. Still, check that your organisation lets you run new tools on its code before step 3.

Questions to bring to the team: Which scanners run today, and who looks at the results? When did one last change what we did? Would we notice if a tool we download were swapped?

## 5 · Check yourself

1. What does a checksum prove? **That the file you received is byte for byte the file whose fingerprint was recorded.**
2. Why are the expected checksums written in the course's code and not fetched with the file? **Whoever can replace the file on a website could replace a checksum stored next to it.**
3. What does the address `127.0.0.1` mean? **This computer: other machines cannot reach a program that listens only there.**
4. A scan reports nothing. Is the code safe? **No. A scanner finds only the patterns it knows.**
5. Why should you never deploy the lab, even with its safety rails? **Its bugs are real; the rails make it safe on your own machine, not on a network.**

## 6 · Record note

In section 0 of your [Security record](../../kit/security-record.md), list the scanners that already run on your service, who reads the results, and which tools are missing. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- Pinned versions and checksums: `practice/tools.mjs` and `docs/toolchain.md` in the course repository.
- Trivy security advisory GHSA-69fq-xp46-6x23 (March 2026): https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23 (checked 2026-12-17).
- Semgrep: https://semgrep.dev/docs · gitleaks: https://github.com/gitleaks/gitleaks · OSV-Scanner: https://google.github.io/osv-scanner/ · Trivy: https://trivy.dev

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A chemistry student doesn't start with the experiment. They start with the room: goggles, a fume hood, a tap that works. A place where a mistake stays small. In this lesson, you build that room.

It has three parts: the scanners, the lab and the checker.

A scanner is a program that reads your files and reports patterns that often mean trouble. You'll use four. Semgrep reads source code. Gitleaks looks for secrets in files and in git history. OSV-Scanner finds dependencies with known vulnerabilities. And Trivy checks Dockerfiles, Kubernetes files and Terraform files for unsafe settings.

Think of a scanner as a smoke alarm. It's fast and never bored, but it doesn't know your building. It can beep at toast, and it can miss a fire in a room without a sensor.

You're about to install programs from the internet, so ask the obvious question. How do you know you got the real ones? The installer uses a checksum, a short fingerprint computed from every byte of the file. The expected fingerprints are written in the course's own code. If what arrives doesn't match, the installer stops. That matters, because in March 2026 attackers published a malicious release of Trivy itself. We'll tell that story in Module 10.

Next, the lab. Helpdesk-lab has real bugs, so it also has safety rails. It listens only on the address that means "this computer", so other machines can't reach it. It refuses requests addressed to any other name. Its file bugs can't leave the lab's folder, and its fetching bug can reach only the lab itself. The rails make it safe to be wrong in. They don't make it safe to publish, so never deploy it, and never put real data in it.

You'll test the rails yourself. Ask the lab to listen on every network address, and it refuses, and tells you why. Send a request addressed to another name, and you get a four hundred: the app heard you and said no.

Last, the checker. It answers one question: did I really fix it? It starts its own copy of your lab, sends the same probe the lesson used, runs the scanners, and prints a tick or a cross with a hint.

Your first scan will list findings in several files. Leave them. Each one has its lesson. What matters today is that the tools are installed, the lab starts, and all four checks pass. Then stop the lab, and you're ready.

</details>
