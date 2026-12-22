# TASK-01 · Scaffold, engine, check component, practice lab, local checker, exemplar lesson

**Mode:** Claude implements directly.

## Why
The owner approved the proposal on 2026-12-17 ("Yes, build it"), with its four picks:
https://claude.ai/artifact/Um2aYJ4os86xCLEFoQS4Qk
1. Practice service `helpdesk-lab`: Python + Flask + SQLite, bound to loopback only.
2. Scanners: Semgrep CE (course rules only), Trivy, gitleaks, OSV-Scanner; OWASP ZAP baseline and Nmap in M14
   only, against localhost.
3. Repo `{workspace}/security-course`, public `NaguiPinetta/security-course` plus Pages. Lock-matrix rows 45
   (repo and Pages), 46 (fact-checking web reads) and 47 (dev-time downloads) were written before anything else.
   Nothing is created on GitHub or pushed until the owner says so.
4. Links to courses that are not published yet point at their planned paths; a link test lists the gaps.

The course follows `{course-hub}/COURSE-BRIEF.md`: the method and app come from
system-design-course through git-github-course, the "use it at work" spine (living document plus one kit tool
per module) comes from SPEC-022, and there are three check levels. Owner's framing: combine the Cyber Security,
API Security Best Practices and DevSecOps roadmaps; link to the security parts of the other courses instead of
repeating them.

## Scope
- Repo, local git, branch `main`, `user.email` set to the owner's GitHub no-reply address before the first
  commit. `AGENTS.md`, `README.md`, `docs/curriculum.md` (decisions, stance, reuse map), `docs/style-guide.md`.
- `tools/curriculum.py`: the outline (18 modules, capstone, 18 kit tools plus the Security record); it writes
  `course/SUMMARY.md` and `docs/outline.md`.
- Engine: a copy of git-github-course `app/` at its HEAD commit (bced833), with `app/course.config.js`
  changed for this course. The Git-specific checks, keys and module files are not kept. The in-browser Python
  runner (runner, worker, harness, format, node, `PyExercise.svelte`, self-hosted Pyodide 314.0.8, the
  CodeMirror versions it uses) comes from python-developer-course at its HEAD (0de1082), unchanged.
- **Browser check component** `app/src/lib/check/` (self-contained, plain ES modules, same interfaces as the
  Git course: validators return `{ ok, messages }`, `modules/mNN.js` exports `local` and `browser`):
  - `text.js`: YAML, workflow shape and Markdown sections (kept from the Git course), plus the registry
    `VALIDATORS`.
  - `headers.js`: parses a raw HTTP response and lints the security headers (CSP, HSTS,
    X-Content-Type-Options, frame protection, Referrer-Policy, Permissions-Policy, cookie flags, server banners)
    and the CORS headers (reflected origin with credentials, `*` with credentials, `null` origin, missing
    `Vary: Origin`).
  - `jwt.js`: lints a JWT verification config (JSON) and decodes a sample token without verifying it.
  - `actions.js`: GitHub Actions security lint (SHA pinning, top-level and job `permissions`,
    `pull_request_target` with a checkout of the PR head, untrusted `${{ github.event.* }}` inside `run:`,
    secrets echoed, long-lived cloud keys where OIDC would do, `persist-credentials`).
  - `spot.js`: spot-the-bug answers ("line N: class") against a fixed snippet with an explanation.
  - `docs.js`: structure checks for kit artefacts: threat model (YAML), rotation policy (YAML), incident
    runbook (Markdown).
- **Local checker** `practice/check.mjs <exercise>` (Node 22+):
  - `practice/lib/net.mjs`: the only HTTP function; it accepts `127.0.0.1`, `::1` and `localhost` (after
    lookup) and refuses everything else.
  - `practice/lib/scanners.mjs`: adapters for Semgrep, gitleaks, OSV-Scanner and Trivy. They always add the
    offline flags (`--metrics=off`, `--offline`, `--skip-db-update --offline-scan`, ...) and parse the JSON
    output.
  - `practice/lib/lab.mjs`: starts `helpdesk-lab` on a free loopback port with its own virtual environment,
    waits until it is ready, and stops it.
  - `practice/setup.mjs <exercise>`: copies the starting state into `~/security-practice/<dir>` as a fresh git
    repo. It refuses to overwrite and never deletes anything.
  - `practice/tools.md` and `practice/tools.mjs`: the pinned tool versions, how to install them, and a
    `--verify` mode that checks the installed versions.
- **Practice service** `practice/helpdesk-lab/`: an original Flask + SQLite support-ticket app. TASK-01 plants
  the bugs Module 7 needs (SQL injection in search, stored XSS in comments, CSRF on status change) and the
  loopback guard. Later waves add the rest of the planted bugs with their modules.
- **Course rules** `practice/rules/semgrep/*.yml`: original Semgrep rules for the planted bug classes.
- **Exemplar lesson 7.2 SQL injection** with its keys file, a spot-the-bug card, a Python fix exercise run in
  the browser, and a local exercise (`check 7.2`). The local exercise combines a course Semgrep rule with an
  exploit-regression probe against the lab on localhost and a probe that normal search still works.
- Module 7 README and the kit skeleton: `course/kit/README.md` and `course/kit/security-record.md` (one
  section per module).
- **Tests** `app/test/`: the engine tests that were copied, the Python runner tests (adapted), unit tests for
  every validator (one correct and one wrong input each), the sample/wrong answers of every browser exercise,
  local exercises built from good and bad fixtures, the localhost guard (refuses a public IP, a hostname that
  resolves elsewhere, `0.0.0.0`), and a link test that lists links to sibling courses whose targets don't
  exist yet.
- Publish guard installed with `{course-hub}/guard/install.sh` and committed.

## Dependencies
- npm (row 47): the copied app's dependencies; `pyodide` 314.0.8 and the CodeMirror packages at the Python
  course's exact versions.
- PyPI (row 47): Flask (exact pin) for the lab's virtual environment; Semgrep CE (exact pin) in `.tools/`.
- Release binaries (row 47): Trivy, OSV-Scanner (exact versions with checksums, after their advisories are
  checked). gitleaks 8.30.1 is already installed on this Mac.

## Not in scope
- The other lessons (waves TASK-02 to TASK-05).
- Pushing, creating the GitHub repo, videos.
- Exercises that need ZAP or Nmap (M14).

## Done when
- `python3 tools/curriculum.py` writes the outline; `npm test` passes; `npm run build` builds.
- `node practice/check.mjs 7.2 --dir <good>` prints all ✓ and exits 0, and on the as-shipped lab prints ✗
  with hints and exits 1.
- The lab refuses `--host 0.0.0.0`, and the guard refuses a non-loopback URL.
- Lesson 7.2 renders in the app with its spot-the-bug card and its Python exercise, and the exercise's
  solution passes in the browser.
- `git log --format='%ae %ce' | sort -u` shows only the no-reply address, and `guard.sh tree` passes.
