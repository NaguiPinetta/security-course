# Vulnerability management and test plan

**Question it answers:** what do we fix first and by when, and how do we test our own service without causing
harm? Built in [Module 14](../modules/m14-testing-your-own-systems/README.md). It lands in your service's
repository as `docs/security/testing.md` and fills section 14 of the [Security record](security-record.md).

Ready file: `course/kit/files/docs/security/testing.md`. Copy it, then fill in every line.

The due dates are an example, not a standard. Write one test plan per test, approve each new scope again, and
keep every test inside systems you have written permission for.

## The tool

```markdown
# Vulnerability management and testing

Mark every answer decided, guess (?) or open, with a name next to each open item. Never paste secrets, personal
data or working exploit details here.

## Where findings come from

| Source | How often | Who reads it | Status |
|---|---|---|---|
| Dependency and image scanners | | | |
| Code scanning (SAST) | | | |
| Dynamic scan of a test copy | | | |
| Reports from people | | | |

## Order of work

Change the numbers to ones the team can keep. Count from the day the finding was learned. Inside a band, order by
EPSS, then CVSS.

| Band | Rule | Fix within |
|---|---|---|
| 1 | Known exploited (CISA KEV) and reachable from the internet | 3 days |
| 2 | Known exploited, not reachable from the internet | 14 days |
| 3 | Reachable, and EPSS 0.1 or more, or CVSS 9.0 or more | 14 days |
| 4 | CVSS 7.0 or more, or EPSS 0.1 or more | 30 days |
| 5 | Everything else | 90 days |

## Exceptions

| Finding | Why it cannot be fixed in time | Compensating control | Accepted by | Expires |
|---|---|---|---|---|
| | | | | |

## Test plan

### Goal

The one question this test answers:

### Permission

Who approved it, in writing, on what date:

### Scope

Exact addresses, ports, accounts and builds:

### Out of scope

At least three things that could be confused with the scope:

### Time window

Start, end, time zone:

### Methods

Each activity and tool, and whether it changes data:

### Stop conditions

- Real personal data appears.
- A system outside the scope answers.
- The service slows down or stops.

### Contacts

Who tests, who decides, who is on call, and how to reach them:

### Data handling

Test data only? Where notes and captures go, and when they are deleted:

### Provider rules

The provider's testing policy, its link and the date you read it (for a lab on your own computer: none):

## Test log

| Date | Kind of test | Reached | Findings | Retested on |
|---|---|---|---|---|
| | | | | |
```

**Done when**
- [ ] Every open finding has a band, a due date and an owner, or an exception with an expiry date.
- [ ] The next test has a written plan with exact scope and stop conditions, approved by the owner.
- [ ] The open ports of the service match section 2 of the record, or each difference has a name next to it.
- [ ] The result of the last scan says which pages it reached.
