# Lesson 17.4 · A security programme on one page

**Covers:** what a security programme is for a small team; the five parts that fit on one page: what we protect, our rules, who does what, the calendar, and what is open; how to keep the page true; finding what is overdue. **Does not cover:** choosing a framework ([Lesson 17.1](17-1-frameworks-nist-csf-iso-27001-cis-controls-and-rmf.md)); evidence for outsiders ([Lesson 17.2](17-2-compliance-soc-2-and-mapping-controls.md)); on-call for the service itself ([Running services in production, Module 15](https://naguipinetta.github.io/production-course/learn/modules/m15-on-call-and-incidents/README)).

## 1 · The idea

In a shared house, one sheet on the fridge says who takes out the bins, on which day, and who to call when the water stops. Nobody reads a forty-page house manual. Everybody reads the fridge.

A **security programme** is the set of security jobs a team has agreed to keep doing, with a name and a rhythm for each. In a large company it fills a department. For a small team it can be one page that points to the documents you already wrote in this course.

The page has five parts.

**1. What we protect.** Two or three sentences: the service, the data that would hurt people if it leaked, and the top three risks from your threat model.

**2. Our rules.** A **policy** is a rule the team has agreed on, written so that you can tell whether it was followed. "We take security seriously" is not a policy. "Every change is reviewed by a second person before it is merged" is. Five to eight are enough to start. Link each one to the document or the pipeline step that carries it out.

**3. Who does what.** One **accountable** person for security: the one who makes sure it happens and accepts the remaining risk, not the one who does all of it. Then a name for each repeating job, and a second name for holidays. A job that belongs to "the team" belongs to nobody.

**4. The calendar.** Most security work is not a project that ends. It comes back:

| Rhythm | Job |
|---|---|
| Every pull request | review checklist, CI gates |
| Weekly | new scan findings and alerts, 20 minutes |
| Monthly | exceptions that expire soon; accounts of people who left |
| Quarterly | restore a backup; review who has access; read the top risks again |
| Yearly | tabletop exercise; threat model from the start; this page |

These are a starting point, not a standard. A job you can't keep up is worse than a rarer one that really happens, because people believe the page.

**5. What is open.** The gaps you know about, each with a name and a date. An honest list of five gaps tells a reader more than a page of green ticks.

**Keeping it true.** A page goes stale quietly. Three habits help. Put it in the repository, so a change is a pull request. Write the date when each job was **last done**, not only how often it should be. And let a small script compare those dates with today, so that overdue jobs show themselves.

**What it costs.** Expect a few hours each month, and say so when you plan the work. If there is no time for it, that is a decision too. The accountable person should make it, knowingly.

## 2 · Why it matters

- **Security fades without a rhythm.** The first scan is exciting. The twelfth one needs a name and a day.
- **People leave.** One page tells the next person what the team promised and where the rest is written.
- **A rule nobody can check is a wish.** If you can't say how you would notice that it was broken, rewrite it.
- **Small and real beats large and copied.** A policy pack from the internet describes somebody else's company.

## 3 · Try it

Twenty minutes. You write the page for your practice service and find what is overdue.

1. Go to the lab and make sure the folder exists:

```bash
cd ~/security-practice/helpdesk-lab
mkdir -p docs/security
```

2. Create `docs/security/README.md` with this content. It becomes the first thing people see in that folder:

```markdown
# Security of helpdesk-lab

Accountable: alice. Stand-in: bob. Page last read: 2026-12-22.

## What we protect
Support tickets, which can hold personal data. Top risks: see threat-model.yaml.

## Our rules
- A second person reviews every change (pull request checklist).
- No secret is stored in the repository (gitleaks in CI).
- A finding we accept has an owner and an end date.

## Who does what, and when
| Job | Owner | Every (days) | Last done |
|---|---|---|---|
| Look at new scan findings | bob | 7 | 2026-12-18 |
| Review who has access | alice | 90 | 2026-08-30 |
| Restore a backup | carol | 90 | never |
| Tabletop exercise | alice | 365 | 2026-12-10 |

## Open
- Nobody has restored a backup yet. Owner: carol. By: 2027-01-31.
```

3. Before you run anything: which two jobs are overdue on 22 December 2026?

4. Do the code card. You write the function that finds the overdue jobs, including the one that was never done.

5. Commit the page:

```bash
git add docs/security/README.md
git commit -m "Add the security programme on one page"
```

**What you should see:** (1) Nothing is printed. (3) The access review, 114 days old against a limit of 90, and the restore, which has never been done. (4) The card passes when both appear, the most overdue first, and a job that is due exactly today is not listed yet. (5) One file changed.

The names and dates are samples. What matters is the "Last done" column. Without it, this page would look healthy.

## 4 · On your service

1. Start from what already happens. Write down the security jobs somebody really did in the last three months, with the date.
2. Add at most three jobs that are missing. Take them from your thinnest function in Lesson 17.1.
3. Ask one person to be accountable. Agree it with them and with their manager first; don't write a name down without asking.
4. Save the page as `docs/security/README.md` in your service's repository, and link the documents that this course helped you write.
5. Put the weekly and quarterly jobs in the team's calendar.

Questions to bring to the team: Which of our rules could we show was followed last week? Which job would stop if one person left? What did we agree to and quietly stop doing?

## 5 · Check yourself

1. What is a security programme for a small team? **The security jobs it has agreed to keep doing, with a name and a rhythm for each.**
2. What makes a sentence a usable policy? **You can tell whether it was followed.**
3. What does the accountable person do? **Makes sure the work happens and accepts the remaining risk; they don't do all of it.**
4. Why write "last done" next to "how often"? **Because a plan alone looks healthy even when nothing has been done.**

## 6 · Record note

In section 17 of your [Security record](../../kit/security-record.md), link your one-page programme, and write the accountable person and the most overdue job. Mark each decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- NIST, The NIST Cybersecurity Framework (CSF) 2.0, the Govern function (roles, policy, oversight): https://nvlpubs.nist.gov/nistpubs/CSWP/NIST.CSWP.29.pdf
- The calendar and the five parts are this course's own suggestion, not taken from a standard.

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

In a shared house, one sheet on the fridge says who takes out the bins, on which day, and who to call when the water stops. Nobody reads a forty page house manual. Everybody reads the fridge.

A security programme is the set of security jobs a team has agreed to keep doing, with a name and a rhythm for each. For a small team it can be one page that points to the documents you already wrote in this course.

The page has five parts. First, what we protect: the service, the data that would hurt people if it leaked, and the top three risks.

Second, our rules. A policy is a rule the team has agreed on, written so that you can tell whether it was followed. We take security seriously is not a policy. Every change is reviewed by a second person before it is merged, that is one. Five to eight are enough to start.

Third, who does what. One accountable person makes sure it happens and accepts the remaining risk. They don't do all of it. Then a name for each repeating job, and a second name for holidays. A job that belongs to the team belongs to nobody.

Fourth, the calendar. Some jobs happen on every pull request. New findings and alerts, weekly. Expiring exceptions, monthly. A backup restore and an access review, quarterly. A tabletop exercise, yearly. This is a starting point, not a standard. A job you can't keep up is worse than a rarer one that really happens, because people believe the page.

Fifth, what is open. An honest list of five gaps tells a reader more than a page of green ticks.

A page goes stale quietly. So keep it in the repository, write when each job was last done, and let a small script compare those dates with today.

Expect a few hours each month. If there is no time for it, that is a decision too, and the accountable person should make it knowingly.

Why bother? The first scan is exciting. The twelfth one needs a name and a day. People leave, and one page tells the next person what the team promised. And a rule nobody can check is only a wish.

In the exercise, you write the page for the practice service. Two jobs are overdue. The access review is one hundred and fourteen days old, against a limit of ninety, and the restore has never been done. Then you write the function that finds them.

On your own service, start from what already happens. Write down the security jobs somebody really did in the last three months. Add at most three that are missing. Ask one person to be accountable, and agree it with them first.

</details>
