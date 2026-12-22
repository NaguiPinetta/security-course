# Security record

**Question it answers:** what does this service need protecting from, what have we checked, what did we fix,
and what is still open? One living document for the service you secure during the course. Each lesson's
**Record note** adds a line; each module's milestone completes a section. Keep it in your service's repository
as `docs/security/record.md`.

Mark every line **decided**, **guess (?)** or **open**, with a name next to each open item. Never paste secrets,
personal data or real exploit details here: write where they are kept instead.

## Service

| Question | Answer | Status |
|---|---|---|
| Service name and what it does | | |
| Who owns it (team, on-call) | | |
| Where it runs | | |
| Who uses it, and what data it holds | | |

## 0 · Scope and rules of engagement
## 1 · What we protect, and the top risks
## 2 · Exposure: ports, protocols, names and paths in
## 3 · Cryptography in use
## 4 · Threat model summary
## 5 · Identity, sessions and access
## 6 · API checklist results
## 7 · Injection and browser-side findings and fixes
| Where | Finding | Fix | Status |
|---|---|---|---|
## 8 · Server-side findings and the PR review checklist
## 9 · Secrets inventory and rotation
## 10 · Dependencies, SBOM and supply chain
## 11 · CI security gates and their exceptions
## 12 · Platform: who owns which control
## 13 · Logging and detection
## 14 · Vulnerability management and testing
## 15 · Incident response: runbook, contacts, last tabletop
## 16 · AI features
## 17 · Controls mapped to frameworks
