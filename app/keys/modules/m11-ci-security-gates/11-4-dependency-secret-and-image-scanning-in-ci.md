# Key points · 11.4 Dependency, secret and image scanning in CI

## What this lesson covers
at: which scan to run at which moment
Which scan when, same commands in both places, offline databases, exit codes and image scans.

## Three scans, three moments
at: A building has a smoke alarm
Secrets over history, before commit and on pull requests; dependencies on pull requests and a schedule; images after build, before push. Pin the same versions everywhere.

## Databases and exit codes
at: **Offline databases.**
Offline is repeatable but stale; CI fetches fresh. Findings, tool failure and **nothing scanned** must all be told apart. Scanners differ.

## Images
at: reads the operating system packages and libraries
Scan the image you will ship. A found secret is exposed: revoke it first.

## Why it matters
at: Known flaws are public.
Attackers read the same lists, history keeps deleted secrets, silent scans mislead, matching commands reproduce failures.

## On your service
at: Run scans on a copy or a clean checkout
Read only: scan history, count fixable serious findings, check lockfiles and database age.
