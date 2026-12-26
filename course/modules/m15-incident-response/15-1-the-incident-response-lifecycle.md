# Lesson 15.1 · The incident response lifecycle

**Covers:** events, adverse events and incidents; the six steps this course uses, from preparation to lessons learned; how NIST SP 800-61 Rev. 3 maps incident response to the six functions of the Cybersecurity Framework 2.0; the roles in a small team. **Does not cover:** the runbook ([Lesson 15.2](15-2-preparation-and-runbooks.md)), severity levels ([Lesson 15.3](15-3-identification-and-classification.md)), the outage side of on-call work (the Production course, [Lesson 15.4](https://naguipinetta.github.io/production-course/learn/modules/m15-on-call-and-incidents/15-4-incident-response-roles-updates-timeline)) or what to monitor (the System Design course, [Lesson 9.3](https://naguipinetta.github.io/system-design-course/learn/modules/m09-monitoring/9-3-security-monitoring)).

## 1 · The idea

A smoke alarm beeps. Perhaps it is toast, perhaps it is the wiring. Someone has to look, decide, act, and later ask why the alarm was the first anyone knew. A household that has agreed who grabs what does better than one that argues in the hallway.

Three words keep people from arguing about words. An **event** is anything you can observe that involves a computer system: a sign-in, a deployment, a request. An **adverse event** is one with a bad consequence or the possibility of one, such as a burst of failed sign-ins. A **security incident** is an occurrence that harms, or is about to harm, the confidentiality, integrity or availability of information or a system without permission, or that breaks a law or a security policy, or is about to. Most events are nothing. Some adverse events turn out to be a person who forgot a password. Deciding which is which is work, and it has an owner.

This course walks through an incident in six steps:

1. **Preparation.** Before anything happens: contacts, access, a runbook, backups you have restored.
2. **Detection.** Noticing that something happened, and deciding whether it is an incident.
3. **Containment.** Stopping the harm from spreading, for example by ending a stolen session.
4. **Eradication.** Removing the cause: the leaked secret, the second account, the hole that was used.
5. **Recovery.** Bringing the service back to normal, and watching it for a while.
6. **Lessons learned.** Writing down what happened and changing something so it is less likely next time.

The steps overlap. You may find a second account during recovery and go back to containment. You write lessons as you find them, not only at the end.

**What NIST says now.** NIST, the US standards body, published **SP 800-61 Rev. 3** in April 2025. It replaces the 2012 edition. The older edition drew a circle of four phases: preparation; detection and analysis; containment, eradication and recovery; post-incident activity. Rev. 3 organises the same work around the six functions of the **Cybersecurity Framework (CSF) 2.0**:

| Older phase | CSF 2.0 functions |
|---|---|
| Preparation | Govern, Identify, Protect |
| Detection and analysis | Detect |
| Containment, eradication, recovery | Respond, Recover |
| Post-incident activity | Identify (its Improvement category) |

Rev. 3 also says that lessons feed Improvement all the time, from every phase. It tells you to use whichever lifecycle model suits your organisation. The six steps above are one such model.

**Roles in a small team.** A role is a hat, not a job title. One person may wear three, and says aloud which one is on.

| Role | Does |
|---|---|
| Incident lead | decides, sets the severity, keeps everyone pointed at one plan |
| Operations | investigates and runs the commands |
| Communications | tells users, support and managers, on a schedule |
| Scribe | writes the time and the fact, as it happens |
| Decision maker | approves costly steps, such as taking the service offline |

Around them sit people you call when needed: a legal contact, the hosting provider, and perhaps an outside specialist. Agree before the incident who may decide to switch something off. Nobody should have to invent that authority at night.

## 2 · Why it matters

- **A named order stops the worst mistake.** People who clean up first often destroy the only record of what happened.
- **Roles stop two people from changing the same thing.** One lead, one set of commands, one message to users.
- **Calling something an incident starts a clock.** It decides who is woken and what gets written down.
- **Preparation is the cheap step.** A missing password to the hosting console costs hours when you need it and minutes today.

## 3 · Try it

Fifteen minutes, on your own lab on `127.0.0.1`, under the [rules of engagement](../m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md). You make a few events and decide which of them are incidents.

1. In the first terminal, start the lab with a fresh database in its own folder. If `day1` already exists, pick another name:

```bash
mkdir -p ~/security-practice/ir/day1
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py --db ~/security-practice/ir/day1/helpdesk.db 2>&1 | tee -a ~/security-practice/ir/day1/server.log
```

2. In the second terminal, make five requests: a health probe, alice's sign-in, a wrong password, the sign-in of carol, an admin, and carol listing the users:

```bash
cd ~/security-practice/ir/day1
curl -s http://127.0.0.1:5050/health
curl -s -c jar.txt -d name=alice -d password=alice-practice-pw http://127.0.0.1:5050/login
curl -s -d name=bob -d password=not-bobs-password http://127.0.0.1:5050/login
curl -s -c admin.txt -d name=carol -d password=carol-practice-pw http://127.0.0.1:5050/login
curl -s -b admin.txt http://127.0.0.1:5050/api/admin/users
```

3. Read both logs. `helpdesk.log` is what the application wrote. `server.log` is what the web server saw:

```bash
cat helpdesk.log
grep "HTTP/1.1" server.log
```

4. In `~/security-practice/ir/day1/events.txt`, write one line per request: event, adverse event or incident, and why. Then answer: what one extra fact would turn the admin listing into an incident?

5. Stop the lab with Ctrl+C, then do the exercise below.

**What you should see:** (2) `{"ok":true}`, `{"ok":true,"user":"alice"}`, `{"error":"wrong name or password"}`, carol's sign-in, and a list of three users. (3) `server.log` shows five request lines with their status codes, one of them `401`. `helpdesk.log` has three `login attempt` lines. On the shipped lab each line also holds the password, which [Lesson 8.5](../m08-secure-coding-the-server-side/8-5-errors-logs-and-information-leaks.md) fixes. If you did Lesson 13.1, it also holds JSON security events. Neither log says which user read the list of users. (4) All five are events. The wrong password is at most a small adverse event. The listing becomes an incident if, for example, carol says it was not them.

## 4 · On your service

Read-only, and mostly questions.

1. Write down the last three things that made someone on your team say "that's odd". For each one, was it an event, an adverse event or an incident, and who decided?
2. Name a person for each role in the table. Name a second person for the lead.
3. Find where your service would tell you about an adverse event: an alert, a dashboard, a customer, or nowhere. [Module 13](../m13-logging-and-detection/README.md) covers this.

Questions to bring to the team: Who may declare an incident? Who may take the service offline without asking? What do we do if the lead is asleep?

## 5 · Check yourself

1. What is the difference between an event and an incident? **An event is anything observable; an incident harms or threatens information or a system without permission, or breaks a law or security policy.**
2. Which CSF 2.0 functions cover preparation in NIST SP 800-61 Rev. 3? **Govern, Identify and Protect.**
3. Where do lessons learned go in Rev. 3? **Into the Improvement category of the Identify function, all the time and not only at the end.**
4. Why name a scribe? **Memory of times and order is poor, and the timeline is what the review and any legal question rely on.**
5. May one person hold several roles? **Yes. They are hats. The person says which one is on.**

## 6 · Record note

In section 15 of your [Security record](../../kit/security-record.md), write who holds each role for your service, with a second name for the lead, and who may declare an incident. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- NIST SP 800-61 Rev. 3, Incident Response Recommendations and Considerations for Cybersecurity Risk Management, April 2025: https://csrc.nist.gov/pubs/sp/800/61/r3/final (checked 2026-12-22).
- NIST Cybersecurity Framework 2.0: https://www.nist.gov/cyberframework

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A smoke alarm beeps. It may be toast, or it may be the wiring. Someone has to look, decide, act, and later ask why the alarm was the first anyone knew.

Three words help. An event is anything you can observe in a computer system, such as a sign in. An adverse event has a bad consequence, or could have one, such as a burst of failed sign ins. A security incident harms, or is about to harm, information or a system without permission, or breaks a law or a security policy. Most events are nothing, and deciding which is which is work that needs an owner.

This course uses six steps. Preparation, before anything happens. Detection, where you notice and decide. Containment stops the harm spreading. Eradication removes the cause. Recovery brings the service back. Lessons learned changes something for next time. The steps overlap. You may go back to containment from recovery, and you write lessons as you find them. Why keep an order at all? Because people who clean up first often destroy the only record of what happened.

NIST published a new edition of its incident response guide in April twenty twenty five, special publication eight hundred sixty one, revision three. The older edition drew a circle of four phases. The new one organises the same work around the six functions of the Cybersecurity Framework, version two. Preparation sits under Govern, Identify and Protect. Detection sits under Detect. Containment, eradication and recovery sit under Respond and Recover. Lessons feed the Improvement category of Identify, all the time.

In a small team, roles are hats. A lead decides. Operations investigates and runs commands. Communications tells people on a schedule. A scribe writes down times and facts. A decision maker approves costly steps, such as taking the service offline. Agree on that last one before you need it. Around the team sit people you call when needed: a legal contact, the hosting provider, and perhaps an outside specialist.

Two more reasons this matters. Calling something an incident starts a clock, because it decides who is woken and what gets written down. And preparation is the cheap step. A missing password to the hosting console costs hours when you need it and minutes today.

In the lab you make a health probe, a sign in, a wrong password and an admin listing the users. All are events. The listing becomes an incident if the admin says it was not them. Notice that neither log says who read the list. That gap is worth writing down.

On your service, name a person for each role, and a second person for the lead. Write down the last few odd things your team saw, and who decided what they were. Then find where your service would tell you about an adverse event: an alert, a dashboard, a customer, or nowhere. And agree who may declare an incident.

</details>
