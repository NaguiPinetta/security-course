# REPORT-13: Published on GitHub Pages

Published on 27 Dec 2026, after the owner's yes in chat ("yes, publish security").

- Pushed `e5d5fcb`; the repo is public with its normal history. "Protect main" (no deletion, no force-push), secret scanning and push protection
  are on; workflows have read permission by default.
- Release `videos-v1`: 101 videos, each with the SHA-256 in `app/media-pages.json`.
- Live check of https://naguipinetta.github.io/security-course/: 148 of 148 pages and 101 of 101 videos; Lesson 0.1's video plays at phone size.
- Before the push, one test failed in one run while the computer was very busy, and passed in the next; which test it was is not known. All 567 passed
  again on GitHub.
