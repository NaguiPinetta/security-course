# Key points · 10.4 Scanning dependencies with OSV-Scanner

## What this lesson covers
at: what a dependency scanner compares
Scanning lockfiles offline, reading advisories, judging reachability, picking fixed versions and recording exceptions.

## Compare, not run
at: A car maker announces a recall
The scanner compares lockfile names and versions with published **advisories**. It reads no code. OSV-Scanner runs offline, as fresh as its last download.

## Reachability
at: Each finding names a package, a version and one or more identifiers
Identifiers can be **aliases** of one flaw. Ask: used at run time, affected function called, untrusted input reaching it?

## Fixed versions
at: only programs that call `extract_zipped_paths()` themselves
Unsure means update. Take the highest fixed version, scan again, read change notes and avoid releases marked bad.

## Exceptions with an end
at: let the tool rewrite the lock
Real projects regenerate lockfiles with the tool. An exception in `osv-scanner.toml` needs an identifier, a reason and `effectiveUntil`.

## Why it matters
at: Known flaws are the cheapest to find
Known flaws are public. Severity is not priority. A clean scan only means no known flaw in these versions, as of this database.

## On your service
at: Scanning only reads your files
Scan your repository, answer the reachability questions for the worst three, update on a branch and agree exceptions with the team.
