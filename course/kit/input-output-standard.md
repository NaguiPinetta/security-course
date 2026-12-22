# Input and output handling standard

**Question it answers:** how do we take input in, and hand it to databases, programs and pages, so that it stays data?

Built in [Module 7](../modules/m07-secure-coding-injection-and-the-browser/README.md). It lives in your service's
repository as `docs/security/input-output.md` and fills section 7 of the [Security record](security-record.md).

## How to use it

1. Copy the file below into your repository and replace every line marked SAMPLE.
2. For each rule, run its check and mark it decided (true and checked), guess (?) or open (with a name).
3. Delete a rule only with a written reason, for example "we start no programs".
4. Use it in review: a change that takes new input or adds a new output names the rules it touches.

## The file

The same file is in the course repository under `course/kit/files/docs/security/input-output.md`.

```markdown
# Input and output handling: SAMPLE service name

Owner: SAMPLE name · Reviewed: SAMPLE date · Status of each rule: decided, guess (?) or open

| # | Rule | How to check it | Status |
|---|---|---|---|
| 1 | Every route checks type, length and allowed values of its input, on the server. | A test sends a wrong type, an over-long value and an unknown choice, and gets a 4xx. | |
| 2 | Values that are valid are kept as typed. No rule depends on deleting characters. | A test saves a name with a quote and reads it back unchanged. | |
| 3 | Database queries pass values as parameters. Names and sort order come from an allow-list. | Static analysis finds no query built from strings; a probe test returns no extra rows. | |
| 4 | Programs start with an argument list and no shell. User values are checked for what the program does with them. | Static analysis finds no shell call; a test value containing a command creates nothing. | |
| 5 | No user text becomes a template or is passed to eval or exec. | Search for template-from-string calls, eval and exec; each hit uses constant text. | |
| 6 | Templates escape by default. Each exception has a named source and a reason. | Search for the escape switches; compare the hits with the list under Exceptions. | |
| 7 | User-written HTML goes through a maintained allow-list sanitiser. | A test posts a script tag and an event attribute; neither reaches the page as markup. | |
| 8 | Attributes are quoted, links allow only http, https or our own paths, and values stay out of inline scripts and event attributes. | Review templates; a test saves a javascript: address and it is refused or not linked. | |
| 9 | Browser code writes text with textContent or the framework's escaping, not innerHTML. | Search for innerHTML, insertAdjacentHTML, document.write and the framework's escape hatch. | |
| 10 | Requests that change state are never GET, and need an anti-forgery token when a cookie signs them. | A test posts without the token and gets a refusal; list the exempt routes. | |
| 11 | Session cookies name SameSite (Lax or Strict), with HttpOnly and, over HTTPS, Secure. | Read the Set-Cookie header of the sign-in response. | |
| 12 | Pages send a Content-Security-Policy without unsafe-inline scripts, with base-uri, form-action and frame-ancestors. | Read the response headers of a page; watch the violation reports. | |

## Exceptions

| Where | Rule | Reason | Owner | Review by |
|---|---|---|---|---|
| SAMPLE | | | | |
```

## Done when

- [ ] Every query that uses request data has parameters or an allow-list.
- [ ] Templates escape by default, and every exception is listed with its reason.
- [ ] State-changing requests need a CSRF token or a SameSite cookie, and the record says which.
- [ ] At least one regression test sends an injection probe to a real endpoint.
- [ ] No line still says SAMPLE.
