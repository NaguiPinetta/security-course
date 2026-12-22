# Key points · 11.3 Static analysis (SAST) in CI

## What this lesson covers
at: what static analysis finds and misses
Semgrep rules in the repository, writing and testing one, severity, exit codes and baselines.

## A rule looks like code
at: A spell checker reads your text
**SAST** reads source without running it. In a Semgrep rule, `$FUNC` matches any name and `...` any arguments. The message says what to do.

## Test, severity, location
at: **Test a rule before you trust it.**
Keep a match and a non-match sample. Severity is your opinion of urgency. `--error` fails the job. Keep rules in `.semgrep/`.

## Baseline and limits
at: **Baseline: judge the change, not the history.**
`--baseline-commit` reports only new findings; old ones still need an owner. Rules cannot know who owns a ticket: clean means only that nothing matched.

## Why it matters
at: It catches known mistakes early
Early findings, reviewers free to think, each fixed bug can become a rule, and a baseline lets you start today.

## On your service
at: Pick one bug your service has had
Write a pattern with both samples, run it locally, judge ten findings, then agree before it blocks.
