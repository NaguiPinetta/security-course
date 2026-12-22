# API security checklist

**Question it answers:** have we tested that this API refuses what it should, and where is it still open?

Built in [Module 6](../modules/m06-api-security/README.md). It lives in your service's repository as
`docs/security/api-checklist.md` and fills section 6 of the [Security record](security-record.md).

It is a test list, not a design review. To decide how an API should authenticate, authorise and limit callers, use
the API Design course's [Module 10](https://naguipinetta.github.io/api-design-course/learn/modules/m10-security-and-performance/README)
and its API security review. This checklist asks you to send the request and write down the answer.

## How to run it

1. Copy the file below into your repository.
2. Test a copy of the service that is yours to test, under your
   [rules of engagement](rules-of-engagement.md). Never test someone else's system.
3. Mark each line **pass**, **fail** or **not checked**, with evidence.
4. Fix the fails in order of risk. Turn each fix into an automatic test.
5. Run the list again when you add a route, a new kind of caller or a new way to sign in.

## The checklist

The ready file is in the course repository under `course/kit/files/docs/security/api-checklist.md`.

```markdown
# API security checklist: <service name>

Filled in by: <name>. Date: <date>. Tested against: <environment, for example a local copy>.

Result is **pass**, **fail** or **not checked**. A pass needs evidence: the command or test you ran and what it
answered. Without evidence, write "not checked". Test only systems you own or are allowed in writing to test.

## Authentication

| # | Check | How to test it | Result | Evidence |
|---|---|---|---|---|
| A1 | Every route that is not meant to be public refuses a caller with no credentials | Call each route with no cookie and no token; expect 401 | | |
| A2 | Tokens are accepted only when the signature, algorithm, issuer, audience and expiry all hold | Send an unsigned token and an expired one; expect 401 | | |
| A3 | Repeated wrong passwords or keys are slowed or refused | Send ten wrong passwords for one test account; expect 429 | | |
| A4 | Signing out, or changing a password, ends old sessions and tokens | Copy a session or token, sign out, use the copy | | |

## Access

| # | Check | How to test it | Result | Evidence |
|---|---|---|---|---|
| B1 | A caller cannot read or change another user's object by changing its id | As user A, request an object of user B; expect 403 or 404 | | |
| B2 | A caller can write only the fields meant for them | Add an owner or role field to an update; read the object back | | |
| B3 | Admin actions check the role on the server, on every route | Call each admin route as an ordinary user; expect 403 | | |
| B4 | A browser page on another site cannot read responses | Send an Origin you never listed; no CORS permission comes back | | |

## Input

| # | Check | How to test it | Result | Evidence |
|---|---|---|---|---|
| C1 | Each route accepts one content type and refuses the others | Send text where JSON is expected; expect 415 | | |
| C2 | Types, lengths and allowed values are checked before use | Send a wrong type and a value outside the list; expect 400, not 500 | | |
| C3 | A request body has a maximum size | Send a body over the limit to a test copy; expect 413 | | |
| C4 | Request data never becomes part of SQL, a command or a file path | Run your static analysis rules; read each finding | | |

## Processing

| # | Check | How to test it | Result | Evidence |
|---|---|---|---|---|
| D1 | List routes have a maximum page size and refuse negative values | Ask for 100000 items, then minus 1 | | |
| D2 | Calls to databases and other services have timeouts | Read the client settings; name the value for each | | |
| D3 | Expensive actions (export, email, report) have their own limit | Run one several times quickly on a test copy | | |
| D4 | Debug mode is off and default accounts are gone | Read the production settings and the account list | | |

## Output

| # | Check | How to test it | Result | Evidence |
|---|---|---|---|---|
| E1 | Responses carry only named fields, never hashes, keys or internal columns | Read every field of each response | | |
| E2 | Errors show no stack trace, query or file path | Trigger an error on a test copy; read the body | | |
| E3 | Responses send nosniff, frame protection and a referrer policy; private data is not cached | Look at the response headers | | |
| E4 | The service is reachable over HTTPS only and says so with HSTS | Request the plain HTTP address; read the headers | | |

## CI/CD

| # | Check | How to test it | Result | Evidence |
|---|---|---|---|---|
| F1 | The tests for B1, B3 and A2 run on every change | Find them in the test suite and the pipeline | | |
| F2 | Dependencies, secrets and code are scanned on every change | Open the last pipeline run | | |
| F3 | A change that adds a route is reviewed against this list | Look at the pull request template | | |

## Monitoring

| # | Check | How to test it | Result | Evidence |
|---|---|---|---|---|
| G1 | Failed sign-ins, refused requests (403, 429) and server errors are recorded, without secrets | Cause one of each; find the log lines | | |
| G2 | Someone is told when those numbers jump | Name the alert, its threshold and who receives it | | |
| G3 | There is a list of every API, version and host that is running | Compare the list with what is deployed | | |
```

## Done when

- [ ] Every line has a result, and every pass has evidence.
- [ ] Every fail and every "not checked" line has an owner and a date.
- [ ] Object-level, function-level and token checks run as automatic tests.
- [ ] A lead can name the three worst open lines without reading the file.
