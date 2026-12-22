# Key points · 0.1 Security for people who build software

## What this lesson covers
at: the three questions behind every control
What security work means for people who build and run software, the three questions behind every control, the route from threat model to incident drill, and a first look at the lab.

## Security is part of the job
at: Think of a small shop.
**Security** means a system does what its owners intend, and nothing else, even when somebody tries to make it misbehave. As a builder you know what it should do, and you can change it.

## Three questions
at: You look at the design before an attacker does.
1. What can go wrong here?
2. How do we stop it, or make it hurt less?
3. How will we know, and what then?

Don't start with a tool. The first question tells you whether it matters.

## Two services, planted bugs
at: You practise on **helpdesk-lab**
You practise on **helpdesk-lab**, a small app on your own computer with bugs planted on purpose. Then you apply the idea to a real service, reading first. Attacks go only as far as the fix and its test need.

## What good looks like
at: **What good looks like.**
Not "no bugs". Common mistakes are hard to make, the damage from one is limited, somebody notices, and the team knows what to do next.

## Why it matters
at: **The people who build decide most of it.**
Builders choose the defaults long before a security team sees the service. Early changes are cheap, and most problems are ordinary: missing access checks and wrong settings.

## On your service
at: What could go wrong that would really hurt?
For one service at work: what could really hurt, what stops it today, and how would you find out? "Not sure" is a useful answer. Then compare two routes to the same data: same access rule?
