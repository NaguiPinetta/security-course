# Key points · 14.4 Dynamic testing with ZAP

## What this lesson covers
at: what dynamic testing is
ZAP’s passive baseline scan against your own lab: warnings, exit code, triage and limits.

## Test what runs
at: A code review reads the recipe.
A spider follows links and forms, then passive rules inspect traffic. No attack payloads, but forms are submitted.

## Verdicts and exit codes
at: Each rule ends as
PASS, WARN or FAIL. Exit 0 ok, 1 fail, 2 warning, 3 other. -I ignores warnings. Triage: fix, accept with expiry, or not applicable.

## What it cannot find
at: The spider is not signed in here
It does not know ownership rules, so it misses access-control flaws. Check that it reached real pages, not only errors.

## Why it matters
at: It checks what you ship, not what you wrote.
Cheap to repeat on the real thing, with large limits: test access control yourself.

## On your service
at: even a passive scan submits forms
Only a test copy with test data, after approval. Record the pages reached and triage every warning.
