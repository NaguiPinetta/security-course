# Lesson 4.6 · PASTA and other methods, in brief

**Covers:** PASTA and its seven stages; attack trees; LINDDUN for privacy; how each differs from the flows-and-STRIDE method you used; when the extra effort is worth it. **Does not cover:** attacker behaviour frameworks ([Lesson 1.5](../m01-security-concepts/1-5-threats-and-attackers-kill-chain-attandck-and-the-diamond-model.md)), handling personal data in an API (the API Design course, [security best practices](https://naguipinetta.github.io/api-design-course/learn/modules/m10-security-and-performance/10-1-api-security-best-practices) and its personal data module), or threats to AI agents (the AI Agents course, [the lethal trifecta](https://naguipinetta.github.io/ai-agents-course/learn/modules/m14-security-and-ethics/14-2-the-lethal-trifecta)).

## 1 · The idea

A map for walking, a map for driving and a map of underground pipes show the same town. Each answers a different question, and you pick by what you are trying to do.

What you built in this module starts from the **system**: draw the flows, then ask STRIDE's questions. Other methods start from somewhere else.

**PASTA**, the Process for Attack Simulation and Threat Analysis, starts from what the **business** stands to lose. It was described by Tony UcedaVélez and Marco Morana, and it runs in seven stages:

1. Set the objectives: what the business needs and what it must not lose.
2. Set the technical scope: what is included.
3. Break down the application: flows, stores and boundaries.
4. Analyse threats: who might want what, using what you know about attackers.
5. Analyse weaknesses: match threats to flaws in the design and code.
6. Model attacks: the paths by which a threat could use a weakness.
7. Analyse risk and impact: decide what to do, in business terms.

You have done much of stages 3, 5 and 7 already. What PASTA adds is the first and fourth stages and a clear line from a business loss down to a piece of code. That takes more people and more time.

**Attack trees** start from one **attacker goal** and break it down. The goal is the root. Under it are the ways to reach it. Some nodes need **any** one child; others need **all** of them. Here is one for the lab, written as indented text:

```text
Sign in as bob (any)
  guess bob's password (all)
    know the user name
    try many passwords
  guess bob's reset code (all)
    know the user name
    try many codes
  copy bob's session cookie
```

Read it for two things. Which step appears on several branches, so that one control closes more than one path? Here, limiting attempts per account weakens both guessing branches. And which branch would your controls leave open? Limits do nothing about a copied cookie. Block one step of an AND branch and that branch is dead. An OR node is only dead when every child is.

**LINDDUN** asks about **privacy**, where the harm can happen with every security control working. It comes from researchers at KU Leuven, and its name lists the threat types: **linking** data that should stay apart, **identifying** a person, **non-repudiation** (someone can't deny what they would want to deny), **detecting** that a person or record exists, **data disclosure**, **unawareness** of what happens to their data, and **non-compliance** with the law or policy. Note how non-repudiation is a protection in STRIDE and can be a harm here: a log that proves who did what is good for an admin's actions and may be bad for an anonymous complaint.

For `helpdesk-lab`, a LINDDUN pass would ask whether tickets need the author's name for every reader, how long closed tickets are kept, and whether users know the sign-in log records them.

**When is each worth it?**

| Method | Starts from | Worth it when | Cost |
|---|---|---|---|
| Flows with STRIDE | the system | Most changes; this is the default | An hour |
| Attack tree | one goal | One outcome would be very bad, or the attack takes several steps | An hour per goal |
| LINDDUN | personal data | The feature collects, shares or profiles people | A session, plus someone who knows the law that applies |
| PASTA | business loss | A high-value system where leaders must weigh and fund the work | Several sessions across teams |

Start with the first. Add another when a question it can't answer keeps coming back.

## 2 · Why it matters

- **One lens has blind spots.** STRIDE can pass a feature that embarrasses or exposes users while nothing is breached.
- **Heavy methods can stall.** A seven-stage process nobody finishes protects less than a finished hour.
- **Trees explain controls.** A picture of paths shows why one limit matters more than another.
- **Names help you read others.** A customer or auditor may ask which method you use. Say what you do, plainly.

## 3 · Try it

Fifteen minutes.

1. Open your model and pick the threat with the worst impact.

```bash
cd ~/security-practice/helpdesk-lab
grep -n "impact: 3" docs/security/threat-model.yaml
```

2. In `docs/security/attack-tree.md`, write a tree for one goal from your list, at least two levels deep, marking each branch `any` or `all`.
3. Under it, note which steps your controls block and which path is still open.
4. Do the coding exercise of this lesson: a function that says whether the goal is still reachable.
5. Commit:

```bash
git add docs/security/attack-tree.md
git commit -m "Threat model: attack tree"
```

**What you should see:** (1) One line for each row you gave impact 3; the ids and numbers are yours. (4) All tests pass once an `all` node needs every child. (5) Git reports one new file.

## 4 · On your service

1. Name the one outcome that would hurt most. Draw its tree on a page.
2. List the personal data your service holds and ask the seven LINDDUN questions about it. Do this from the schema, without copying real records.
3. Note which privacy points need a person who knows the law that applies to you.
4. Decide which method is your default and write that down.

Questions to bring to the team: Is there a feature where STRIDE felt like the wrong question? Who owns privacy questions here? Would a business-loss view change what we fund?

## 5 · Check yourself

1. What does PASTA start from that STRIDE over flows does not? **The business objectives and what the business stands to lose.**
2. In an attack tree, what is the difference between `any` and `all`? **`any` needs one child to succeed; `all` needs every child.**
3. Why can a system pass STRIDE and fail LINDDUN? **Privacy harm can happen while every security control works as designed.**
4. When is an attack tree worth drawing? **When one outcome is very bad or needs several steps.**
5. Which method is the sensible default for a small team? **Flows and trust boundaries with STRIDE, updated with each change.**

## 6 · Record note

In section 4 of your [Security record](../../kit/security-record.md), write which method your team uses by default and which features need a privacy pass, each marked decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- OWASP Cheat Sheet Series, Threat Modeling, on STRIDE, PASTA, LINDDUN and attack trees: https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html (checked 2026-12-22).
- Tony UcedaVélez and Marco M. Morana, "Risk Centric Threat Modeling" (Wiley, 2015), for PASTA.
- LINDDUN privacy threat modelling, KU Leuven (DistriNet).
- Bruce Schneier, "Attack Trees" (1999).

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A walking map and a map of underground pipes show the same town. You pick by what you are trying to do.

What you built starts from the system: draw the flows, then ask STRIDE's questions. Other methods start somewhere else, and each answers a different question.

PASTA starts from what the business stands to lose. It runs in seven stages: objectives, technical scope, breaking down the application, threats, weaknesses, attack paths, and risk and impact. You've done much of the breakdown, the weaknesses and the risk already. It adds a clear line from a business loss to a piece of code, and it costs more people and time.

An attack tree starts from one attacker goal, such as signing in as bob. Under it are the ways to get there. Some nodes need any one child, others need all of them. Limiting attempts per account weakens both the password branch and the reset code branch. It does nothing about a copied cookie.

Read a tree for two things: a step that appears on several branches, so one control closes more than one path, and a branch your controls leave open. Block one step of an all branch and it is dead. An any node is only dead when every child is.

LINDDUN is about privacy, where harm can happen while every security control works. It asks about linking, identifying, non-repudiation, detecting, data disclosure, unawareness and non-compliance. A log that proves who did what is good for an admin's actions, and may be bad for an anonymous complaint.

Which should you use? Start with flows and STRIDE for most changes. Draw a tree when one outcome would be very bad. Run LINDDUN when a feature collects or profiles people. Consider PASTA for a high value system where leaders must fund the work.

Start with one method and add another when a question keeps coming back that it can't answer. A heavy process nobody finishes protects less than one finished hour. And if a customer or auditor asks which method you use, say what you do, plainly.

Now you try. Write one attack tree for the lab, say which path your controls leave open, and finish the small exercise, where an all branch needs every one of its steps.

</details>
