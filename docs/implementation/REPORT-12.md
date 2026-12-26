# REPORT-12: Make the course ready for GitHub Pages

Done on 26 Dec 2026, as planned in TASK-12.

- 101 lesson videos, one per lesson; each small copy was checked against its original (length, picture, loudness).
- The Pages workflow adds the videos to the site after a SHA-256 check. `app/media-pages.json` lists them.
- Links to courses that are not online show as plain text (`coursesOnline`, `app/src/lib/offline-links.js`, with tests).
- Placeholders instead of private page links.
- Tests, publish guard, gitleaks and a trial build passed. Not published: that needs the owner's yes.
