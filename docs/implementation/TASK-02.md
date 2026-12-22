# TASK-02 · Finish the lab, then Modules 0 to 4

**Mode:** Claude plans and reviews; Sonnet subagents write, one per module.

## Why
Production resumed on 2026-12-22 (the owner's goal: every course ready for videos, no video making).

## Scope
- Template changes 1 to 3, the current publish guard, and "Placeholders always".
- helpdesk-lab: every planted bug the later modules need, in one step, so module writers never edit shared
  files: API access control, mass assignment, JWT verification, CORS and headers, limits, sessions, reset codes,
  shell, pickle, SSRF, path traversal, uploads, error leaks, logging, and practice deploy files.
  `lab_guard.py` limits what those bugs can reach: loopback Host only (stops DNS rebinding), files inside the lab
  folder only, previews to the lab's own ports only. Command and pickle bugs are command-line tools, never web
  routes, so no web page can reach them.
- `secrets-lab` and `deps-lab` are written by code at setup, so the public repo holds no fake secret or
  vulnerable lockfile.
- Lab client: CSRF token, JSON, upload, app log. `scan.mjs`: `--only`, `sbom`.
- Modules 0 to 4: 29 lessons with video scripts, keys, checks, module READMEs and five kit tools.

## Done when
`npm test` and `npm run build` pass; the guard passes; every lesson has its script; REPORT-02 written.
