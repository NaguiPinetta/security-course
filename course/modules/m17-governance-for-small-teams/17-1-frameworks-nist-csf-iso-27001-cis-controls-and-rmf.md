# Lesson 17.1 · Frameworks: NIST CSF, ISO 27001, CIS Controls and RMF

**Covers:** what a framework is; what NIST CSF 2.0, ISO/IEC 27001, the CIS Controls and the NIST Risk Management Framework are each for; how a small team picks one; sorting the course's kit under the CSF functions. **Does not cover:** SOC 2 and mapping one control to several lists ([Lesson 17.2](17-2-compliance-soc-2-and-mapping-controls.md)); numbers on risk ([Lesson 17.3](17-3-putting-numbers-on-risk.md)); a one-page programme ([Lesson 17.4](17-4-a-security-programme-on-one-page.md)).

## 1 · The idea

Before a flight, a pilot reads a list, although they know how to fly. The list is there so that nothing is forgotten on a busy day, and so that two pilots mean the same thing by "ready".

A **security framework** is an agreed list and vocabulary for security work. A **control** is one thing you do to lower a risk, such as checking who may read a record. A framework does not secure anything. It helps you see what you have not thought about, and explain what you do to people outside the team. Four names come up often.

**NIST Cybersecurity Framework (CSF) 2.0.** Published in February 2024 by NIST, the US standards institute, and free. It describes outcomes, not methods, under six **functions**:

| Function | Plain question |
|---|---|
| Govern | Who decides, and what are our rules? |
| Identify | What do we have, and what can go wrong? |
| Protect | What stops it? |
| Detect | How would we notice? |
| Respond | What do we do then? |
| Recover | How do we get back? |

Use it to find the thin areas and to talk to people who don't write code.

**ISO/IEC 27001.** An international standard for an **information security management system**: the way an organisation decides, does, checks and improves its security. The current edition is 2022, with a 2024 amendment on climate change. Its Annex A lists 93 reference controls. An organisation can be **certified** against it by an independent body. Use it when customers ask for the certificate. The text is paid.

**CIS Controls, version 8.1.** From the Center for Internet Security. Eighteen controls, broken into 153 smaller **safeguards**, ordered into three implementation groups. Group 1 has 56 safeguards and is the starting set for a small team. Use it as a to-do list.

**NIST Risk Management Framework (RMF), SP 800-37 Revision 2.** A process for one information system, in seven steps: prepare, categorise, select, implement, assess, authorise and monitor. A named person accepts the remaining risk before the system runs. It was written around US federal systems. Use it if you build for them, or borrow the idea that someone signs for the risk.

**How a five-person team picks.**

1. Did a customer, contract or law name one? Use that one, and get help reading what it asks.
2. If not, take CIS Implementation Group 1 as the list of things to do.
3. Use the six CSF functions as the headings when you report where you stand.
4. Leave ISO/IEC 27001 certification until a buyer makes it worth the time and the fee.

Pick one to work from. Tracking four lists with five people mostly produces spreadsheets.

**Now and next.** CSF calls a description of where you stand a **current profile**, and where you want to be a **target profile**. For a small team that can be two columns beside the six functions: what we do today, and what we want in a year. The difference is your work list. Choose two or three items, not twenty, and give each an owner. Look again after a quarter and move what is done to the first column.

## 2 · Why it matters

- **Gaps hide in what nobody does.** A team that loves code review may have no way to recover data. Six headings show that in a minute.
- **Customers speak in framework names.** Security questionnaires often ask which one you follow.
- **A list is not a result.** You can tick an item and still be open to the attack it was meant to stop.
- **Versions change.** Write the version next to the name, or two people will read different lists.

## 3 · Try it

Fifteen minutes. You sort the tools this course gave you under the six functions.

1. List the kit:

```bash
ls ~/security-course/course/kit
```

2. Do the code card. You write the function that groups the tools by CSF function and shows the empty ones.

3. Write one line about your weakest function to a note:

```bash
mkdir -p ~/security-practice/notes
echo "Thinnest function: Recover. Next step: test one restore." >> ~/security-practice/notes/frameworks.md
```

**What you should see:** (1) One page for each module's tool, plus `README.md`, `security-record.md` and a `files` folder. (2) The card passes when every tool has a sensible function and all six functions appear in the result, even the empty ones. (3) Nothing is printed. The line is in the file. Your weakest function may differ.

Sorting is a judgement, so some tools fit two places. What the exercise usually shows is that Protect is crowded and Recover is nearly empty. In this kit, only the incident runbook speaks about getting back.

## 4 · On your service

1. Ask whether any customer or contract names a framework. Ask the person who signs contracts, not only the developers.
2. For each of the six functions, write one thing your team really does and the proof you could show.
3. Where a function has nothing, add a risk to the register from [Lesson 1.2](../m01-security-concepts/1-2-risk-likelihood-impact-and-what-to-do-about-it.md).
4. Do not announce that you "follow" a framework until you have checked. It is a claim that customers may rely on, so agree the wording with your team first.

Questions to bring to the team: Which function would we struggle to show anything for? Who has promised what to a customer? Who accepts the risk that is left?

## 5 · Check yourself

1. What are the six functions of CSF 2.0? **Govern, Identify, Protect, Detect, Respond and Recover.**
2. Which of the four can an organisation be certified against? **ISO/IEC 27001.**
3. Where would a small team with no outside demand start? **With CIS Implementation Group 1 as a to-do list.**
4. What does the RMF ask before a system runs? **That a named person accepts the remaining risk.**

## 6 · Record note

In section 17 of your [Security record](../../kit/security-record.md), write which framework you work from, its version, why, and your thinnest function. Mark it decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

Checked December 2026.

- NIST, The NIST Cybersecurity Framework (CSF) 2.0: https://nvlpubs.nist.gov/nistpubs/CSWP/NIST.CSWP.29.pdf
- ISO/IEC 27001:2022: https://www.iso.org/standard/27001 and Amendment 1:2024: https://www.iso.org/standard/88435.html
- CIS Critical Security Controls v8.1: https://www.cisecurity.org/controls and the implementation groups: https://www.cisecurity.org/controls/implementation-groups
- NIST SP 800-37 Rev. 2: https://csrc.nist.gov/pubs/sp/800/37/r2/final

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A pilot reads a list before a flight, although they know how to fly. The list is there so nothing is forgotten, and so two pilots mean the same thing by ready.

A security framework is an agreed list and vocabulary for security work. A control is one thing you do to lower a risk. A framework secures nothing by itself. It shows what you haven't thought about and helps you explain what you do.

First, the NIST Cybersecurity Framework, version two point zero. It's free and describes outcomes under six functions. Govern asks who decides. Identify asks what we have and what can go wrong. Protect asks what stops it. Detect asks how we would notice. Respond and recover ask what we do then, and how we get back.

Second, ISO twenty seven thousand and one, the twenty twenty two edition. It's about a management system for security, and an organisation can be certified against it.

Third, the CIS Controls, version eight point one. Eighteen controls, broken into safeguards. Implementation group one is the starting set for a small team.

Fourth, the NIST Risk Management Framework. Seven steps for one system, ending in ongoing monitoring, with a named person accepting the remaining risk.

How does a five person team pick? If a customer, contract or law names one, use that. If not, take CIS group one as your to do list, and use the six functions as headings when you report. Leave certification until a buyer makes it worth it. Pick one to work from.

Then write two columns beside the six functions, what you do today and what you want in a year. The difference is your work list. Choose two or three items and give each an owner.

It matters because gaps hide in what nobody does, and because ticking an item doesn't mean the attack is stopped. Write the version next to the name.

In the exercise, you sort this course's tools under the six functions, using a short piece of Python. Protect usually ends up crowded, and recover nearly empty.

On your own service, ask whether anyone has named a framework to a customer. Write one real thing you do under each function, with its proof. Don't say you follow a framework until you've checked, and agree the wording with your team.

</details>
