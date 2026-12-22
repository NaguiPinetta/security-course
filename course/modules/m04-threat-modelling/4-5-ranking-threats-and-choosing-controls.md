# Lesson 4.5 · Ranking threats and choosing controls

**Covers:** ranking threats by impact and likelihood; why precise-looking scores mislead; mitigating, accepting, removing or passing on a risk; turning a control into a ticket and a test; checking the model. **Does not cover:** risk basics and the register ([Lesson 1.2](../m01-security-concepts/1-2-risk-likelihood-impact-and-what-to-do-about-it.md)), scoring published vulnerabilities ([Lesson 14.1](../m14-testing-your-own-systems/14-1-vulnerability-management-cvss-epss-and-kev.md)), money estimates ([Lesson 17.3](../m17-governance-for-small-teams/17-3-putting-numbers-on-risk.md)), or the fixes themselves (Modules 6 to 8).

## 1 · The idea

A nurse at an emergency desk doesn't treat people in the order they arrived. A quick look at how bad it is and how fast it could get worse decides who goes first. The scale is rough, and that is fine, because it only has to put people in order.

You now have about twenty threats and time for a few. Give each two numbers from 1 to 3:

- **Impact**: how bad if it happens. 3 means other people's data or control of the service; 1 means a nuisance.
- **Likelihood**: how easily it could happen. 3 means any user can do it with a browser or a few lines; 1 means it needs access that is already hard to get.

Multiply them for a score from 1 to 9. Start at the top.

```yaml
  - { id: t5, flow: f2, stride: I, threat: "A user reads another user's ticket by changing its number", control: "Check the owner on every read", owner: your-name, status: open, impact: 3, likelihood: 3, response: mitigate, test: "alice gets 404 for bob's ticket" }
```

**Don't trust the decimals.** Older material uses DREAD, a scheme that rates five qualities and averages them. Two people often give one threat very different ratings, and the tidy result hides that it was a guess. Two small numbers and a short discussion are honest about how much you know. If two people disagree, ask what each one assumes. That conversation is worth more than the score.

**Four responses.**

| Response | Meaning | In the lab |
|---|---|---|
| Mitigate | Add a control that lowers the likelihood or the damage | Parameters in the search query |
| Remove | Delete the feature that carries the threat | Drop `/go` if nothing uses it |
| Transfer | Give part of it to someone else | A provider handles sign-in; you still check what it returns |
| Accept | Live with it, on purpose, with a reason and a date to look again | Page size is unlimited while there are four sample tickets |

The kit file records `mitigate` or `accept`. A removal is a mitigation, so note it in the control. When you transfer something, write what is left for you to do.

**Accepting needs a name.** It is a decision, so it needs a person allowed to make it and a reason that can turn false. "Low priority" is not a reason. "Only the operator can reach this" is.

**A control becomes a ticket and a test.** The **ticket** is the work: what to change, the threat id, the owner. The **test** is the proof, written before the fix: a request that should be refused and today is not. For t5:

> Ticket: Check the owner on ticket reads (threat t5). Done when alice gets 404 for bob's ticket through the API and the print view, and a test keeps it so.

A control with no test tends to disappear in a later change. The test fails on the day it does.

**Did we do well enough?** This is the fourth question. Check that every boundary-crossing flow has rows, every open row has a named owner, the top scores have tests or reasons, and the diagram still matches the code. Then date it, and repeat when the system changes.

## 2 · Why it matters

- **Effort goes where it counts.** Without an order, teams fix what is interesting.
- **Accepted risk stays visible.** A written reason can be challenged when the facts change.
- **Tickets get done, lists don't.** Work outside the normal backlog is rarely scheduled.
- **Tests keep fixes in place.** The next refactor can't quietly undo one.

## 3 · Try it

Twenty-five minutes, on your threat model.

1. Run the checker before you rank anything:

```bash
node ~/security-course/practice/check.mjs 4.5
```

2. Open `docs/security/threat-model.yaml`. Add `impact`, `likelihood` and `response` (`mitigate` or `accept`) to every row, and put your name as `owner` on every open row.
3. For each row scoring 6 or more, add `test: "..."`, one sentence saying what would prove the control. If you accept such a row, add `reason: "..."` instead. Do the same for any accepted row you care about.
4. Run the check again:

```bash
node ~/security-course/practice/check.mjs 4.5
```

5. Write tickets for your three highest scores in `docs/security/tickets.md`, three lines each: title with the threat id, what done means, owner.
6. Commit:

```bash
git add docs/security
git commit -m "Threat model: ranking, responses and tickets"
```

**What you should see:** (1) Three checks pass and two fail, if your file from Lesson 4.3 is complete:

```text
✓ threat-model.yaml is complete: at least 8 threats, none of the crossing flows left empty
✓ At least four flows cross a trust boundary
✓ Every open threat has a named owner
✗ Every threat has impact and likelihood from 1 to 3, and mitigate or accept
✗ Every threat scoring 6 or more names its test, or the reason it is accepted
3 of 5 checks pass.
```

Each failing line has a hint under it, left out here. (4) `5 of 5 checks pass. Well done.` The checker reads your file only; it can't tell whether your numbers are sensible, so compare your top five with a teammate or with this sample view: password guessing, ticket reads, the admin report and SQL in search score 9. (6) Git lists the model and the tickets.

## 4 · On your service

1. Score the threats you wrote for your own flow. Note where you had to guess.
2. Choose the top three. For each, write the ticket and the test.
3. Anything you want to accept goes to whoever can accept risk for the service, with the reason and a review date.
4. Add the tickets to the normal backlog. Agree with your team before you change anything that is shared.

Questions to bring to the team: Who may accept a risk here? Which top threat has no owner who can act? When do we read this file again?

## 5 · Check yourself

1. How is the score in this lesson calculated? **Impact times likelihood, each from 1 to 3.**
2. Why avoid a many-factor averaged score? **It looks precise while each factor is a guess that people rate differently.**
3. What must an accepted risk have? **A person who may accept it, a reason that could turn false, and a date to look again.**
4. Why write the test before the fix? **It shows the threat is real today and proves the fix, then guards against its return.**
5. What does the local check not judge? **Whether your numbers and controls are right; it checks the shape.**

## 6 · Record note

In section 4 of your [Security record](../../kit/security-record.md), write your top three threats with response and owner, and every accepted one with its reason, each marked decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- OWASP Cheat Sheet Series, Threat Modeling, response options: https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html (checked 2026-12-22).
- OWASP, Threat Modeling Process, which mentions DREAD as a numeric model: https://community.owasp.org/Threat_Modeling_Process (checked 2026-12-22).

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A nurse at an emergency desk doesn't treat people in arrival order. A rough look at how bad it is, and how fast it could get worse, is enough to put them in order.

You have about twenty threats and time for a few. Give each one impact and likelihood, from one to three, and multiply. Impact three means other people's data or control of the service. Likelihood three means any user can do it.

Don't trust the decimals. Older material uses DREAD, which rates five qualities and averages them. People rate them very differently, and the tidy result hides the guessing. When two people disagree, ask what each one assumes.

Then choose a response. Mitigate, with a control. Remove the feature. Transfer part of it, and write what is left for you. Or accept it on purpose. Accepting needs a person allowed to decide, a reason that could turn false, and a date to look again. Low priority is not a reason.

In the lab, parameters in the search query are a mitigation. Dropping the redirect route, if nothing uses it, is a removal. Letting a provider handle sign-in is a transfer, and you still check what it returns. The unlimited page size, with four sample tickets, is one you might accept.

A control becomes a ticket and a test. The ticket is the work, with the threat number and an owner. The test is the proof, written before the fix. For our lab, alice asks for bob's ticket and should get not found. Today it isn't refused.

Last, ask whether you did well enough. Every crossing flow has rows, every open row has a named owner, the top scores have tests or reasons, and the diagram still matches the code.

Why write all this down? Without an order, teams fix what is interesting. A written reason can be challenged when the facts change, and a test keeps the next change from quietly undoing a fix.

Now you try. Run the check first and you should see two failures. Add impact, likelihood and response to each row, add a test to each row scoring six or more, and run it again. Then write three tickets. The check reads your file's shape. Whether the numbers are sensible is for you and your team.

</details>
