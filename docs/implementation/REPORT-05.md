# REPORT-05 · Modules 13 to 17, the capstone and the final review

**Status:** done, 2026-12-22. Nothing pushed.

## Delivered
- Modules 13 to 17: 26 lessons with scripts, key points, local checks 13.1, 13.5, 15.4 and 16.1, browser cards, Python
  exercises, and five kit tools (detection plan, vulnerability and test plan, incident runbook, AI addendum, control map).
- The capstone: `course/capstone/README.md` and `check.mjs capstone` (nine checks over code and documents).
- `check.mjs all`: every lab check again, as a regression test for the learner.

## Final review
- Tests with the complete course (`COURSE_COMPLETE=1`), run twice: cards 144, checks 113, all fixes together 34, course
  102, exercises 69, key points 101, links 2. No failures. The build passes.
- Every video script was read by the main session. Each has 350 to 550 words, no code or links, and no digit that its
  page lacks.
- Browser: all 148 pages load at 375 and 320 pixels without sideways scrolling. Viewed: the home page, 11.2, 17.4, the
  capstone and a kit page. The check card of 11.2 refuses a risky workflow and passes a hardened one.

## Fixed on the way
- The good fixture of 16.1 replaced the threat model of 4.5. It now adds its rows, as the lesson does.
- The capstone's scanners block the test process, and lab requests of other tests timed out. The capstone tests now run
  alone. Learners were not affected.

## Not verified
- 14.3: nmap is not installed; its command is marked optional. 14.4: the `--network host` variant for Linux.
  13.2: tcpdump and `journalctl`. 14.5: Burp and Wireshark are described from knowledge.
- 17.2 and the control map: ISO/IEC 27001 Annex A numbers and SOC 2 criterion ids are from knowledge. The page tells the
  learner to check them.
- 13.2: Windows event ids 4624 and 4625 are from knowledge.
- No person has done a tabletop with the sample scenario yet.
- Python exercises ran in the Node harness. Only one (1.4) was also run in the browser.
