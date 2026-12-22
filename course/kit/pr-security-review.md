# Security review checklist for PRs

**Question it answers:** what must a reviewer look at before a change is merged, so that common server-side and
injection bugs do not ship?

Built in [Module 8](../modules/m08-secure-coding-the-server-side/README.md). It lives in your service's
repository as `.github/pull_request_template.md` and fills section 8 of the
[Security record](security-record.md).

## How to use it

1. Read the risky places first: new ways in, changes to who may do what, places where data becomes a query, command,
   path, URL or object, then secrets, dependencies and deploy files, then errors and logs
   ([Lesson 8.7](../modules/m08-secure-coding-the-server-side/8-7-reviewing-code-for-security.md)).
2. For each new way in, follow the input to where it is used and point at the control.
3. Write each finding with where, what can happen, the fix and whether it blocks. No attack strings or secrets in
   the pull request.
4. A tick means "I checked", not "it is safe". The list does not replace tests or scanners.

## The file

Copy it to `.github/pull_request_template.md`, and cut what your stack cannot have. GitHub fills new pull request
descriptions from this file once it is on the default branch. The same file is in the course repository under
`course/kit/files/.github/pull_request_template.md`. If your repository already has a template, add the
"Security review" section to it instead of replacing it.

```markdown
## What and why

<!-- One or two sentences. Link the issue. -->

## How to test

<!-- The commands or steps a reviewer can follow. -->

## Security review

Author ticks what applies. Reviewer checks the ticked items first. Where a line does not apply, write "not applicable".

- [ ] **New way in** (route, handler, webhook, file import, command): who may call it, and where is that checked?
- [ ] **Access**: every object is loaded through an owner or role check; the role and user come from the session, not the request.
- [ ] **Queries and commands**: values are parameters; names and sort order come from an allow list.
- [ ] **Output**: templates escape by default; any exception has a reason.
- [ ] **State changes**: protected against cross-site requests.
- [ ] **URLs the server fetches**: scheme and host allow list, redirects handled, time and size limits.
- [ ] **Files**: paths are resolved and contained; uploads get a server-made name, a type allow list and a size limit.
- [ ] **Data loaded from outside**: data-only format, fields validated, nothing that can build objects or run code.
- [ ] **Errors and logs**: clients get no internal detail; no passwords, tokens or personal data are logged.
- [ ] **Secrets and dependencies**: no secrets in the diff; new packages and build or deploy changes are explained.
- [ ] **Tests**: a test shows the control refuses what it should refuse.

Findings (where, what can happen, fix, blocking or not):
```

## Done when

- [ ] Every place the server fetches, loads or opens something chosen by a user has a named control, in section 8.
- [ ] A test signs in as one user and is refused another user's data.
- [ ] An unexpected error returns a reference number only, and no password or token is written to the logs.
- [ ] The checklist has been tried on one real pull request, and the team agreed the version in the template.
