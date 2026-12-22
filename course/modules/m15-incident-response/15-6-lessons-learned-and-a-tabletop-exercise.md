# Lesson 15.6 · Lessons learned and a tabletop exercise

**Covers:** a blameless review of a security incident; the review note; a one-hour tabletop on a leaked token, with roles, injects and questions, answered from the course's security kit. **Does not cover:** writing a postmortem for an outage in depth (the Production course, [Lesson 15.5](https://naguipinetta.github.io/production-course/learn/modules/m15-on-call-and-incidents/15-5-blameless-postmortems)), drills that break a running system (its [Lesson 15.6](https://naguipinetta.github.io/production-course/learn/modules/m15-on-call-and-incidents/15-6-game-days)) or revoking a key step by step (the [leaked-secret drill](../m09-secrets/9-5-a-leaked-secret-drill.md)).

## 1 · The idea

Pilots tell each other about near misses. That works only because telling the story does not end a career. If it did, the next crew would never hear it.

A **blameless review** asks how the incident was possible, not who to punish. People acted on what they could see at the time. "They should have noticed" explains nothing. "The alert went to a mailbox nobody reads" can be fixed. Blameless does not mean without responsibility: every action gets an owner and a date.

Hold the review within a few days, while memory is fresh. Start from the timeline, not from opinions. The **review note** has seven parts:

- **Summary:** what happened, in three sentences.
- **Timeline:** times in UTC, facts only.
- **Impact:** what was affected, in numbers where you have them, and what you don't know.
- **What went well:** keep it.
- **What went badly:** where time was lost.
- **Contributing causes:** usually several. Ask "how was that possible?" more than once.
- **Actions:** each with an owner, a date and a way to check it is done. Few actions that happen beat many that don't.

Then update the threat model, the runbook and the risk register. An incident that changes nothing will have a repeat.

A **tabletop exercise** is a rehearsal by conversation. Nothing is touched. A facilitator reads a story in pieces, called **injects**, and the team says what it would do, who would do it and where that is written. It finds missing phone numbers and unclear decisions while finding them is cheap. It does not prove that the commands work.

**The script, one hour.** Sample story: your service sends email through a provider with a key named `MAIL_API_KEY`. A CI job printed it into its log.

Roles: facilitator (reads the injects, does not answer), incident lead, operations, communications, scribe. With three people, combine lead with communications, and facilitator with scribe.

Before you start, open the [incident runbook](../../kit/incident-runbook.md), your `docs/security/secrets.yaml` ([rotation policy](../../kit/secrets-rotation-policy.md)), the [Security record](../../kit/security-record.md) and the [secure CI pipeline](../../kit/secure-ci-pipeline.md). Allow 5 minutes for the rules, about 7 for each of six injects, and 13 for the review.

| Minute | Inject, read aloud | Questions |
|---|---|---|
| 5 | "A colleague writes: the mail key is visible in yesterday's CI log." | Is this an incident? Which level? Who is lead? Where do we talk? |
| 12 | "The log can be read by everyone in the company, and by two contractors." | Who owns this key? Who can revoke it, and what stops working? |
| 19 | "The provider's dashboard shows sends at 03:12 from an address we don't know." | Does the level change? What do we save first? How far back do the logs go? |
| 26 | "The only person with the provider's admin login is on holiday." | What is the way in? Who may approve using it? |
| 33 | "Password reset emails have stopped since the key was revoked. Support has a queue." | What do we tell users, who writes it, and when is the next update? |
| 40 | "A developer offers to delete the CI log and the job's history to clean up." | What do we keep first? Who decides? Do we have to notify anyone? |
| 47 | Stop. Review. | Where did we guess? What is written nowhere? Name three actions with owners. |

What the facilitator listens for: revoke before cleaning; a named owner from `secrets.yaml`; sends checked from the time of exposure, not of discovery; evidence copied before the log is removed; the notification question sent to the legal contact, not answered from memory.

## 2 · Why it matters

- **Blame hides facts.** People who fear it report late and tell less.
- **Actions without owners evaporate.**
- **A rehearsal is cheap.** An hour finds what would cost a night.
- **A tabletop flatters you.** Saying "we would restore it" is not restoring it; test those claims separately.

## 3 · Try it

Forty minutes. No lab needed. With a colleague, take turns as facilitator. Alone, write your answers to each inject before reading the next, with a 5-minute timer per inject.

1. Make a working folder and a file for your answers:

```bash
mkdir -p ~/security-practice/ir/tabletop
cd ~/security-practice/ir/tabletop
date -u +"Tabletop started %Y-%m-%dT%H:%MZ" > answers.md
```

2. Run the six injects. For each, write: what you do, who does it, where that is written. Write "nowhere" when it is nowhere. That is the useful result.

3. Create the review note with its seven headings:

```bash
printf '# Review: leaked mail key (tabletop)\n\n## Summary\n\n## Timeline\n\n## Impact\n\n## What went well\n\n## What went badly\n\n## Contributing causes\n\n## Actions\n' > review.md
```

4. Fill in `review.md`. Treat the story as if it had happened. Give at least three actions, each with a role, a date and a check.

5. Paste the note into the check card below. Then fix one "nowhere" in your runbook at `~/security-practice/ir/incident-runbook.md`.

**What you should see:** (1) `answers.md` holds one dated line. (2) Some answers say "nowhere", often for who may approve emergency access and who writes to users. (3) `review.md` has a title and seven empty sections. (5) The card shows seven "Has ..." lines. It checks the shape only: ask a colleague whether the causes and actions are any good.

## 4 · On your service

1. Book one hour and run the script with your own secret, provider and names. Tell people it is an exercise, in every message.
2. Do not revoke or delete anything real during a tabletop.
3. Put the actions into your normal work tracker.
4. Run another in a few months with a different story: a lost laptop, a stolen admin session, a bad dependency ([Module 10](../m10-dependencies-and-the-supply-chain/README.md)).

Questions to bring to the team: Which inject had no answer? Which action from the last incident is still open? Who will run the next exercise?

## 5 · Check yourself

1. What does blameless mean? **The review asks how it was possible and fixes the system, while actions still have owners.**
2. What is an inject? **A new piece of the story read out during the exercise that the team must respond to.**
3. What can't a tabletop prove? **That the commands, restores and access actually work.**
4. Why does the review start from the timeline? **It keeps the discussion on what happened and in what order, not on memory and opinion.**
5. What makes a good action? **An owner, a date and a way to check that it is done.**

## 6 · Record note

In section 15 of your [Security record](../../kit/security-record.md), write the date of your last tabletop, its story, and the open actions with owners. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- NIST SP 800-61 Rev. 3, on lessons learned and testing procedures: https://csrc.nist.gov/pubs/sp/800/61/r3/final (checked 2026-12-22).
- CISA, tabletop exercise packages: https://www.cisa.gov/resources-tools/services/cisa-tabletop-exercise-packages

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

Pilots tell each other about near misses. That works only because telling the story does not end a career. Incidents are the same. People who fear blame report late and tell less.

A blameless review asks how the incident was possible, not who to punish. "They should have noticed" explains nothing. "The alert went to a mailbox nobody reads" can be fixed. Every action still gets an owner and a date. Hold the review within a few days, while memory is fresh.

The review note has seven parts: summary, timeline, impact, what went well, what went badly, contributing causes and actions. Start from the timeline, not opinions. Then update the threat model, the runbook and the risk register.

A tabletop exercise is a rehearsal by conversation. A facilitator reads a story in pieces, called injects, and the team says what it would do, who would do it and where that is written. Nothing real is touched. It finds missing phone numbers and unclear decisions while finding them is cheap.

The sample story lasts an hour. The roles are facilitator, incident lead, operations, communications and scribe. Keep the runbook, your secrets file, the security record and the pipeline page open. A CI job printed your mail key into its log. Then you learn that many people can read that log. Then the provider shows sends from an unknown address. Then the only person with the admin login is on holiday. Then password reset emails stop after you revoke the key. Then a developer offers to delete the log to clean up. Listen for revoking before cleaning, copying evidence before anything is removed, and taking the notification question to your legal contact.

When an answer is written nowhere, write "nowhere". That is the useful result. Afterwards write the review note with three actions, and paste it into the check card, which looks for all seven headings. It checks the shape, so ask a colleague about the content.

Be honest about the limit. Saying you would restore a backup is not restoring it. Test those claims separately.

On your service, book the hour, and tell people in every message that it is an exercise. Do not revoke or delete anything real. Put the actions into your normal tracker, and run another in a few months with a different story, such as a lost laptop or a stolen admin session.

</details>
