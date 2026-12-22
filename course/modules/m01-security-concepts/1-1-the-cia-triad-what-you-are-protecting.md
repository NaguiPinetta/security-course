# Lesson 1.1 · The CIA triad: what you are protecting

**Covers:** confidentiality, integrity and availability, with an example of each in the lab; why the three pull against each other; two useful additions, authenticity and accountability; how to rank the three for each kind of data your service holds. **Does not cover:** how likely each problem is ([Lesson 1.2](1-2-risk-likelihood-impact-and-what-to-do-about-it.md)); the methods that protect data, such as encryption ([Module 3](../m03-cryptography-for-builders/README.md)); availability as an engineering subject, which the System Design course teaches in [its monitoring module](https://naguipinetta.github.io/system-design-course/learn/modules/m09-monitoring/9-1-health-and-availability-monitoring).

## 1 · The idea

Think of your medical file at a clinic. You want three things from it. Strangers can't read it. Nobody changes your blood type by accident or on purpose. And the doctor can open it when you are lying in front of them.

Those three wishes have names, and together they are called the **CIA triad**:

- **Confidentiality**: only the right people can read it.
- **Integrity**: it is correct, and only the right people and programs can change it.
- **Availability**: the right people can use it when they need it.

Almost every security problem is a loss of at least one of the three. When somebody says "we had a security issue", ask which one was lost. The answer tells you what to do next.

**The three in helpdesk-lab.** Alice and bob each have tickets:

| Property | What it means here | A loss would be |
|---|---|---|
| Confidentiality | Alice sees her tickets, not bob's | Alice reads bob's payroll ticket |
| Integrity | Only the owner changes a ticket, and its status is always "open" or "closed" | Somebody closes bob's ticket without his knowledge |
| Availability | Staff can report a problem during working hours | The app is down, or so slow that people give up |

Notice that integrity has two halves. One is about people: who may change this? The other is about values: is this a value that makes sense? A bug can break the second without any attacker. A status of "paused", which no other part of the app understands, is damage too.

**They pull against each other.** If you lock a system down until almost nobody can open it, confidentiality goes up and availability goes down. If you copy data to five places so that it's always there, availability goes up, and now there are five places to protect. Security work is choosing the balance for each kind of data, on purpose.

**So rank them per kind of data.** The same service can need different answers:

- A public price list: integrity first. Everybody may read it, but a wrong price costs money.
- Customer addresses: confidentiality first. An hour offline is annoying, a leak can't be undone.
- An emergency phone list: availability first.

That last example shows why "protect everything equally" is a poor plan. It spends the same effort on the canteen menu and on the payroll file.

**Two additions.** The triad is old and short, so people extend it. Two extensions earn their place in a service:

- **Authenticity**: this really came from who it claims to come from. A payment message can be private and unchanged and still be sent by an impostor.
- **Accountability**: you can say later who did what. That needs logs that people can't quietly edit.

You will meet them again as threats in Module 4: spoofing attacks authenticity, and repudiation attacks accountability.

## 2 · Why it matters

- **It turns a vague fear into a clear question.** "Is it secure?" has no answer. "Who can read the export, and how would we know if it changed?" does.
- **It stops one-sided work.** Teams that think only of leaks forget backups. Teams that think only of uptime forget who can read the backups.
- **It gives you words for incidents.** "We lost availability for an hour, and nothing was read or changed" is a calm and useful sentence, if you can prove it.

## 3 · Try it

Fifteen minutes. You check one example of each property with normal requests. Start the lab in one terminal, as in [Lesson 0.4](../m00-orientation-and-the-lab/0-4-setting-up-the-lab-and-the-scanners.md), and use a second one here.

1. Sign in as alice:

```bash
cd ~/security-practice/helpdesk-lab
curl -s -c jar.txt -d name=alice -d password=alice-practice-pw http://127.0.0.1:5050/login
```

2. Confidentiality. Open alice's ticket, then bob's ticket number 3, and look only at the status codes:

```bash
curl -s -b jar.txt -o /dev/null -w '%{http_code}\n' http://127.0.0.1:5050/tickets/1
curl -s -b jar.txt -o /dev/null -w '%{http_code}\n' http://127.0.0.1:5050/tickets/3
```

3. Integrity. Try to give a ticket a status that doesn't exist, and then a valid one:

```bash
curl -s -b jar.txt -d status=paused -o /dev/null -w '%{http_code}\n' http://127.0.0.1:5050/tickets/1/status
curl -s -b jar.txt -d status=closed -o /dev/null -w '%{http_code}\n' http://127.0.0.1:5050/tickets/1/status
```

4. Availability. Stop the lab with Ctrl+C, and ask for its health:

```bash
curl -s http://127.0.0.1:5050/health; echo "curl exit code: $?"
```

5. Do the code card: file six incidents under the property that was lost.

**What you should see:** (1) `{"ok":true,"user":"alice"}`. (2) `200`, then `404`. The app doesn't even tell alice that ticket 3 exists. That is a small choice in favour of confidentiality. (3) `400`, then `302`. The unknown status is refused, and the valid one is saved and sends you back to the ticket page. (4) No output, and `curl exit code: 7`, which means that nothing answered at that address. All data is safe and correct, and nobody can use it. If you skipped Module 0's first lesson, be warned: other routes of this lab don't keep the promise from step 2.

## 4 · On your service

Take ten minutes with your Security record open.

1. List three to five kinds of data your service holds. Use the Data row of your profile.
2. For each one, order the three letters. Write "C, I, A" with the most important first, and a few words on why.
3. For the top letter of each row, write what a loss would look like in one concrete sentence.
4. Look for a surprise. Is there a kind of data where your order differs from how the system treats it today? For example, a list that needs integrity most and that anyone in the company can edit.

Read only. You're describing, not changing.

Questions to bring to the team: Which data would hurt most if it leaked, and which if it were wrong? What is the longest time people could work without the service? Can we say who changed a record last month?

## 5 · Check yourself

1. What do the three letters stand for? **Confidentiality, integrity and availability.**
2. A script sets every ticket's status to an unknown word. Which property is lost? **Integrity: the values are no longer correct, even if nobody meant harm.**
3. Why might you rank availability first for an emergency phone list? **Because the harm comes from not having it at the moment you need it, not from someone reading it.**
4. Give an example of the three pulling against each other. **More copies raise availability and give you more places to keep confidential.**
5. What does accountability add to the triad? **The ability to say later who did what, which needs logs that people can't quietly change.**

## 6 · Record note

In section 1 of your [Security record](../../kit/security-record.md), write one line per kind of data: its name, the order of C, I and A, and the loss that would hurt most. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- NIST FIPS 199, Standards for Security Categorization of Federal Information and Information Systems, which defines the three objectives: https://csrc.nist.gov/pubs/fips/199/final

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

Think of your medical file at a clinic. You want three things from it. Strangers can't read it. Nobody changes your blood type, by accident or on purpose. And the doctor can open it when you're lying in front of them.

Those three wishes have names. Confidentiality: only the right people can read it. Integrity: it's correct, and only the right people and programs can change it. Availability: the right people can use it when they need it. Together they're called the CIA triad.

Almost every security problem is a loss of at least one of the three. So when somebody says "we had a security issue", ask which one was lost. The answer tells you what to do next.

Look at our lab. Confidentiality means alice sees her tickets, and not bob's. Integrity means only the owner changes a ticket, and its status is always open or closed. Availability means staff can report a problem when they need to.

Integrity has two halves. One is about people: who may change this? The other is about values: does this value make sense? A status that no part of the app understands is damage too, even without an attacker.

The three pull against each other. Lock a system until almost nobody can open it, and availability goes down. Copy data to five places so it's always there, and now you have five places to protect. Security work is choosing that balance on purpose.

And you choose it for each kind of data. A public price list needs integrity first: anyone may read it, but a wrong price costs money. Customer addresses need confidentiality first, because a leak can't be undone. An emergency phone list needs availability first. Protecting everything equally spends the same effort on the canteen menu and the payroll file.

People often add two more ideas. Authenticity: this really came from who it claims to come from. And accountability: you can say later who did what. You'll meet both again as threats, in Module four.

In the exercise, you check one example of each with normal requests. Alice opens her own ticket and gets it. She asks for bob's, and the app answers four oh four: it doesn't even say that the ticket exists. She sends a status that isn't real, and the app refuses it. Then you stop the lab. All the data is safe, all of it is correct, and nobody can use it. That's a loss of availability.

Then take your own service. List its kinds of data, and put the three letters in order for each one.

</details>
