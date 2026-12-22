# Pinned toolchain

Everything the course downloads, with exact versions. Checksums live next to the code that verifies them.

| Tool | Version | Source | Verified by |
|---|---|---|---|
| Trivy | 0.77.0 | GitHub release | SHA-256 in `practice/tools.mjs` |
| OSV-Scanner | 2.7.1 | GitHub release | SHA-256 in `practice/tools.mjs` |
| gitleaks | 8.30.1 | GitHub release | SHA-256 in `practice/tools.mjs` |
| Semgrep CE | 1.187.0 | PyPI | exact version, own virtual environment |
| Flask and its dependencies | 3.1.3 | PyPI | `practice/helpdesk-lab/requirements.txt` |
| Pyodide | 314.0.8 | npm | `app/package-lock.json` |
| OWASP ZAP (optional, Lesson 14.4) | 2.17.1 | Docker Hub `zaproxy/zap-stable` | digest `sha256:d0fa70b1d435b883ed66ab97f8b50a5406dc75e9fbaeef80a8884293c8f9437c` (2026-12-22; no published advisories) |
| Trivy DB, OSV DBs (PyPI, npm) | fetched once by `tools.mjs install` | mirror.gcr.io / ghcr.io, osv-vulnerabilities bucket | the tools themselves |

Checked against each project's security advisories on 2026-12-17.
