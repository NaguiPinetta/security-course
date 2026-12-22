# Key points · 9.2 Finding secrets with gitleaks

## What this lesson covers
at: how a secret scanner decides what looks like a secret
Scanning files and history with gitleaks, reading a report, fingerprints, revoking, narrow exceptions, a pre-commit hook, and why rewriting history is not enough.

## How a scanner guesses
at: A customs dog does not open every suitcase
gitleaks matches **known shapes** of provider keys and guesses from names and **entropy**. `gitleaks dir` reads files; `gitleaks git` reads what each commit added.

## Findings
at: once had a token in `notify.py`
History keeps what a later commit removed. A **fingerprint** is commit, file, rule and line, with no secret. A real secret is revoked first; a false positive is silenced with a reason.

## Narrow exceptions
at: Silence that one thing
`.gitleaksignore` silences one fingerprint. A `.gitleaks.toml` allowlist should name the rule and the path and keep the default rules. Broad paths hide the next leak.

## Rewriting and hooks
at: Rewriting history does not replace revoking
Copies survive a rewrite, so revoke. A pre-commit hook stops a new secret on one computer; it can be skipped, so CI is the gate.

## Why it matters
at: Deleting the line feels like a fix
A green files scan can hide history, broad exceptions hide future leaks, scanners miss things, and an unredacted report leaks values again.

## On your service
at: Run a history scan on a clone of your repository
Scan a clone with redaction, ask owners whether values still work, plan rotation for those that do, and agree hooks, ignore files or rewrites with your team.
