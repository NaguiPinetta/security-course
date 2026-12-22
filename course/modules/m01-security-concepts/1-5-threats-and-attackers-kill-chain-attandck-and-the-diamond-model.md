# Lesson 1.5 · Threats and attackers: kill chain, ATT&CK and the Diamond Model

**Covers:** the kinds of attackers a small service really meets; three ways to describe an attack (the kill chain, MITRE ATT&CK and the Diamond Model); one story told in all three; using them to place your defences and find gaps. **Does not cover:** finding threats in your own design ([Module 4](../m04-threat-modelling/README.md)); writing detection rules ([Lesson 13.4](../m13-logging-and-detection/13-4-writing-detection-rules.md)); how credential attacks work in detail ([Lesson 5.4](../m05-identity-and-access/5-4-credential-attacks-stuffing-spraying-pass-the-hash-and-replay.md)).

## 1 · The idea

After a burglary, three people describe it. The neighbour tells it in order: "They watched the house, came over the fence, broke a window, took the laptop." The police officer uses a list of known methods: "Entry through a rear window, tool marks from a screwdriver." The detective draws connections: who, with which tools, using which car, against which house.

All three describe the same night. Security people do the same, with three well-known models.

**First, who are the attackers?** For most services, they aren't masterminds:

- **Automated opportunists.** Programs that try known weaknesses and leaked passwords on every address they find. They didn't choose you.
- **Criminals after money.** They want data to sell, or systems to lock and ransom.
- **Insiders.** People with real access: sometimes angry, more often in a hurry.
- **Targeted attackers.** Skilled, patient, and interested in you in particular. Real, but rare for a small service.

The first group is why basic hygiene pays so well. It stops the attacks that arrive every day.

**The story.** A member of staff used the same password on a shopping site and at work. The shopping site leaked. A program tried the leaked pair against the helpdesk, and it worked. The attacker read tickets for a week, found an export link in one of them, and downloaded a payroll file.

**1. The kill chain tells it in order.** Lockheed Martin published the Cyber Kill Chain. It splits an attack into seven steps: reconnaissance, weaponization, delivery, exploitation, installation, command and control, and actions on objectives. The lesson behind it: an attack is a **chain**, and you can break it at any link. It was made for attacks with malicious files, so our story skips links. Nothing was installed. Don't force a story into all seven steps.

**2. ATT&CK names the methods.** MITRE ATT&CK is a public catalogue of what attackers have really been seen doing. A **tactic** is the goal of a step, such as getting credentials. A **technique** is a way to reach it, with a number. Our story contains:

| In the story | Technique |
|---|---|
| A program tries leaked name and password pairs | T1110.004, Credential Stuffing |
| The attacker signs in with a real account | T1078, Valid Accounts |
| The file leaves through an ordinary web connection | T1567, Exfiltration Over Web Service, if a web service was used to take it out |

The numbers let two teams talk about the same thing, and each page lists ways to detect and prevent the technique. It isn't a checklist to complete. Nobody defends against all of it.

**3. The Diamond Model connects the parts.** It draws every event as a diamond with four corners: the **adversary**, their **capability** (the method or tool), their **infrastructure** (the addresses they use) and the **victim**. Its strength is moving from a known corner to an unknown one. We know the infrastructure: one address. Which other accounts did that address try? Now we know more victims.

**When to use which.** Use the chain to ask "at which step could we have stopped this?" Use ATT&CK to ask "do we see and handle this method?" Use the diamond during an incident to ask "what else is connected?" For a small team, one story told well beats three models filled in badly.

**Look at the story as a defender.** A second factor breaks it at the sign-in. A limit on attempts makes the guessing slow and visible. A narrow access rule keeps the attacker to one person's tickets. A log of downloads tells you which week to look at.

## 2 · Why it matters

- **Defences get placed, not sprinkled.** Following a story step by step shows where you have three controls and where you have none.
- **You learn from other people's bad days.** Published reports use these words. Once you know them, you can read a report and ask whether it would have worked on you.
- **Early links are cheaper.** Stopping a sign-in is easier than finding out what somebody read in a week.

## 3 · Try it

Twenty minutes. You play the defender and look for the story in the lab's log.

1. Start the lab. In the second terminal, make a small event to look at: three wrong passwords for bob. They are your own requests to your own lab:

```bash
cd ~/security-practice/helpdesk-lab
for i in 1 2 3; do curl -s -d name=bob -d password=guess$i http://127.0.0.1:5050/login; done
```

2. Read what the lab wrote down:

```bash
tail -3 helpdesk.log
```

3. Try to answer three defender's questions from those lines alone. Did any attempt succeed? From which address did it come? Was it one person mistyping, or a program?

4. On paper, make a table with the four steps of the story: leaked password tried, sign-in, reading for a week, download. For each, write what would **stop** it and what would **show** it.

5. Do the code card. You write a function that finds the first step of an attack story that no control covers.

**What you should see:** (1) Three times `{"error":"wrong name or password"}`. (2) Three lines like `INFO login attempt name=bob password=guess1`. (3) You can't answer any of the questions. The log doesn't say whether an attempt worked, and it has no address. Worse, it keeps the password, so the log itself has become something to steal. Lessons 8.5 and 13.1 repair this. (4) Most people have ideas for stopping the sign-in and very few for noticing the week of reading. That gap is common, and now you've seen it on your own page.

## 4 · On your service

Tell one story about your service. Half an hour, on paper.

1. Take the data that you ranked highest in Lesson 1.1. Pick an ordinary attacker: the automated opportunist or the hurried insider.
2. Write four to six steps from their first contact to the harm. Keep to what is plausible.
3. Under each step, write one control that would stop it and one signal that would show it. Leave a blank where you have neither.
4. Look at the earliest blank. That's a good place to spend your next hour.

Keep the page with your record, not in a public ticket. It is a map of your weak spots.

Questions to bring to the team: Which step would we notice first today? How many days could someone read quietly? Have we ever told an incident as a story from the beginning?

## 5 · Check yourself

1. Which kind of attacker does a small service meet most often? **Automated opportunists that try known weaknesses and leaked passwords everywhere.**
2. What is the main lesson of the kill chain? **An attack is a chain of steps, and breaking any link stops it.**
3. What is the difference between a tactic and a technique in ATT&CK? **A tactic is the attacker's goal in a step; a technique is a way to reach it.**
4. What are the four corners of the Diamond Model? **Adversary, capability, infrastructure and victim.**
5. Why is ATT&CK not a checklist? **It lists methods seen across the world; you pick the ones that matter for your service, because nobody covers all of them.**

## 6 · Record note

In section 1 of your [Security record](../../kit/security-record.md), write your attack story in at most six short steps, and mark the earliest step where nothing would stop it or show it as **open**, with a name.

<details>

<summary>Sources and further reading</summary>

- MITRE ATT&CK, Enterprise matrix: https://attack.mitre.org/ (technique names and numbers can change between versions; look them up there before you use them in a report).
- Lockheed Martin, Cyber Kill Chain (Hutchins, Cloppert and Amin, 2011).
- Caltagirone, Pendergast and Betz, The Diamond Model of Intrusion Analysis (2013).

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

After a burglary, three people describe it. The neighbour tells it in order: they watched the house, came over the fence, broke a window. The police officer uses a list of known methods. And the detective draws connections: who, with which tools, using which car, against which house. Same night, three descriptions. Security has three models like that.

First, who are the attackers? For most services, not masterminds. The most common are automated opportunists: programs that try known weaknesses and leaked passwords on every address they find. They didn't choose you. Then criminals after money. Then insiders, sometimes angry, more often in a hurry. Skilled attackers who want you in particular are real, but rare for a small service.

Here's our story. Somebody used the same password on a shopping site and at work. The shopping site leaked. A program tried that pair against the helpdesk, and it worked. The attacker read tickets for a week, found an export link, and downloaded a payroll file.

The kill chain tells it in order. It splits an attack into seven steps, and its lesson is simple: an attack is a chain, and you can break it at any link. Our story skips some links, because nothing was installed. Don't force it.

MITRE ATT&CK names the methods. It's a public catalogue of what attackers have really been seen doing. A tactic is the goal of a step. A technique is a way to reach it. Trying leaked pairs is called credential stuffing. Signing in with a real account is called valid accounts. Those names let two teams talk about the same thing. But it isn't a checklist, and nobody defends against all of it.

The Diamond Model connects the parts. Four corners: the adversary, their capability, their infrastructure, and the victim. You move from the corner you know to the one you don't. We know one address. Which other accounts did that address try?

In the lab, you'll send three wrong passwords for bob and read the log. Then ask a defender's questions. Did any attempt succeed? From which address? You can't tell. And the log keeps the password, so the log itself is worth stealing. We'll repair that later in the course.

Now tell one story about your own service. Four to six steps, from first contact to harm. Under each step, write one control that would stop it, and one signal that would show it. Then look at the earliest blank. That's a good place to spend your next hour.

</details>
