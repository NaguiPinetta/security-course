# Curriculum decisions

Approved by the owner on 2026-12-17 ("Yes, build it"): https://claude.ai/artifact/Um2aYJ4os86xCLEFoQS4Qk

## Audience and stance
- People who build and run software: developers, operators, tech leads. They can read code; no security
  background is assumed. Not a penetration-testing career course.
- **Defensive first.** Offence is taught only to understand and test the learner's own systems: the local
  practice lab on 127.0.0.1, or a legal CTF platform. Each test starts with written rules of engagement
  (scope, time, off-limits, stop conditions). Lessons give no payload collections and no evasion techniques,
  and nothing in them targets third-party systems.
- Career and certification nodes of the Cyber Security roadmap, CTF platforms and the programming-language list
  become one orientation page (Lesson 14.6).

## Running example
- **Your service at work**: each lesson ends with "On your service" and a "Record note" that feeds the
  [Security record](../course/kit/security-record.md), one section per module.
- **helpdesk-lab** (`practice/helpdesk-lab/`): an original Flask + SQLite support-ticket app with planted bugs,
  added module by module (each marked `PLANTED (Lesson N.M)`). Loopback only.
- Order of the running example: STRIDE threat model (M4) → API checklist (M6) → secure-coding fixes (M7, M8) →
  secrets (M9) → dependencies, SBOM, supply chain (M10) → CI gates (M11) → logging and detection (M13) →
  incident runbook and tabletop (M15) → capstone.

## Check levels
1. **Browser**: validators in `app/src/lib/check/` (headers, CORS, JWT settings, Actions security, spot the
   bug, kit documents) and Python exercises run in Pyodide 314.0.8 (self-hosted).
2. **Local**: `node practice/check.mjs <lesson>` runs the pinned scanners offline (Semgrep CE with course rules,
   gitleaks, OSV-Scanner, Trivy) and probes the lab on loopback only.
3. **Tests**: every validator, exercise and local check has a passing and a failing case in `app/test/`.

## Pinned tools (2026-12-17)
Trivy 0.77.0, OSV-Scanner 2.7.1, gitleaks 8.30.1 (release binaries, SHA-256 written in `practice/tools.mjs`),
Semgrep CE 1.187.0 (PyPI), Flask 3.1.3 and its dependencies (`practice/helpdesk-lab/requirements.txt`). Trivy
had a supply-chain compromise in March 2026 (GHSA-69fq-xp46-6x23: malicious v0.69.4 release, hijacked
`trivy-action` and `setup-trivy` tags, malicious Docker Hub images v0.69.5 and v0.69.6). Lessons 10.6 and
11.2 use it as the worked example for SHA pinning and verification.

## Reuse map: link, don't repeat
Pages URL pattern: `https://naguipinetta.github.io/<repo>/learn/modules/<module>/<lesson>`.

| Course (repo) | Linked from here | This course adds |
|---|---|---|
| API Design (`api-design-course`) | 1.5 cookies and CORS; 6.1–6.6 auth methods, JWT, OAuth, OIDC, API keys; 7.1–7.5 authorisation; 10.1–10.3 API security, Top 10, rate limits; 12.x personal data; kit `api-security-review` | Testing those controls in the lab; header, CORS and JWT-settings linting; the API security checklist (M6) |
| AWS (`aws-course`) | 1.2 shared responsibility; 1.4 safe account; 2.1–2.8 IAM and least privilege; 3.7 security groups; 6.3 encryption with KMS; 10.x logs; 14.1 ECR scanning; 17.3 security baseline | Cloud as one row of the platform controls map; IaC scanning |
| Docker (`docker-course`) | Image and runtime security | Image scanning as a CI gate; SBOM from an image |
| Running services in production (`production-course`) | Secret stores, Kubernetes security, CI/CD | Rotation policy, pipeline threats, security gates |
| Linux (`linux-course`) | 4.1–4.2 permissions; 9.x users and sudo; 13.7 firewall; 13.8 SSH; 14.4 auth logs; 14.5 server review; 16.x container isolation | OS hardening row; reading auth logs for detection |
| Git and GitHub (`git-github-course`) | 1.4 never-commit list; 5.1 2FA and keys; 8.1–8.3 access and CODEOWNERS; 10.x hooks; 11.5 Actions secrets; 14.1 Dependabot and scanning | gitleaks in a pre-commit hook and CI; workflow hardening |
| Working with data (`data-course`, planned) | 5.5 parameters and least privilege; 11.1 roles; 11.2 pg_hba and SSL; 11.3 row-level security | 7.2 SQL injection: the attack side, ORM pitfalls, testing |
| AI Engineering (`ai-engineering-course`) | Context security; threat modelling for LLM apps; red teaming; kit eval and threat plan | M16: AI features in the same threat model, PR checklist and CI |
| AI Agents (`ai-agents-course`) | 14.1 prompt injection; 14.2 lethal trifecta; 14.5 agent identity; 14.6 red teaming; 8.1 sandboxing; 4.7 MCP security | Same as above |
| System Design (`system-design-course`) | 9.3 security monitoring; 12.4 rate limiting; kit `reliability-checklist`, design review section 13 | Detection rules, alert triage, incident response |

The exact lesson files are looked up in the sibling repos when a page is written; `npm test` lists dead links.

## Defaults
English; videos later and only with the owner's approval; the engine is copied from git-github-course
(bced833) plus python-developer-course's runner (0de1082).
