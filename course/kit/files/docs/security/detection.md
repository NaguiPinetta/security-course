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
