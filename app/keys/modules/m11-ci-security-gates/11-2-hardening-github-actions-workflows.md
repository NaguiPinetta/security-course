# Key points · 11.2 Hardening GitHub Actions workflows

## What this lesson covers
at: a read-only workflow token
Token rights, SHA pins, script injection, secrets in logs, `pull_request_target`, OIDC and approvals.

## Five habits
at: Think of a contractor working in your office
Least access, check identity, never treat a stranger's text as instructions. The lab's practice workflow has five faults.

## Trigger, token, pin
at: **The dangerous trigger.**
`pull_request_target` runs with your secrets; never give it the pull request's code. Give the token `contents: read`. Pin actions to a **commit SHA**, version in a comment.

## Looking up a SHA, and injection
at: To look it up: open the action
Take the full SHA from the release's commit page. Text in `${{ }}` is pasted before the shell reads it: pass titles through `env:`.

## Secrets, OIDC, approvals
at: **Secrets in logs.**
Do not print secrets. **OIDC** swaps stored cloud keys for short-lived tokens; the role must check the subject. An **environment** can require a reviewer.

## Why it matters
at: One bad line is enough
One line can hand a stranger your job. Small rights and pins limit damage. No stored key, nothing to steal.

## On your service
at: Changing a shared workflow is something to agree
Search for risky triggers, `write-all` and unpinned actions. Agree changes and who updates SHAs.
