# Lesson 17.2 · Compliance: SOC 2 and mapping controls

**Covers:** what compliance means; SOC 2 reports of Type 1 and Type 2 and the Trust Services Criteria; what counts as evidence; mapping one control to several frameworks; why compliant is not the same as secure. **Does not cover:** the frameworks themselves ([Lesson 17.1](17-1-frameworks-nist-csf-iso-27001-cis-controls-and-rmf.md)); numbers on risk ([Lesson 17.3](17-3-putting-numbers-on-risk.md)); what any law requires of you. This lesson is not legal advice.

## 1 · The idea

A restaurant can cook clean food and still fail an inspection, because nobody wrote down the fridge temperatures. It can also pass with a perfect logbook and serve a bad meal tonight.

**Compliance** means showing that you meet a stated set of requirements, to someone who did not watch you work. **Security** means that attacks fail or are caught. They overlap, and they are not the same.

**SOC 2** is a report about a company that provides a service, written by an independent accounting firm after an examination. It is a report that customers read, not a certificate. It is judged against the AICPA's **Trust Services Criteria**, in five areas: security, availability, processing integrity, confidentiality and privacy. The company and its auditor agree which areas are in scope, with security as the usual base.

| | Type 1 | Type 2 |
|---|---|---|
| Looks at | Whether controls are designed suitably | Design, and whether they worked |
| When | On one date | Over a period of months |
| Shows | "This is how we set it up" | "This is what happened" |

The criteria in use are from 2017, with guidance points revised in 2022. In October 2026 the AICPA proposed an update. It was open for comment until 15 January 2027 and was not final when this was written.

**Evidence** is what lets a stranger believe you: a setting exported with a date, a merged pull request with its review, the output of a scan with the commit it ran on, a ticket for an access removal. A screenshot taken the week before the audit shows one moment. For a Type 2 period, the evidence has to be spread across the period, so collect it as a by-product of the work.

**Map once, use often.** Frameworks ask for similar things in different words. Write your control once, in your own words, and note where it appears:

| Our control | CSF 2.0 | CIS v8.1 | ISO 27001 Annex A | SOC 2 |
|---|---|---|---|---|
| Each request checks who may see the record | PR.AA-05 | 6 | A.5.15, A.8.3 | CC6.1 |
| Code is scanned and reviewed before merge | PR.PS-06 | 16 | A.8.25, A.8.28 | CC8.1 |

This table is a starting point, not an official crosswalk. Check each identifier against your own copy of the text. A match in the table means "related", not "satisfies".

**Compliant is not secure.** A control can exist, have evidence and be too narrow. "Every pull request is reviewed" is true even if the reviewer only reads the title. An audit looks at what is in scope, so a forgotten test server can sit outside every page of the report.

## 2 · Why it matters

- **Customers may require it.** A sale can wait on a report or a certificate.
- **Evidence is cheap when automatic.** Rebuilding six months of proof by hand costs far more than saving it as you go.
- **One control list saves work.** A second framework becomes a new column, not a new project.
- **False comfort is a risk.** A clean report can stop people from asking what it did not cover.

## 3 · Try it

Twenty minutes. You start a control map and collect one piece of evidence from the lab.

1. Copy the kit file:

```bash
mkdir -p ~/security-practice/notes/evidence
cp ~/security-course/course/kit/files/docs/security/control-map.md ~/security-practice/notes/control-map.md
```

2. Run the secret scan on the lab and save what it says, with the date and the commit:

```bash
cd ~/security-practice/helpdesk-lab
node ~/security-course/practice/scan.mjs gitleaks . > ~/security-practice/notes/evidence/secrets-scan.txt
date +%F >> ~/security-practice/notes/evidence/secrets-scan.txt
git rev-parse --short HEAD >> ~/security-practice/notes/evidence/secrets-scan.txt
cat ~/security-practice/notes/evidence/secrets-scan.txt
```

3. In `control-map.md`, fill the row "No secrets in the repository": your name, the path of that file, and a status.

4. Do the code card. You write the function that says whether evidence covers a period.

**What you should see:** (2) `Nothing found.`, then `0 findings (gitleaks, offline, ...)` with your folder's path, then today's date and a short commit id. Your date and id differ. (3) The row is filled. It may say decided for the lab today, and nothing about next month. (4) The card passes when a long silence in the middle or at the end of a period is reported as a gap.

One clean scan is one point in time, like a Type 1 view. A scan saved on every pull request is what a period looks like.

## 4 · On your service

1. Ask whether anyone has been asked for SOC 2, ISO 27001 or a security questionnaire, and by whom.
2. Write five controls you already run, in your own words, with an owner and where the evidence appears today.
3. Where evidence exists only if someone remembers, look for a way to save it from the pipeline. Changing the shared pipeline is something to agree with your team first.
4. Take questions about laws, contracts and what you may promise to someone qualified to answer them.

Questions to bring to the team: What did we tell a customer we do, and can we show it? Which system is outside every list? Which control passes on paper and worries us anyway?

## 5 · Check yourself

1. What is the difference between a Type 1 and a Type 2 report? **Type 1 looks at design on one date; Type 2 also looks at whether controls worked over a period.**
2. Is a SOC 2 report a certificate? **No. It is an auditor's report that a customer reads.**
3. What makes a scan output useful as evidence? **It has a date, the commit it ran on and the full result.**
4. Why can a compliant company still be breached? **Controls can be narrow or poorly done, and the audit covers only what is in scope.**

## 6 · Record note

In section 17 of your [Security record](../../kit/security-record.md), link your [control map](../../kit/control-map.md) and write which report or certificate anyone has asked for. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

Checked December 2026.

- AICPA, Trust Services Criteria: https://www.aicpa-cima.com/search/trust+services+criteria
- AICPA, proposed update of the SOC 2 criteria, 28 October 2026: https://www.aicpa-cima.com/news/article/aicpa-proposes-update-of-soc-2-r-trust-services-criteria-to-enhance-the-relevance-usability-and-value-of-cpas-reports
- NIST CSF 2.0: https://nvlpubs.nist.gov/nistpubs/CSWP/NIST.CSWP.29.pdf

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A restaurant can cook clean food and fail an inspection because nobody wrote down the fridge temperatures. It can also pass with a perfect logbook and serve a bad meal tonight.

Compliance means showing you meet stated requirements to someone who didn't watch you work. Security means attacks fail or get caught. They overlap, and they aren't the same.

SOC two is a report about a company that provides a service, written by an independent accounting firm. It isn't a certificate. It's judged against the Trust Services Criteria: security, availability, processing integrity, confidentiality and privacy.

The company and its auditor agree which areas are in scope, with security as the usual base. A type one report looks at whether controls are designed suitably on one date. A type two report also looks at whether they worked over a period. An update to the criteria was proposed in October twenty twenty six, and wasn't final when this lesson was written.

Evidence is what lets a stranger believe you: a dated setting export, a merged pull request with its review, or a scan output with its date and commit. A screenshot from the week before the audit shows one moment. For a period, it has to be spread across the period.

Write each control once, in your own words, and note where each framework mentions it. For example, checking who may see a record appears under access control in several of them. This is a starting point, not an official crosswalk, so check each identifier against your own copy. A match means related, not satisfied.

And compliant isn't secure. A review can happen while the reviewer reads only the title. A forgotten server can sit outside the whole report.

Still, it matters, because a sale can wait on a report, and evidence is cheap when it's saved automatically.

In the exercise, you copy the control map, run the secret scan on the lab, and save the result with the date and commit. You fill in one row of the map. Then you write a function that spots gaps in evidence over a period. One clean scan is one point in time.

On your own service, write five controls you already run, with their owner and evidence. Take questions about law and contracts to someone qualified. This is not legal advice.

</details>
