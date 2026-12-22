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
