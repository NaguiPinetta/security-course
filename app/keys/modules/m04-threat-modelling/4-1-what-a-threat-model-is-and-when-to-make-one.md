# Key points · 4.1 What a threat model is and when to make one

## What this lesson covers
at: what a threat model is; the four questions
What a threat model is, its four questions, when to make or update one, keeping it small, and who takes part.

## Four questions
at: The Threat Modeling Manifesto, a short statement
What are we working on? What can go wrong? What will we do about it? Did we do well enough? Half a page in the repository can answer all four.

## When to make one
at: Question 2 is what turns it into a finding
Cheapest before the code exists. Later: a new way in, new data, a new outside service, changed sign-in or roles, or after an incident.

## Small and often
at: It is tempting to book two days
One change, thirty to sixty minutes, added to the file. It records what you considered; it does not prove safety.

## Why it matters
at: Design mistakes are dear to fix late
Late design fixes cost more (A06 Insecure Design). The model aims reviews and tests, records decisions and spreads knowledge.

## On your service
at: Pick one change your team is about to make
Answer the four questions for one change in ten lines, have a teammate name a gap, and keep it in `docs/security/`.

## One line, four answers
at: Here is a real line of
The lab logs passwords: a threat (anyone reading the log), a control (never log them) and a test (search the log after sign-in).

## What it is not
at: **What it is not.**
Not a penetration test or a scanner report, and no proof of safety. A first model is rough: flows, threats, owners and a date.
