# TASK-12: Make the course ready for GitHub Pages

**Owner (2026-12-26):** "finishing a course means it is in good shape to go to pages."

1. The site serves the lesson videos itself: `app/media-pages.json` lists them with their SHA-256, the Pages workflow takes the files from the
   `videos-v1` release, checks them and puts them in `media/`. It stops if the site is larger than 950 MB.
2. Links to courses that are not online show as plain text. `coursesOnline` in `app/course.config.js` lists the ones that are; add a course
   there when it goes online and its links come back. The lesson files keep the full links.
3. Placeholders instead of private page links in `docs/`.
4. Tests, publish guard, gitleaks, a search for private names, and a trial build with the files that would be published.

Publishing is a separate step and needs the owner's yes.
