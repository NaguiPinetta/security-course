# REPORT-02 · The lab, then Modules 0 to 4

**Status:** done, 2026-12-22. Nothing pushed.

## Delivered
- Template changes 1 to 3, the current publish guard (with private terms), placeholders.
- helpdesk-lab with every planted bug the later modules need, `lab_guard.py`, generated `secrets-lab` and `deps-lab`,
  `scan.mjs --only` and `sbom`, a richer lab client, fixtures that create missing folders.
- Modules 0 to 4: 29 lessons with video scripts, key points, 20 Python exercises, local checks 0.4, 3.6 and 4.5,
  browser cards, five READMEs, and the kit tools rules of engagement, risk register, exposure map, crypto choices
  and threat model.

## How it was written
Sonnet subagents wrote Modules 2, 3 and 4. The launches for Modules 0 and 1 were denied by the permission check, so
they weren't tried again: the main session wrote those two itself.

## Tests
Six test files, all passing (`COURSE_COMPLETE=0`, because later modules aren't written yet), build ok, guard ok.

## Not verified
- MITRE ATT&CK technique pages and the Lockheed Martin kill chain page could not be opened from here. Lesson 1.5 uses
  long-established names and numbers and tells the reader to look them up.
- From memory: PASTA's stages, the LINDDUN list, the STRIDE credit, the AWS security group rule (allow only).
- Linux-only commands (`ss`, `dig`) are described, with no output shown. `openssl s_client` against a real host was
  not run.
- Template changes are not checked in the browser yet (planned for the last task).

## Outside the agreed reading list
The Module 3 writer opened cabforum.org (certificate lifetimes, used in Lesson 3.5) and one letsencrypt.org page (not
used). Neither is on the list in lock row 46. Both were plain reads of public pages. Later briefs repeat the list as a
hard limit.
