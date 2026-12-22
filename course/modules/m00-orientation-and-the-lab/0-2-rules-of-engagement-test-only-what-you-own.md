# Lesson 0.2 · Rules of engagement: test only what you own

**Covers:** why the same action can be testing or an attack; permission, and who can give it; the parts of a rules-of-engagement document (scope, time, methods, off-limits, stop conditions, contacts, data handling); the standing rules for this course; what to do when you find a problem in somebody else's system. **Does not cover:** planning a full test of your service ([Lesson 14.2](../m14-testing-your-own-systems/14-2-planning-a-test-scope-and-rules-of-engagement.md)); choosing a legal practice platform ([Lesson 14.6](../m14-testing-your-own-systems/14-6-practising-legally-ctfs-and-practice-platforms.md)); legal advice, which this course does not give.

## 1 · The idea

A locksmith opens your front door. If you called them, it is a service. If you didn't, it is a break-in. The tools and the movements are the same. The difference is **permission**.

Testing software works the same way. Sending a strange value to a login form can be a careful test or the start of an attack, and nobody can tell which from the request alone. What makes it a test is that the owner agreed, in advance, to that action, on that system, at that time.

**Rules of engagement** are that agreement in writing. They protect three groups: the people who use the system, the person testing, and the team that gets the alert at two in the morning.

**Who can give permission?** The owner of the system, and "owner" is narrower than it sounds:

- Your own laptop and your own lab: you.
- A service at work: the person accountable for it, not a friendly colleague. Your job title is not permission.
- Anything running on somebody else's platform, such as a cloud provider or a hosting company: your organisation **and** the provider's testing policy, which often allows some tests and forbids others.
- A supplier's product: the supplier. Being a customer does not give you the right to probe it.

**The parts.** One page is enough for a small team:

| Part | What it settles |
|---|---|
| Permission | Who approved it, on what date, in writing |
| Scope | Exact systems, addresses and accounts that may be tested |
| Time | Start, end, and hours when testing is allowed |
| Methods | What you will do, such as reading code or sending test requests |
| Off-limits | Systems, data and actions that are excluded, such as anything that floods a service |
| Stop conditions | What makes you stop at once: real personal data appears, something slows down, you reach a system outside the scope |
| Contacts | Who to call, and who knows that the test is running |
| Data handling | Where notes go, what you never copy, when you delete it |

The scope says what is **in**. Everything not listed is out. If you find a new address halfway through, it's out until somebody adds it.

**Stop conditions are the part people forget.** Decide them while you are calm. In the middle of a test it is tempting to look at one more record. The rule makes the choice for you: stop, write down what happened, call the contact.

**The standing rules for this course.** Everything you do in these lessons fits inside them:

1. The scope is helpdesk-lab and the other practice folders, on your own computer, at the address `127.0.0.1`. That address always means "this machine".
2. No lesson asks you to send a test to a system on a network, at work or on the internet.
3. If you want a harder target, use a platform made for it, and follow its rules.
4. At work you read first. You test only with written rules that the service's owner has agreed to.

The lab helps you keep rule 1. It refuses to start on any address other than your own machine, and the checker refuses to send requests anywhere else.

**When you stumble on something.** You are using a website and see another customer's order. You did nothing special. Stop there. Don't try the next number to see whether it works too. Look for the site's security contact, often in a small file called `security.txt`, and report what you saw, how to repeat it, and nothing more. Many organisations publish a **vulnerability disclosure policy** that says what they welcome. It is their permission, with their limits.

## 2 · Why it matters

- **Laws treat unauthorised access as an offence**, in most countries, and good intentions may not help. The details differ by country, so ask someone qualified before you test anything that isn't clearly yours.
- **Tests can do harm.** A scan can slow an old system down, fill a database with junk or lock real users out.
- **Written rules make testing possible.** Teams say yes more easily when the limits, the hours and the phone number are on one page.

## 3 · Try it

Twenty minutes. You write the rules for your own lab, and check them.

1. Make a folder for your notes and copy the template into it:

```bash
mkdir -p ~/security-practice/notes
cp ~/security-course/course/kit/files/docs/security/rules-of-engagement.md ~/security-practice/notes/rules-of-engagement.md
```

2. Open the copy in your editor. Fill in every section for the lab: the scope is `http://127.0.0.1:5050` and the folders under `~/security-practice/`. You are the owner, so you approve it. Put today's date.

3. Write at least three stop conditions. Use the ones in this lesson as a start and add one of your own.

4. Paste the finished text into the check card in this lesson.

5. Read your scope once more and ask: "Is my home router in it? Is a colleague's laptop in it?" If the answer isn't a clear no, make the wording tighter.

**What you should see:** (1) A new file in `~/security-practice/notes/`. (4) The card lists each section it found: Permission, Scope, Time, Methods, Off-limits, Stop conditions, Contacts and Data handling. It checks that the sections are there, not that the content is wise. That part is yours. (5) Because the scope names one address on your own machine, everything else is out by default. You don't need to list what is excluded one by one.

## 4 · On your service

Nothing is tested today. You find out what the rules already are.

1. Ask who can approve a security test of your service. Get a name, not a team.
2. Find out where it runs, and look up the provider's public testing policy. Write down the link.
3. Check whether your organisation publishes a security contact or a disclosure policy. Try the address `/.well-known/security.txt` on your own organisation's public website: opening one public page in a browser is normal use.
4. Save an empty copy of the template in the service's repository as `docs/security/rules-of-engagement.md`. You fill it in with the team in Module 14.

Questions to bring to the team: If a tester called us tonight, who would answer? Do we tell the on-call person before a test? Where would a stranger report a problem to us?

## 5 · Check yourself

1. What makes the same request a test rather than an attack? **The owner's permission, given in advance, for that action on that system at that time.**
2. Your scope lists one server and you discover a second one. May you test it? **No. Anything not listed is out until the owner adds it.**
3. Why write stop conditions before you start? **So the decision is already made when something unexpected appears and it is tempting to go on.**
4. You see another customer's data on a website by accident. What do you do? **Stop, don't explore further, and report what you saw to the site's security contact.**
5. Does your job at a company give you permission to test its systems? **No. The person accountable for the system has to agree, and a hosting provider's policy may apply too.**

## 6 · Record note

In section 0 of your [Security record](../../kit/security-record.md), write who can approve a security test of your service, and where the rules of engagement are kept. Mark the line **open** if you don't have a name yet.

<details>

<summary>Sources and further reading</summary>

- RFC 9116, A File Format to Aid in Security Vulnerability Disclosure (security.txt): https://www.rfc-editor.org/rfc/rfc9116
- NIST SP 800-115, Technical Guide to Information Security Testing and Assessment, on rules of engagement: https://csrc.nist.gov/pubs/sp/800/115/final

This lesson is general information, not legal advice. All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A locksmith opens your front door. If you called them, it's a service. If you didn't, it's a break-in. Same tools, same movements. The difference is permission.

Testing software works the same way. A strange value sent to a login form can be a careful test or the start of an attack, and nobody can tell from the request alone. What makes it a test is that the owner agreed, in advance, to that action, on that system, at that time.

Rules of engagement are that agreement in writing. They protect the people who use the system, the person testing, and the team that gets the alert at two in the morning.

So who can give permission? For your own laptop, you can. For a service at work, it's the person accountable for it, not a friendly colleague, and your job title doesn't count. If it runs on somebody else's platform, the provider's testing policy matters too. And being a customer doesn't give you the right to probe a supplier.

One page is enough. Write down who approved it. The scope: the exact systems you may test. The time. The methods. What's off-limits. The stop conditions. The contacts. And how you handle the data you see.

Remember that the scope says what is in. Everything else is out. If you discover a new server halfway through, it stays out until somebody adds it.

Stop conditions are the part people forget. Decide them while you're calm. Real personal data appears, something slows down, or you reach a system outside the scope: you stop, write down what happened, and call the contact.

This course has standing rules. The scope is helpdesk-lab and your practice folders, on your own computer. No lesson asks you to send a test to a system at work or on the internet. If you want a harder target, use a platform made for it. And at work, you read first, and test only with rules the owner agreed to. The lab helps you: it refuses to start on any address except your own machine.

What if you stumble on something? You're on a website and you see another customer's order. Stop there. Don't try the next number. Find the site's security contact, and report what you saw, and nothing more.

Laws treat unauthorised access as an offence in most countries, and the details differ. This isn't legal advice, so if something isn't clearly yours, ask someone qualified first.

In the exercise, you'll write the rules for your own lab, and the card will check that no section is missing.

</details>
