# REPORT-06: Build on GitHub without the scanners

- `app/test/ready.js` decides whether the scanners and the lab environment are there. On CI without them, the local-check
  tests are skipped with the reason in the test output. Anywhere else a missing tool still fails (91 tests on a clean copy).
- Checks that run a scanner now run one at a time. A scanner blocked the test process for about 25 seconds, and the lab
  request of check 8.4 timed out beside it. The original tests failed the same way, so this was not caused by the skip.
- Results: 565 pass on a computer with the tools, twice in a row. On a clean copy with `CI=true` nothing fails.

Limit: GitHub's build does not prove the local checks. Run `npm test` on a computer with the tools before each release.
