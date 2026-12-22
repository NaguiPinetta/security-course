# TASK-05 · Modules 13 to 17, the capstone and the final review

**Mode:** Claude plans and reviews; Sonnet subagents write the modules; Claude writes the capstone.

## Scope
- Module 13, logging and detection: 6 lessons. Module 14, testing your own systems: 6 lessons. Module 15, incident
  response: 6 lessons. Module 16, securing AI features: 3 lessons. Module 17, governance: 3 lessons. Five kit tools.
- 14.3: nmap is not installed and no lock row covers it. The page teaches it, marks the command optional, shows no
  invented output, and does the hands-on part with a loopback-only port check in Python.
- 14.4: the ZAP image is covered by lock row 47 (pinned by digest).
- 14.5: Burp and Wireshark are not installed: described, optional, hands-on with tools that are present.
- Capstone: `capstone/README.md` and `check.mjs capstone`.
- Final review: every video script against its page, all tests with the complete course, build, guard, placeholders,
  the site in the browser at desktop, 375px and 320px.

## Done when
`npm test` passes with all 101 lessons, the build and the guard pass, REPORT-05 written, results sent to the
session that publishes.
