# Rules of engagement

**Question it answers:** what may we test, when, how, and what makes us stop?
Built in [Module 0](../modules/m00-orientation-and-the-lab/README.md) ([Lesson 0.2](../modules/m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md)). It lands in your service's repository as
`docs/security/rules-of-engagement.md` and fills section 0 of the [Security record](security-record.md).
Module 14 uses it for a real test plan.

Ready file: `course/kit/files/docs/security/rules-of-engagement.md`. Copy it, then fill in every line.

| Part | Ask yourself | Answer | Status |
|---|---|---|---|
| Permission | Who is accountable for this system, and did they say yes in writing? | | |
| Scope | Could a stranger read this and know exactly what is in? | | |
| Time | Does the on-call person know the hours? | | |
| Methods | Is each method listed one the owner understands? | | |
| Off-limits | Which action could hurt real users? Is it excluded? | | |
| Stop conditions | Would I notice each one while testing? | | |
| Contacts | Does the phone number work tonight? | | |
| Data handling | What will I see that I must never copy? | | |

**How to use it.** One document per test, not one for ever. When the scope changes, the owner approves the new
version. If you can't fill in Permission, you don't have a test yet.

**Done when**
- [ ] A named owner approved the document on a date you can point to.
- [ ] The scope lists exact addresses, and everything else is out.
- [ ] There are at least three stop conditions.
- [ ] The on-call person knows where the document is.
