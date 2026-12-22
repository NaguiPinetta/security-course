# Module 6 · API security

Test what an API refuses: bad tokens, other people's objects, extra fields, unlisted origins and endless guessing. You find each fault in helpdesk-lab, fix it, and prove the fix with requests on your own machine.

| | Page | Time |
|---|---|---|
| 6.1 | [The API security checklist](6-1-the-api-security-checklist.md) | 30 min |
| 6.2 | [Authentication and JWT validation](6-2-authentication-and-jwt-validation.md) | 30 min |
| 6.3 | [Access control: object, function and field level](6-3-access-control-object-function-and-field-level.md) | 30 min |
| 6.4 | [Input, processing and output](6-4-input-processing-and-output.md) | 25 min |
| 6.5 | [Security headers and CORS](6-5-security-headers-and-cors.md) | 30 min |
| 6.6 | [Abuse: rate limits, resource limits and monitoring](6-6-abuse-rate-limits-resource-limits-and-monitoring.md) | 30 min |

**By the end of this module** you can test an API's authentication, access, input, output, headers and limits, fix what fails, and keep it fixed with tests.

**Adds to the security kit:** the [API security checklist](../../kit/api-security-checklist.md).

## Milestone: use it at work

- **At work you can now:** run a checklist against one API, show evidence for each result, and name the fix for each fail.
- **Tool:** [API security checklist](../../kit/api-security-checklist.md), saved in your service's repo as `docs/security/api-checklist.md`.
- **Security record:** section 6 holds the checklist results, the token, access, header and limit settings, and the open lines with owners.
- **Done when:**
  - [ ] Every line of the checklist is pass, fail or not checked, and every pass has evidence.
  - [ ] A test with the wrong user and a test with a bad token run on every change.
  - [ ] Sign-in attempts and list sizes have limits, and section 6 says where.
  - [ ] Every fail has an owner and a date.

**Team session (optional, about an hour):** pick five routes of one service. In pairs, on a test copy, try each with no sign-in and with the wrong user, and fill the checklist together.
