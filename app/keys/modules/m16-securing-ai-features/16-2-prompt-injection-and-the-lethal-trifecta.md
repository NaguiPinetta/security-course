# Key points · 16.2 Prompt injection and the lethal trifecta

## What this lesson covers
at: why text a model reads can steer it
Prompt injection, the three legs, breaking one, quiet ways out, and keeping it in review and tests.

## Injection and the three legs
at: A new assistant at a front desk reads every letter aloud
A model can follow instructions hidden in data. **Private data**, **untrusted content** and **a way out** together turn that into a leak.

## Break a leg
at: **The way out is often quiet.**
Images, links and fetching tools are ways out. Showing the reply as plain text is often the cheapest leg to break.

## Which leg
at: The summariser gets the ticket body and nothing else.
Leave out private data, or outside text, or the way out. Removing the way out is plain code you can test.

## Why it matters
at: The attacker needs no account.
Outsiders only need to send text, and a small change can add a leg without anyone noticing.

## On your service
at: For each model feature, fill in the three questions.
Answer the three questions per feature, name an owner, and test the broken leg with a saved reply.
