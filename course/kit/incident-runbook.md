# Incident response runbook

**Question it answers:** when something goes wrong, who does what, who is called, and what happens first?

Built in [Module 15](../modules/m15-incident-response/README.md). It lives in your service's repository as
`docs/security/incident-runbook.md` and fills section 15 of the [Security record](security-record.md). Keep a
copy you can read when the service and your sign-in system are down.

## How to use it

1. Copy [the ready file](files/docs/security/incident-runbook.md).
2. Replace every line marked SAMPLE, and mark what you have not agreed as open.
3. Paste it into the check card of [Lesson 15.2](../modules/m15-incident-response/15-2-preparation-and-runbooks.md).
4. Rehearse it with the one-hour tabletop of [Lesson 15.6](../modules/m15-incident-response/15-6-lessons-learned-and-a-tabletop-exercise.md).

## The file

```markdown
# Incident runbook: SAMPLE service

Owner: (role). Last reviewed: (date). Next review: (date). Replace every line marked SAMPLE. No passwords,
keys or personal data in this file: write where they are kept.

## Roles

| Role | Person | Deputy |
|---|---|---|
| Incident lead: decides, sets the level | SAMPLE | SAMPLE |
| Operations: investigates, runs commands | SAMPLE | SAMPLE |
| Communications: users, support, managers | SAMPLE | SAMPLE |
| Scribe: times and facts | SAMPLE | SAMPLE |
| Decision maker: may take the service offline | SAMPLE | SAMPLE |

One person may hold several roles. Say which one you are speaking as.

## Contacts

| Who | How to reach, also out of hours |
|---|---|
| Service owner | SAMPLE owner@example.com, phone list in (place) |
| Hosting provider support | SAMPLE |
| Legal contact | SAMPLE |
| Outside specialist | SAMPLE |
| Out-of-band channel, and how to join | SAMPLE phone bridge, number in (place) |

## Preparation

| Item | Answer |
|---|---|
| Who can reach logs, console, database, secret store, domain settings | SAMPLE |
| Emergency account: where its credentials are, who is alerted when it is used | SAMPLE |
| Backups: how often, where, who cannot change them | SAMPLE |
| Last restore test: date, duration, data that would be lost | SAMPLE |
| Notification duties and deadlines, as told by the legal contact | SAMPLE ask your legal contact |
| Where a printed or offline copy of this runbook is | SAMPLE |

## Identification

| Level | Meaning | Who moves |
|---|---|---|
| SEV1 | confirmed misuse of an admin account or personal data, or the service is down | lead and decision maker now |
| SEV2 | confirmed misuse of an ordinary account, or a live secret exposed | lead today |
| SEV3 | suspicious, not confirmed | one person, with a time to report |

If a fact that matters is unknown, take the higher level. First ten minutes: write the time and the report; name a
lead and a level; open the out-of-band channel if needed; ask what was seen, whether it continues, what the
account or secret can reach, whether personal data is in reach, what changed, and what is only a guess.

## Containment

Keep quick copies of logs and data first, unless harm is happening now.

| Situation | Step | Who may run it | What it breaks |
|---|---|---|---|
| Stolen admin account | new password, end all sessions, delete reset codes, check second factors | SAMPLE | that person signs in again |
| Stolen session or token | rotate the signing key | SAMPLE | everyone signs in again |
| Leaked provider key | revoke, issue a new one (see `docs/security/secrets.yaml`) | SAMPLE | SAMPLE |

## Eradication

- How did they get in? Close that way.
- Look for new accounts, changed roles, new keys, changed data and scheduled jobs.
- Rebuild what you cannot trust from a known-good source.

## Recovery

- Restore changed data from a tested backup, and compare.
- Prove the old access is refused by testing it.
- Watch the affected account and service; say for how long and who.
- The lead says when the incident is over.

## Lessons learned

- Review within a few days, blameless, from the timeline.
- Note: summary, timeline, impact, what went well, what went badly, contributing causes, actions.
- Each action has an owner, a date and a check. Update the threat model, risk register and this runbook.
```

## Done when

- [ ] the runbook names a lead, a deputy, a legal contact and an out-of-band channel;
- [ ] a backup was restored, with its date and duration written down;
- [ ] the severity levels have an example from your service;
- [ ] one tabletop was run and its actions have owners and dates.
