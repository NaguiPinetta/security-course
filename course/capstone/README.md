# Capstone · Secure your service end to end

You fixed one weakness at a time and wrote one tool per module. The capstone puts them together: one repository
where the code, the infrastructure files and the documents all hold at the same moment, and a colleague who can
follow them without you.

Plan for six to ten hours over two weeks. In the lab it is mostly checking and writing. On your own service, most
of the time goes to talking with the people who own things.

## Before you start

The rules from [Lesson 0.2](../modules/m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md)
still apply. Tests run against `helpdesk-lab` on `127.0.0.1`. For your own service, use a test copy, with the owner's
written yes and a date.

## Part 1 · The lab

### 1. Do the fixes still hold?

Run every check of the lab again. This is a regression test: a later fix can undo an earlier one.

```bash
node ~/security-course/practice/check.mjs all
```

You see one line for each lesson with a check. For a ✗, run that lesson's own check to see which part fails. The
last line says `Every fix still holds.` when you are done.

### 2. Scan everything

```bash
cd ~/security-practice/helpdesk-lab
node ~/security-course/practice/scan.mjs semgrep
node ~/security-course/practice/scan.mjs gitleaks
node ~/security-course/practice/scan.mjs osv
node ~/security-course/practice/scan.mjs trivy-config
```

Decide about each finding that is left: fix it, or write down why not, who decided, and until when. If you kept the
bad sample of [Lesson 11.3](../modules/m11-ci-security-gates/11-3-static-analysis-sast-in-ci.md), Semgrep still finds
it. That is what the sample is for.

### 3. Put the documents in the repository

They go in the lab's `docs/security/` folder, except the workflow.

| File | Comes from | What it needs |
|---|---|---|
| `threat-model.yaml` | Module 4, with the AI flow of Module 16 | Eight threats or more, each with a control, an owner and a status |
| `api-checklist.md` | [API security checklist](../kit/api-security-checklist.md) | A result in every row, and evidence for every pass |
| `secrets.yaml` | [Rotation policy](../kit/secrets-rotation-policy.md) | An owner, a store, a period and a way to revoke for each secret; never a value |
| `incident-runbook.md` | [Incident runbook](../kit/incident-runbook.md) | No line marked SAMPLE, and no (role), (date) or (place) left |
| `record.md` | [Security record](../kit/security-record.md) | At least one line in each section, 0 to 17 |
| `.github/workflows/security.yml` | [Secure CI pipeline](../kit/secure-ci-pipeline.md) | Every placeholder filled in |

"Open", with a name, is a good answer. An empty section is not: nobody can tell whether you looked.

### 4. Run the capstone check, and commit

```bash
node ~/security-course/practice/check.mjs capstone
git add -A
git commit -m "Complete the security baseline"
```

The check reads files. It can't tell whether an owner agreed, or whether the evidence is true. Part 2 can.

## Part 2 · Your own service

Do this for one service you build or run, or one you know well. Work in this order: each step feeds the next.

1. **Scope.** The rules of engagement, signed by whoever owns the service.
2. **Threat model.** One hour with the team. Pick the three threats with the highest score.
3. **API checklist.** Test on a copy. Every fail becomes a ticket with an owner.
4. **One fix, end to end.** Take the worst finding. Fix it, add a test that fails without the fix, and review it with
   the [PR checklist](../kit/pr-security-review.md).
5. **Secrets.** List them by name and place. Rotate one, following your own policy.
6. **Dependencies.** Scan, fix what has a fix, and make an SBOM of the release you run today.
7. **CI gates.** Start with one gate that blocks and the rest as warnings.
8. **Detection.** One alert that a person receives. Trigger it in the test copy.
9. **Tabletop.** One hour, one scenario from [Module 15](../modules/m15-incident-response/README.md).
   Write down what the runbook got wrong.
10. **Show it.** Ten minutes with your team: the three top risks, what you fixed, what is open and who owns it.

## Ask someone else to read it

Give a colleague the repository and these four questions. Don't help.

- What are the three biggest risks, and who owns each?
- A key leaked. What do you do in the first ten minutes?
- Which finding did we accept, why, and until when?
- What stops a pull request from being merged?

Every question they can't answer in five minutes shows a gap in the documents, not in the reader.

## Done when

- [ ] `check.mjs all` says that every fix still holds.
- [ ] `check.mjs capstone` passes every check.
- [ ] Your own service has a threat model, a filled checklist and one real fix with a test.
- [ ] A colleague answered the four questions from the documents alone.
- [ ] Every open item has a name, and every accepted finding has an end date.
- [ ] A date is set, three months out, to read the Security record again.

## If you have no service at work

Use the lab for Part 2 as well, and ask a friend to be the reader. The tabletop works with two people.

## What this doesn't prove

You closed the weaknesses you looked for. A clean scan and a complete record don't mean that a service can't be
broken into. They mean that you know what you protect, what you checked, who decides, and what to do on a bad day.
Keep the record alive, and it stays true.
