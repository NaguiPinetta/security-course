# REPORT-01 · Scaffold, engine, checks, lab and the exemplar lesson

Task: [TASK-01](TASK-01.md). Date: 2026-12-17. Approved plan: https://claude.ai/artifact/Um2aYJ4os86xCLEFoQS4Qk

## Done
- **Repo and engine.** `security-course` with git-github-course's app (bced833) and the Python course's
  in-browser runner (0de1082, Pyodide 314.0.8 self-hosted). Course settings in `app/course.config.js`.
  Exercise splicing handles both `py` and `input` cards at the same spot.
- **Outline.** `tools/curriculum.py`: 18 modules, 101 lessons in five parts, capstone, Security record and
  18 kit tools. `course/SUMMARY.md` and `docs/outline.md` are generated.
- **Browser checks** (`app/src/lib/check/`): security headers and CORS (`headers.js`), JWT verification
  settings and decoding (`jwt.js`), GitHub Actions security (`actions.js`: SHA pins, permissions, script
  injection, secrets in logs, PR-target checkout, OIDC), spot the bug (`spot.js`), threat model, rotation policy
  and runbook (`docs.js`). Spot-the-bug cards now show the snippet with line numbers (`code` on the card).
- **Local checker** (`practice/`): pinned Trivy 0.77.0, OSV-Scanner 2.7.1, gitleaks 8.30.1 (SHA-256 verified)
  and Semgrep CE 1.187.0; all scanners run with offline flags. `net.mjs` is the only HTTP path and refuses
  anything but loopback, re-checking each redirect. `scan.mjs` prints scanner findings in plain lines.
- **helpdesk-lab**: original Flask 3.1.3 + SQLite app with planted bugs for 7.2 (SQL injection), 7.4 (the
  safe filter) and 7.5 (CSRF). It refuses non-loopback hosts (exit 2). Two course Semgrep rules.
- **Exemplar, Lesson 7.2 · SQL injection**: page, keys file, Python exercise `1-build-a-safe-search`,
  spot-the-bug card (Node/pg), and local check `7.2` (Semgrep, probe, normal search).
- **Docs**: README, AGENTS, curriculum decisions with the reuse map, style guide, practice and check READMEs,
  course README, kit README, Security record, Module 7 README, capstone stub.
- **Publish guard** installed with `university/guard/install.sh`; `.github/publish-guard.sh tree` → `ok`.
- Commits use `138220271+NaguiPinetta@users.noreply.github.com` (set before the first commit; there were no
  earlier commits to rewrite, which answers the {ops-notes} session's question).

## Evidence
- `cd app && npm test`: 42 tests, 42 pass, 0 fail (check validators, local good/bad fixtures with real
  scanners and a real lab, localhost guard, Pyodide exercise with solution, starter and two wrong answers,
  keys, cards, links). `npm run build`: "Wrote site to build".
- Try it run for real on a fresh lab (`setup.mjs helpdesk-lab` into a scratch PRACTICE_ROOT): login
  `{"ok":true,"user":"alice"}`; probe before the fix returns 4 tickets; `scan.mjs semgrep` reports
  `app.py:132 course.python.sql-built-from-strings` and the 7.4 template finding; after the fix the probe
  returns `{"tickets":[]}` and printer search returns ticket 1; `check.mjs 7.2` → 3 of 3. The bad fixture
  gives 1 of 3.
- Browser (built site, served locally): lesson 7.2 shows 17 cards; the spot card shows numbered code and
  "line 4: SQL injection" passes with the why and the fix; the Python card loads Pyodide and the starter gets
  "1 of 4 tests pass" with the expected messages. No console errors.
- A stale lab of mine held port 5050 during the first re-probe and returned old results; the lesson's
  "What you should see" now tells learners to restart the lab when that happens.

## Not done / open
- Lock-matrix row 46 widening (looking up action commit SHAs with `gh api` / `git ls-remote` in `actions/*`
  repos) was refused by the permission check. Until it is approved, `.github/workflows/pages.yml` keeps tag
  pins (`@v4`), which the course itself teaches against. Pin to SHAs once the row allows the lookup.
- Links to the Working with data course (5.5, 11.1, Module 11 README) use that session's provisional slugs.
  Those pages don't exist yet; `links.test.js` lists them.
- All other lessons, kit tool pages and module READMEs are planned for TASK-02 to TASK-05 (M0–M4, M5–M8,
  M9–M12, M13–M17 and the capstone). The kit README links to pages that are still planned.
- The validation is my own; nobody else has reviewed the content yet.
- Nothing pushed. The owner pushes.
