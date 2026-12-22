# Lesson 1.3 · Defence in depth and zero trust

**Covers:** why one strong wall is not enough; layers that fail differently; what counts as a real layer and what only looks like one; zero trust as "check every request, wherever it comes from"; finding the layers in the lab. **Does not cover:** network layers such as firewalls and segments ([Lesson 2.5](../m02-networks-and-protocols-for-builders/2-5-segmentation-firewalls-and-the-dmz.md)); the controls of your cloud or cluster ([Module 12](../m12-the-platform-map/README.md)); detection as a layer ([Module 13](../m13-logging-and-detection/README.md)).

## 1 · The idea

A bank doesn't rely on its front door. Behind the door there is a guard, behind the guard a locked room, inside the room a safe, and in the safe a dye pack in one of the bundles. Each layer assumes that the one before it has failed.

This is **defence in depth**: several independent controls between an attacker and the thing you value, so that one mistake isn't the end.

The key word is *independent*. Two locks that open with the same key are one lock. Layers help when they **fail for different reasons**:

| Layer | Example in a ticket service | Fails when |
|---|---|---|
| The code is right | The query asks only for your own tickets | A developer forgets the check |
| The account is narrow | The app's database user can't drop tables | Someone gives it more rights "for now" |
| The data is hard to use | Passwords are stored as slow hashes | The passwords themselves are weak |
| Someone notices | An alert on 500 tickets read in a minute | Nobody reads the alert |
| You can recover | A backup that has been restored in a test | Nobody ever tried a restore |

If the first layer breaks, an attacker reads tickets. They still can't drop tables, they get hashes and not passwords, somebody hears about it, and you can restore. The difference between a bad day and a disaster is usually the second and third layers.

**What doesn't count.** Some things feel like layers and add little:

- **Hiding.** An admin page at a secret address is found by a scanner, a browser history or a shared screenshot. Hiding is fine as an extra. It isn't a control.
- **The same check twice in one place.** If both live in one function, one bug removes both.
- **A check in the browser.** JavaScript that hides a button helps honest users. An attacker doesn't use your buttons.

**Zero trust.** Older networks worked like a castle: hard on the outside, soft on the inside. Once you were on the office network, systems believed you. Then laptops moved to kitchens, services moved to clouds, and attackers learned to steal one laptop and walk around inside.

**Zero trust** drops the idea of a trusted inside. The place a request comes from proves nothing. Every request shows who is asking, and the service checks whether this person, from this device, may do this action now. NIST describes the approach in its publication SP 800-207.

It isn't a product, whatever the advert says. For a builder, it comes down to three habits:

1. **Authenticate every call**, also between your own services. "It's internal" isn't a check.
2. **Decide close to the data.** The service that owns the data checks the permission, even if a gateway checked before.
3. **Grant little, for a short time.** A token that lives fifteen minutes is worth less to a thief than one that lives a year.

**More layers aren't always better.** Each one costs money, slows people down and can break. If a control is so annoying that staff work around it, you have lost a layer and gained a habit of cheating. Choose a few that fail differently, and keep them working.

## 2 · Why it matters

- **Every control fails some day.** Code has bugs, people click links, keys leak. The second layer decides how bad that day gets.
- **"Internal" is where breaches grow.** Attackers often start with one small foothold and move from there. Services that trust their neighbours make it easy.
- **It lets you sleep.** You don't need each layer to be perfect. You need them not to fail together.

## 3 · Try it

Twenty minutes. You look for layers in the lab, and for a missing one. Start the lab first.

1. Is every request checked? Ask for the tickets without signing in:

```bash
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:5050/api/tickets
```

2. Suppose that somebody copies the whole database file. What do they get for a password? Read one row directly:

```bash
cd ~/security-practice/helpdesk-lab
.venv/bin/python -c "import sqlite3; print(sqlite3.connect('helpdesk.db').execute('SELECT name, pw_hash FROM users').fetchone())"
```

3. Who on this computer can read that file?

```bash
ls -l helpdesk.db
```

4. The lab runs a small internal service next to it. Find its address in the first terminal, in the line that starts with "internal metadata service", and call it without any sign-in. Put the port that you see in place of PORT:

```bash
curl -s http://127.0.0.1:PORT/
```

5. Do the code card. You write a function that finds controls which fail for the same reason.

**What you should see:** (1) `401`. The API asks who you are, wherever you call from. That is one layer. (2) `('alice', 'scrypt:32768:8:1$...')`. The thief gets a slow hash and not the password. That is a second layer, and it fails for a different reason. (3) Something like `-rw-r--r--`. The last `r--` means that every user account on this computer can read the file. A thin layer. (4) An answer that includes `"service": "internal-metadata"`. This service trusts anyone who can reach it. It is the castle idea in miniature, and Lesson 8.1 shows what happens when an attacker finds a way to speak from the inside.

## 4 · On your service

Choose the data that you ranked first in Lesson 1.1. Draw the path from the internet to that data, and list the layers on it.

1. Write each control on its own line: sign-in, access check, network rule, database rights, encryption, logs, backup.
2. Next to each one, write **how it fails**. Be concrete: "someone adds a route and forgets the check".
3. Look for two controls that fail for the same reason. Treat them as one.
4. Mark every arrow on the path where a system believes another one because of where it is.

This is thinking and reading. Don't switch a control off to see what happens.

Questions to bring to the team: If this one check failed tonight, what would stop the attacker next? Which of our services accept calls without asking who is calling? When did we last restore a backup?

## 5 · Check yourself

1. What makes two controls independent layers? **They fail for different reasons, so one mistake doesn't remove both.**
2. Why isn't a hidden admin address a control? **It gets found by scanners, histories or screenshots, and then nothing stands behind it.**
3. What does zero trust stop believing in? **A trusted inside: where a request comes from proves nothing about who sent it.**
4. Why check permissions in the service that owns the data, even behind a gateway? **Because the gateway can be bypassed or wrong, and the check next to the data still holds.**
5. When does an extra control make things worse? **When it is so annoying that people work around it, or when nobody keeps it working.**

## 6 · Record note

In section 1 of your [Security record](../../kit/security-record.md), write the layers in front of your most important data, one line each, with how each one fails. Mark the lines you haven't checked as guess (?).

<details>

<summary>Sources and further reading</summary>

- NIST SP 800-207, Zero Trust Architecture (August 2020): https://csrc.nist.gov/pubs/sp/800/207/final (checked 2026-12-22).

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A bank doesn't rely on its front door. Behind the door there's a guard. Behind the guard, a locked room. Inside the room, a safe. Each layer assumes that the one before it has failed.

That's defence in depth: several independent controls between an attacker and the thing you value, so one mistake isn't the end.

The key word is independent. Two locks that open with the same key are one lock. Layers help when they fail for different reasons. In a ticket service, the first layer is correct code: the query asks only for your own tickets. It fails when a developer forgets the check. The second layer is a narrow database account that can't drop tables. Then passwords stored as slow hashes. Then an alert that somebody reads. Then a backup that you have really restored in a test.

If the first layer breaks, an attacker reads tickets. But they still can't drop tables, they get hashes and not passwords, somebody hears about it, and you can recover.

Some things only look like layers. A secret address for the admin page gets found. The same check twice in one function is one bug away from gone. And a check in the browser helps honest users, but an attacker doesn't use your buttons.

Now zero trust. Older networks worked like a castle: hard outside, soft inside. Once you were on the office network, systems believed you. Then laptops moved to kitchens, and attackers learned to steal one laptop and walk around inside.

Zero trust drops the idea of a trusted inside. Where a request comes from proves nothing. Every request shows who is asking, and the service checks whether this person may do this action now. It isn't a product. For a builder, it's three habits. Authenticate every call, also between your own services. Decide close to the data, even if a gateway checked before. And grant little, for a short time.

More layers aren't always better. If a control is so annoying that people work around it, you've lost a layer. Choose a few that fail differently, and keep them working.

In the lab, you'll find some layers. The API asks who you are. The database holds slow hashes, not passwords. And you'll find a gap: a small internal service that answers anyone who can reach it. That's the castle idea in miniature, and in Module eight you'll see what happens when an attacker speaks from the inside.

Then take your own most important data, list the layers in front of it, and write down how each one fails.

</details>
