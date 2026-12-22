# Lesson 0.3 · Your service and the Security record

**Covers:** choosing the one service you will secure during the course; writing a short profile of it; what the Security record is and how it grows; marking what you know as decided, guess or open; what never goes into the record. **Does not cover:** drawing the system and its boundaries ([Lesson 4.2](../m04-threat-modelling/4-2-drawing-the-system-data-flows-and-trust-boundaries.md)); ranking its risks ([Lesson 1.2](../m01-security-concepts/1-2-risk-likelihood-impact-and-what-to-do-about-it.md)); the kit tools themselves, which arrive one per module.

## 1 · The idea

When you visit a doctor for the first time, they open a file. They don't cure everything on day one. They write down who you are, what they checked, what they found and what still needs a test. On the next visit, nobody starts from zero.

Your service needs the same file. Most teams know a lot about the security of their service, but the knowledge sits in people's heads, old tickets and chat threads. When someone leaves, or when something breaks, the answers are hard to find.

The **Security record** is that file: one living document for one service. It holds what you protect, what you checked, what you fixed and what is still open. It has a section for each module of this course, and each lesson adds a line or two.

**Choose one service.** Pick something real that you can read the code and settings of. A good choice:

- has users, or handles data that somebody would miss;
- is small enough that you can explain it in two minutes;
- has an owner you can talk to;
- is still being changed, so that your findings can become fixes.

A web API, an internal tool or a scheduled job that moves customer data all work. Avoid the largest system in the company, and avoid one that is about to be switched off. If you have no service at work, use helpdesk-lab or a project of your own. Every exercise works with the lab.

**Write a profile first.** Before any security question, write what the service is. Six facts are enough:

| Fact | Example for the lab |
|---|---|
| Name and purpose | helpdesk-lab: staff report problems and follow their tickets |
| Owner | You |
| Users | Sample users alice and bob, and carol, an administrator |
| Data | Ticket texts, comments, password hashes, attachments |
| Where it runs | One process on your computer, one SQLite database file |
| What it depends on | Flask and its libraries, an internal metadata service |

You will be surprised how often the "Data" row starts a discussion. People remember the main table and forget the logs, the exports and the backups.

**Be honest about what you know.** Every line in the record carries one of three marks:

- **decided**: someone checked it or agreed it, and you can say who.
- **guess (?)**: you believe it, but nobody has checked.
- **open**: you don't know yet, or nobody has decided. An open line has a name next to it: the person who will find out.

A guess that is written down as a guess is useful, because someone can check it. A guess written down as a fact is dangerous. During an incident, people act on what the document says.

**What stays out.** The record will be read by many people, so it never holds passwords, keys, customer data or step-by-step instructions for a hole that is still open. Write where those things are kept, and who can open them.

**Where it lives.** Keep the record in the service's own repository, as `docs/security/record.md`. It is then versioned with the code, reviewed like code, and found by the next person who joins.

## 2 · Why it matters

- **You can't protect what you haven't named.** The profile often turns up a data store or a dependency nobody had in mind.
- **Incidents reward preparation.** The first questions are always the same: what does it hold, where does it run, who owns it?
- **Reviews become quick.** Customers and auditors ask the same questions every year. A maintained record answers most of them.

## 3 · Try it

Twenty minutes. You start two records: one for the lab and one for your service.

1. Copy the record for the lab:

```bash
mkdir -p ~/security-practice/notes
cp ~/security-course/course/kit/security-record.md ~/security-practice/notes/record.md
```

2. Fill in the Service table for helpdesk-lab, using the six facts above. Check two of them instead of copying them. First, the tables the app creates:

```bash
grep -oE "CREATE TABLE IF NOT EXISTS [a-z_]+" ~/security-course/practice/helpdesk-lab/app.py
```

3. Then the libraries it depends on:

```bash
cat ~/security-course/practice/helpdesk-lab/requirements.txt
```

4. Add the attachments folder and the log file to the Data row. The app writes both, and neither is a table.

5. Paste your record into the check card in this lesson. It looks for the Service section and the first numbered sections.

**What you should see:** (2) Four tables: `users`, `reset_codes`, `tickets` and `comments`. The `reset_codes` table is easy to forget, and it holds something an attacker would love: codes that let someone set a new password. (3) Seven packages. You asked for one, Flask, and it brought six more. Module 10 comes back to that. (5) The card confirms the sections. It can't tell whether your answers are true, so the marks decided, guess and open are your own check.

## 4 · On your service

1. Choose the service with the four points from the lesson. If two fit, take the smaller one.
2. Create `docs/security/record.md` in its repository from the template. Do it on a branch and open a pull request, so the team sees it.
3. Fill in the Service table from memory first. Then check each row against something real: the deployment settings, the database schema, the dependency file.
4. Mark each row decided, guess (?) or open. Put a name next to each open item, with that person's agreement.

If your team doesn't want the document in the repository, keep it wherever the team already keeps its runbooks. One place that people open beats a perfect place that they don't.

Questions to bring to the team: Is this the right service to start with? What data does it hold that isn't in the main database? Who owns it when the usual person is on holiday?

## 5 · Check yourself

1. What is the Security record? **One living document for one service: what you protect, what you checked, what you fixed and what is still open.**
2. What is the difference between a guess and an open line? **A guess is something you believe but nobody checked; an open line is something nobody knows or has decided, with a name next to it.**
3. Why is a guess written as a fact dangerous? **During an incident people act on what the document says.**
4. Name two places where data hides outside the main tables. **Any two of logs, exports, backups, attachments and temporary tables such as reset codes.**
5. What must never go into the record? **Passwords, keys, customer data and exact instructions for a hole that is still open.**

## 6 · Record note

Complete the Service table at the top of your [Security record](../../kit/security-record.md) for the service you chose. In section 0, write one line on why you chose it. Mark each row decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- The template: `course/kit/security-record.md` in the course repository.
- NIST Cybersecurity Framework 2.0, the Identify function, on knowing your assets: https://www.nist.gov/cyberframework

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

When you visit a doctor for the first time, they open a file. They don't cure everything on day one. They write down who you are, what they checked, what they found, and what still needs a test. On the next visit, nobody starts from zero.

Your service needs the same file. Most teams know a lot about the security of their service, but that knowledge sits in people's heads, old tickets and chat threads. When someone leaves, or something breaks, the answers are hard to find.

We call the file the Security record. It's one living document for one service: what you protect, what you checked, what you fixed, and what's still open. It has a section for each module of this course, and each lesson adds a line or two.

First, choose the service. Pick something real, whose code and settings you can read. It should have users, or data somebody would miss. It should be small enough to explain in two minutes. It should have an owner you can talk to. And it should still be changing, so your findings can become fixes. No service at work? Use our lab, helpdesk-lab.

Then write a profile. Six facts: its name and purpose, its owner, its users, its data, where it runs, and what it depends on. The data row often starts a discussion. People remember the main table and forget the logs, the exports and the backups.

In the lab, you'll check instead of guessing. The app creates four tables. Users, tickets and comments are easy to name. The fourth is reset codes, and an attacker would love that one, because those codes let someone set a new password.

Now the most useful habit in this course. Every line in the record carries one of three marks. Decided means someone checked it or agreed it. Guess means you believe it, but nobody has checked. Open means nobody knows yet, and there's a name next to it. A guess marked as a guess is useful. A guess written as a fact is dangerous, because in an incident people act on what the document says.

Some things never go in: passwords, keys, customer data, or exact instructions for a hole that's still open. Write where they're kept instead.

And keep the record in the service's own repository, next to the code. Then it's versioned, it's reviewed, and the next person who joins can find it.

So choose one service, fill in six facts, and be honest about which ones are guesses.

</details>
