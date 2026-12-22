# Lesson 14.6 · Practising legally: CTFs and practice platforms

**Covers:** where you may practise: your own lab, intentionally vulnerable applications you run, hosted practice platforms and CTF events; the rules to read first; how to practise so that it helps your service; a short orientation on security roles and certifications. **Does not cover:** rules of engagement and reporting what you stumble on ([Lesson 0.2](../m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md)); planning a test at work ([Lesson 14.2](14-2-planning-a-test-scope-and-rules-of-engagement.md)); recommendations of a platform, course or certificate.

## 1 · The idea

A climbing gym is built to be climbed, and it still has rules. The neighbour's wall is not a gym, however good the holds look. Security practice needs places that are built and offered for it.

There are four.

- **Your own lab.** `helpdesk-lab` on `127.0.0.1`. You wrote the permission yourself, and nothing you do there reaches anybody else.
- **A vulnerable application you run yourself.** Some projects publish applications with deliberate flaws, such as OWASP Juice Shop. Run them on loopback only, never on a shared or public address, and get them from the project's own source.
- **A hosted practice platform.** A site that offers targets for you to test, under its own terms.
- **A CTF.** A *capture the flag* event is a game of security puzzles: solving one reveals a string, the flag, that scores points. Some are solo puzzles (web, cryptography, forensics and more); some have teams attacking and defending systems the organisers set up.

**Read the rules first.** On somebody else's platform the permission is their text, and it is narrow. Look for:

| Question | Why it matters |
|---|---|
| Which addresses are in scope? | The platform's own website is usually not a target |
| Which methods are forbidden? | Heavy automated scanning and flooding are common bans |
| May you work in a team, or share answers? | Publishing a solution during an event can disqualify you |
| What happens to other players? | Their sessions and machines are not yours to touch |
| May you use it from work? | Your employer's rules apply to your work network and laptop |

A permission ends where the text ends. A technique that was fine in a game is not fine on a real site that looks similar.

**Practise so that it helps your service.** Puzzles are fun and often unlike real work. Turn them into habits:

1. Pick a class of bug your service could have, from your threat model.
2. Practise finding it on a legal target.
3. Write the fix and the test that would catch it, in your own language.
4. Search your own code for the same pattern, and open a ticket for what you find.

An hour that ends with a new test in your repository is worth more than a day of points.

**Roles and certifications, briefly.** Security work is several jobs. **Application security** helps developers build and review safely. **Security operations** watches alerts and handles incidents. **Penetration testing** tests systems under agreement. **Cloud and platform security** hardens the infrastructure. **Governance, risk and compliance** turns requirements into policies and evidence. Many builders do parts of these without the title. **Certifications** exist for broad foundations, hands-on testing, particular cloud platforms and management. They differ in cost, in exam style and in how employers see them, which also varies by country. Before paying, read the current exam outline, look at job adverts you would answer, and ask people who do the job. This course recommends none.

## 2 · Why it matters

- **Skill needs practice, and practice needs permission.** A safe place removes the temptation to try things on a live site.
- **A platform's rules are a real limit.** Breaking them can cost your account, and going outside its targets can be an offence.
- **Practice that reaches your code pays back.** The same hour improves you and the service.

## 3 · Try it

Fifteen minutes. You write a practice plan whose first target is your own `helpdesk-lab` on `127.0.0.1`, under the [rules of engagement](../m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md). Nothing is signed up for or downloaded.

1. Make the notes folder:

```bash
mkdir -p ~/security-practice/notes
```

2. Create `~/security-practice/notes/practice-plan.md` with a title line and these headings: `## Target`, `## Rules`, `## Goal`, `## Time box`, `## Data handling`, `## Back to my service`.

3. List the planted bugs that are still in your lab, to pick a goal:

```bash
grep -n "PLANTED" ~/security-practice/helpdesk-lab/app.py
```

4. Fill in the plan: one bug class, 30 minutes, and under "Back to my service" the file or endpoint you will search afterwards. If no bug is left in your lab, pick one you fixed, and write the goal as: explain the bug, and show that the check for its lesson passes.

5. Paste the plan into the check card in this lesson.

**What you should see:** (3) On a lab as shipped, a list of lines with `PLANTED (Lesson N.M)`. If you fixed bugs, fewer lines, or comments that are still there above fixed code: the lesson number tells you where to look. (5) The card lists the six headings. It checks that they exist, not that the plan is wise.

## 4 · On your service

1. Ask your team whether there is time set aside for practice, and whether your organisation allows CTF sites from work machines.
2. Choose one bug class from section 4 of your [Security record](../../kit/security-record.md) and plan one session around it.
3. After the session, write one test or one review question for your service.
4. Never try what you learned on a system you have no permission for, your own company's included.

Questions to bring to the team: Which class of bug have we had before? Who would like to run a one-hour team puzzle with a written scope?

## 5 · Check yourself

1. Is a practice platform's own login page a target? **Not unless its rules say so: only the listed targets are in scope.**
2. What must you do before running a deliberately vulnerable application? **Bind it to loopback only and get it from the project's own source.**
3. What turns a puzzle into value for your service? **A test or a fix in your own code for the same class of bug.**
4. Does a certification give you permission to test a system? **No. Only the owner of the system can.**

## 6 · Record note

In section 14 of your [Security record](../../kit/security-record.md), write which legal practice targets your team uses and the next session's bug class. Mark the line decided, guess (?) or open, with a name.

<details>

<summary>Sources and further reading</summary>

- OWASP Juice Shop project: https://owasp.org/www-project-juice-shop/
- NIST SP 800-115, Technical Guide to Information Security Testing and Assessment: https://csrc.nist.gov/pubs/sp/800/115/final

This lesson is general information, not legal advice. All text, code and examples in this lesson are original. roadmap.sh (Cyber Security) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A climbing gym is built to be climbed, and it still has rules. Your neighbour's wall is not a gym, however good the holds look. Security practice needs places that are built and offered for it.

There are four. Your own practice lab, on your own computer. A deliberately vulnerable application that you run yourself, such as OWASP Juice Shop, on loopback only and from the project's own source. A hosted practice platform, under its terms. And a C T F, short for capture the flag, a game of security puzzles where each solution reveals a flag that scores points. Some events are solo puzzles, and some have teams attacking and defending systems the organisers set up.

On somebody else's platform, the permission is their text. Read it first. Which addresses are in scope? Which methods are banned? May you share answers? What about other players? May you use it from work? Your employer's rules apply to your work network and laptop. The permission ends where the text ends.

Then make practice pay back. Pick a bug class your service could have. Practise finding it on a legal target. Write the fix and the test in your own language. Search your code for the same pattern. An hour that ends with a new test beats a day of points. Puzzles are fun, and often unlike real work, so this step is what turns them into habits.

Security is several jobs: application security, security operations, penetration testing, cloud and platform security, and governance, risk and compliance. Many builders do parts of these without the title. Certifications exist for many of them. They differ in cost, in exam style and in how employers see them. Before paying, read the exam outline, look at job adverts and ask people who do the job. This course recommends none.

In the exercise, you'll write a practice plan with a target, rules, a goal, a time box, data handling and a step back to your service. You'll list the planted bugs left in your lab and pick one, or explain one you already fixed. Nothing is signed up for or downloaded. A card checks that all six headings are there.

On your own service, plan one session around a bug class from your threat model, and write it down in section fourteen of your security record.

</details>
