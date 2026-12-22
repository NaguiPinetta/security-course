# Agent notes

- Read `docs/curriculum.md` (decisions, stance, reuse map) and `docs/style-guide.md` before writing any page.
  The exemplar is Lesson 7.2 (`course/modules/m07-secure-coding-injection-and-the-browser/7-2-sql-injection.md`),
  its keys file, its exercise file under `exercises/`, and its checks in `app/src/lib/check/modules/m07.js`.
- Every change: `docs/implementation/TASK-NN.md` before, `REPORT-NN.md` after. Take the next free number.
- English for all content. Plain language. The learners build and run software; no security background assumed.
- **Defensive first.** Offensive steps run only against the learner's own lab on 127.0.0.1 or a legal CTF
  platform, under written rules of engagement (Lesson 0.2). No payload collections, no evasion, nothing aimed at
  systems the learner doesn't own. Show an attack only as far as needed to explain the fix and write its test.
- **Link, don't repeat.** Topics another course teaches are linked by its Pages URL (see the reuse map in
  `docs/curriculum.md`). `npm test` lists sibling links whose pages don't exist yet.
- The outline lives in `tools/curriculum.py`. Change it there and run `python3 tools/curriculum.py`; never edit
  `course/SUMMARY.md` or `docs/outline.md` by hand.
- Every command in a lesson is run for real against a fresh lab before it is written down, and "What you should
  see" is copied from that run.
- Every hands-on exercise gets a check (browser validator, Python exercise, or local check with a good and a bad
  fixture). See `app/src/lib/check/README.md`.
- The practice scripts never delete anything and refuse to overwrite a folder. The lab refuses non-loopback
  addresses; the checker's HTTP goes only through `practice/lib/net.mjs`. Keep both properties.
- Scanner versions are pinned with SHA-256 in `practice/tools.mjs`. Changing a pin: check the project's security
  advisories first, keep it at least two weeks old, record why in the TASK.
- Never invent facts about the learner's service. Text is original; roadmap.sh gave node names only and is never
  fetched. Facts are checked against the sources listed in lock-matrix row 46 and cited in each lesson's Sources.
- The app engine (`app/`) is git-github-course's plus the Python course's in-browser runner; course settings live
  in `app/course.config.js`. Keep course-specific text out of the engine files.
- Videos are made later, only after the owner approves. The owner pushes, merges and publishes.
- Check: `cd app && npm test && npm run build`. The tests need the pinned tools:
  `SECURITY_TOOLS=$PWD/.tools node practice/tools.mjs install` (once, from the repo root) and the lab's
  environment: `node practice/setup.mjs --venv practice/helpdesk-lab`.
