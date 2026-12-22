# Practice: the lab, the scanners and the checker

Everything here runs on your own computer, offline once installed, and talks only to `127.0.0.1`.

## Set up once (needs network)
```bash
node ~/security-course/practice/tools.mjs install
node ~/security-course/practice/setup.mjs helpdesk-lab
```
`tools.mjs install` downloads the pinned scanners (Trivy 0.77.0, OSV-Scanner 2.7.1, gitleaks 8.30.1, Semgrep CE
1.187.0), checks each download against the SHA-256 written in `tools.mjs`, and fetches the vulnerability
databases. Everything goes into `~/security-practice/.tools` (or `$SECURITY_TOOLS`).
`setup.mjs helpdesk-lab` copies the lab to `~/security-practice/helpdesk-lab` as a fresh git repo and makes its
Python environment with Flask 3.1.3.

## Every day
| Command | What it does |
|---|---|
| `cd ~/security-practice/helpdesk-lab && .venv/bin/python app.py` | Start the lab on http://127.0.0.1:5050 (Ctrl+C stops it) |
| `node ~/security-course/practice/scan.mjs semgrep [folder]` | The course's Semgrep rules, offline |
| `node ~/security-course/practice/scan.mjs gitleaks [folder]` | Secrets in the git history |
| `node ~/security-course/practice/scan.mjs osv [folder]` | Known vulnerabilities in lockfiles |
| `node ~/security-course/practice/scan.mjs trivy-config [folder]` | Misconfigurations in Dockerfiles and IaC |
| `node ~/security-course/practice/check.mjs <lesson>` | Check a lesson's exercise (`--list` lists them) |
| `node ~/security-course/practice/tools.mjs verify` | Which tools are installed at the pinned versions |

## Safety
- **helpdesk-lab is deliberately vulnerable.** It refuses to listen on anything but a loopback address. Never
  deploy it, never forward its port, never put real data in it. Its sample users are `alice` /
  `alice-practice-pw` and `bob` / `bob-practice-pw`.
- The checker makes HTTP requests through one function (`lib/net.mjs`) that refuses any host that is not
  loopback after name lookup, and checks every redirect again.
- Scanners always run with their offline flags; nothing you scan leaves your machine.
- `setup.mjs` refuses to write into a folder that exists and never deletes anything. To start over, rename the
  old folder.
