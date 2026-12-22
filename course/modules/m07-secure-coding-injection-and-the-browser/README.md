# Module 7 · Secure coding: injection and the browser

Untrusted input that ends up as code: SQL, shell commands, HTML and scripts in someone else's browser. You find
each bug in helpdesk-lab, fix it, and prove the fix with a scanner and a probe on your own machine.

| | Page | Time |
|---|---|---|
| 7.1 | [Untrusted input and the OWASP Top 10](7-1-untrusted-input-and-the-owasp-top-10.md) | 20 min |
| 7.2 | [SQL injection](7-2-sql-injection.md) | 30 min |
| 7.3 | [Command injection and other interpreters](7-3-command-injection-and-other-interpreters.md) | 20 min |
| 7.4 | [Cross-site scripting (XSS)](7-4-cross-site-scripting-xss.md) | 30 min |
| 7.5 | [Cross-site request forgery (CSRF)](7-5-cross-site-request-forgery-csrf.md) | 25 min |
| 7.6 | [Output encoding and Content Security Policy](7-6-output-encoding-and-content-security-policy.md) | 25 min |

**By the end of this module** you can trace untrusted input to the interpreter it reaches, fix injection with
parameters, allow-lists and encoding, stop cross-site requests, and prove each fix with a test.

**Adds to the security kit:** the [input and output handling standard](../../kit/input-output-standard.md), with a ready
one-page file at [files/docs/security/input-output.md](../../kit/files/docs/security/input-output.md).

## Milestone: use it at work

- **At work you can now:** review a change for injection, XSS and CSRF, and name the fix and the test for each.
- **Tool:** [Input and output handling standard](../../kit/input-output-standard.md), saved in your service's
  repo as `docs/security/input-output.md`.
- **Security record:** section 7 lists every place your service turns input into SQL, commands or HTML, with its
  fix and status.
- **Done when:**
  - [ ] Every query that uses request data has parameters or an allow-list (section 7 says which).
  - [ ] Templates escape by default, and every exception is listed with its reason.
  - [ ] State-changing requests need a CSRF token or a SameSite cookie, and the record says which.
  - [ ] At least one regression test sends an injection probe to a real endpoint.

**Team session (optional, about an hour):** run the course's Semgrep rules (or your language's equivalents) on
your service together, triage each finding, and write the first regression test as a pair.
