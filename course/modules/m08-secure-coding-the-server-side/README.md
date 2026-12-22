# Module 8 · Secure coding: the server side

What your server does with addresses, files, stored data, permissions and errors. You find each bug in
helpdesk-lab, fix it, prove the fix with a check on your own machine, and finish with a routine for reviewing
other people's changes.

| | Page | Time |
|---|---|---|
| 8.1 | [Server-side request forgery (SSRF)](8-1-server-side-request-forgery-ssrf.md) | 30 min |
| 8.2 | [Insecure deserialisation](8-2-insecure-deserialisation.md) | 25 min |
| 8.3 | [Path traversal and file uploads](8-3-path-traversal-and-file-uploads.md) | 30 min |
| 8.4 | [Broken access control in code](8-4-broken-access-control-in-code.md) | 30 min |
| 8.5 | [Errors, logs and information leaks](8-5-errors-logs-and-information-leaks.md) | 25 min |
| 8.6 | [Memory safety and buffer overflows](8-6-memory-safety-and-buffer-overflows.md) | 25 min |
| 8.7 | [Reviewing code for security](8-7-reviewing-code-for-security.md) | 30 min |

**By the end of this module** you can limit what your server fetches, loads and opens for a user, keep access
checks and error detail where they belong, judge your exposure to memory bugs, and review a pull request for all
of it.

**Adds to the security kit:** the [security review checklist for PRs](../../kit/pr-security-review.md).

## Milestone: use it at work

- **At work you can now:** review a server-side change and name the missing control and the test that proves it.
- **Tool:** [Security review checklist for PRs](../../kit/pr-security-review.md), saved in your service's repo as
  `.github/pull_request_template.md`.
- **Security record:** section 8 lists your server-side findings (fetches, loaders, files, access checks, errors,
  native libraries) and how pull requests are reviewed.
- **Done when:**
  - [ ] Every place the server fetches, loads or opens something chosen by a user has a named control, in section 8.
  - [ ] A test signs in as one user and is refused another user's data.
  - [ ] An unexpected error returns a reference number only, and no password or token is written to the logs.
  - [ ] The checklist has been tried on one real pull request, and the team agreed the version in the template.

**Team session (optional, about an hour):** pick one recent pull request that added a route. Each person reviews
it alone with the checklist for 15 minutes, then compare findings and cut the questions nobody used.
