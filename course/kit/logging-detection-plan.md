# Logging and detection plan

**Question it answers:** what do we record, what would tell us something is wrong, and who looks?

Built in [Module 13](../modules/m13-logging-and-detection/README.md). It lives in your service's repository as
`docs/security/detection.md` and fills section 13 of the [Security record](security-record.md).

## How to use it

1. Fill the events table first: a rule cannot read what was never recorded.
2. Add the sources you really have. Write "none" where you have none.
3. Start with two rules and one canary. Give each a bad sample and a named reader.
4. Do not put real log lines, addresses of people or secrets in this file.

## The file

Copy it to `docs/security/detection.md` and replace everything marked SAMPLE. The same file is in the course
repository under `course/kit/files/docs/security/detection.md`.

```markdown
# Logging and detection: SAMPLE service name

Owner: SAMPLE name · Reviewed: SAMPLE date · Status of each line: decided, guess (?) or open

## Security events

Every event has: time (UTC), event, who, what, result, source, request_id.
Never logged: passwords, tokens, session cookies, API keys, reset codes, full card numbers, request bodies.

| Event | Recorded where | Status |
|---|---|---|
| Sign-in: success, failure, blocked | | open |
| Refused access, admin and object | | open |
| Password, MFA, role and key changes | | open |
| Admin actions | | open |
| Bulk reads and exports | | open |

## Sources, retention and access

| Source | Answers | Kept for | Who reads | Who can delete | Status |
|---|---|---|---|---|---|
| Application events | which account did what | SAMPLE 90 days | | | open |
| Access log | which address asked for which path | | | | open |
| Operating system | who logged on to the machine | | | | open |
| Cloud audit | who changed the account | | | | open |
| Identity provider | sign-ins across apps | | | | open |
| Network flows | which machine talked to which | | | | open |

Clocks synchronised over NTP: open.
Copy kept where the service cannot edit it: open.

## Detection rules

| Rule | Question | Threshold and window | Exceptions (owner, review date) | Bad and good sample | Who is told | Status |
|---|---|---|---|---|---|---|
| Failures then success | Did someone guess a password and get in? | SAMPLE 5 in 10 minutes | | | | open |
| Many accounts failing from one source | Is someone spraying passwords? | SAMPLE 10 accounts in 10 minutes | | | | open |
| Canary touched | Is someone looking where nobody should? | once | | | | open |

## Triage

1. What fired: rule, time, account, source.
2. Is it real: events around it; ask the owner through a trusted channel.
3. How bad: what the account can reach; did anything succeed.
4. Decide: false positive, investigate or incident (see incident-runbook.md).
5. Feed back: write the verdict; fix the rule.

Verdicts are kept in: SAMPLE place. Person on duty: SAMPLE name.

## Canaries, IDS and IPS

| Trap or sensor | Where | Alerts or blocks | Who is told | Status |
|---|---|---|---|---|
| SAMPLE canary record | | alerts | | open |

## Hunts

| Date | Hypothesis | Data and period | Result | Follow-up |
|---|---|---|---|---|
| SAMPLE | | | | |
```

## Done when

- [ ] Failed and successful sign-ins and refused admin access appear with time, who, what, result and source.
- [ ] No password or token is written to any log you checked.
- [ ] At least one rule has a bad sample that fires it and a good sample that does not.
- [ ] A named person reads each alert, and there is a written triage routine.
- [ ] Retention and read access are decided, or marked open with an owner.
