# Security for builders

A hands-on course for people who build and run software. You secure one service, your own, from end to end:
threat model, API checklist, secure-coding fixes, secrets, dependencies and SBOM, CI security gates, logging and
detection, and an incident runbook you test in a tabletop exercise.

**How it works.** Each lesson has a short video (later), a page, a "Try it" exercise against your own practice
lab, an "On your service" step for the service you look after at work, a quick check, and one note for your
[Security record](kit/security-record.md). Each module ends with a milestone that adds one tool to your
[security kit](kit/README.md): a template, a policy or a ready file for your repository. The [capstone](capstone/README.md) puts them together.

**Defensive first.** Every attack in this course runs only against `helpdesk-lab`, a deliberately vulnerable
practice app on your own computer at `127.0.0.1`. You write rules of engagement before any test
([Lesson 0.2](modules/m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md)). Never
point these tools at systems you don't own.

**Linked, not repeated.** Docker, AWS, API Design, Linux, Git and GitHub, Running services in production,
Working with data, AI Engineering, AI Agents and System Design each teach part of security. This course links to
their lessons and teaches what sits between them.

**What you need:** a computer with macOS or Linux (Windows: WSL 2), Node 22 or later, Python 3.10 or later, git,
and about 1 GB of disk for the scanners and their databases. A service you build or run at work helps, but the
lab is enough.

**Start here:** [Module 0 · Orientation and the lab](modules/m00-orientation-and-the-lab/README.md).
