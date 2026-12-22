# Security for builders

A hands-on course for people who build and run software. You secure one service, your own, from end to end:
threat model, API checklist, secure-coding fixes, secrets, dependencies and SBOM, CI security gates, logging and
detection, and an incident runbook with a tabletop exercise.

It combines three roadmap.sh topic lists (Cyber Security, API Security Best Practices, DevSecOps), seen from the
builder's side. Defensive first: every attack is shown only against your own practice lab on `127.0.0.1`.
Where another course already teaches a topic (Docker, AWS, API Design, Linux, Git and GitHub, Running services in
production, Working with data, AI Engineering, AI Agents, System Design), this course links to it.

- Course pages: [`course/`](course/README.md), outline in [`docs/outline.md`](docs/outline.md).
- The app (key-point cards, checks, Python in the browser): [`app/`](app/README.md).
- Practice lab, scanners and the local checker: [`practice/`](practice/README.md).
- How it is built: [`AGENTS.md`](AGENTS.md), [`docs/`](docs/).

All text and code are original. The practice lab is deliberately vulnerable: it runs only on loopback and must
never be deployed.
