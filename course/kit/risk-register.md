# Risk register

**Question it answers:** what could hurt us most, and what did we decide about it?
Built in [Module 1](../modules/m01-security-concepts/README.md) ([Lesson 1.2](../modules/m01-security-concepts/1-2-risk-likelihood-impact-and-what-to-do-about-it.md)). It lands in your service's repository as `docs/security/risk-register.md` and feeds section 1 of the [Security record](security-record.md). Module 4 adds the threats you find, and Module 14 the weaknesses your tests find.

Ready file: `course/kit/files/docs/security/risk-register.md`.

**How to fill in a row**

| Column | Ask yourself |
|---|---|
| The sentence | Does it name a cause, a person, an action and a harm? |
| Likelihood, impact | Would a colleague be within one step of my score? |
| Answer | Reduce, avoid, transfer or accept: which one did we really choose? |
| Next step | Is it a task somebody could start on Monday? |
| Owner | Is it one person, and do they know? |
| Review date | What would have changed by then? |

**Sample row** (made up): Because *old accounts are never closed*, *a former employee* could *sign in and read tickets*, which would *expose colleagues' personal details*. Likelihood 2, impact 2, score 4. Reduce: close accounts on the last working day. Owner: the team lead.

**Keep it alive.** Look at the list for fifteen minutes a month. Close what is done, and re-score what changed. A register that nobody opens is a risk of its own.

**Done when**
- [ ] At least five risks are written as sentences.
- [ ] Every row has an answer, an owner and a review date.
- [ ] Accepted risks name who accepted them and why.
- [ ] The next review is in the team's calendar.
