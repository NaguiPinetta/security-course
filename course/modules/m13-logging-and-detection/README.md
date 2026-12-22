# Module 13 · Logging and detection

Prevention fails sometimes. This module makes sure you can tell: record the right events, know your log sources,
write rules that fire, plant a trap and go looking. You add security events and a canary to helpdesk-lab.

| | Page | Time |
|---|---|---|
| 13.1 | [What to log for security](13-1-what-to-log-for-security.md) | 30 min |
| 13.2 | [Log sources: event logs, syslog, netflow and packet captures](13-2-log-sources-event-logs-syslog-netflow-and-packet-captures.md) | 25 min |
| 13.3 | [SIEM, alerts and triage](13-3-siem-alerts-and-triage.md) | 30 min |
| 13.4 | [Writing detection rules](13-4-writing-detection-rules.md) | 35 min |
| 13.5 | [Canaries, honeypots, IDS and IPS](13-5-canaries-honeypots-ids-and-ips.md) | 30 min |
| 13.6 | [Threat hunting basics](13-6-threat-hunting-basics.md) | 30 min |

**By the end of this module** you can say what your service records, find an event in the right source, triage an
alert, write and test a detection rule, and run a small hunt.

**Adds to the security kit:** the [logging and detection plan](../../kit/logging-detection-plan.md), with a ready
file at [files/docs/security/detection.md](../../kit/files/docs/security/detection.md).

## Milestone: use it at work

- **At work you can now:** answer "who did that, when, and would we have noticed?" or say which log is missing.
- **Tool:** [Logging and detection plan](../../kit/logging-detection-plan.md), saved in your service's repo as
  `docs/security/detection.md`.
- **Security record:** section 13 lists events, sources, retention, rules, canaries and who reads alerts.
- **Done when:**
  - [ ] Failed and successful sign-ins and refused admin access appear with time, who, what, result and source.
  - [ ] No password or token is written to any log you checked.
  - [ ] At least one rule has a bad sample that fires it and a good sample that does not.
  - [ ] A named person reads each alert, and there is a written triage routine.
  - [ ] Retention and read access are decided, or marked open with an owner.

**Team session (optional, about an hour):** pick one bad event, for example "an admin password was guessed".
Trace on screen which log would show it, which rule would fire and who would look. Write the gaps down.
