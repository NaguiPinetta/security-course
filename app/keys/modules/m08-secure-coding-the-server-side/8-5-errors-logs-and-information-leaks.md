# Key points · 8.5 Errors, logs and information leaks

## What this lesson covers
at: what a detailed error tells a stranger
What errors reveal, the reference-number fix, what must not be logged, log injection and failing closed.

## Two audiences
at: A locked shop has a note on the door
Error responses go to the sender, logs stay with the team. A **stack trace** sent to a client maps your inside.

## Split the message
at: The login route writes this
The lab logs passwords: fix that. For errors, send a fixed sentence and a **reference**, and log the trace under it. Keep debug mode off.

## What to log
at: **The fix for logs: decide what goes in.**
Who, what, when, outcome. No passwords, tokens or cookies. Quote user text to stop **log injection**, and let a failing security check answer no.

## Why it matters
at: Error details shorten an attacker's work
Details help attackers aim, logs are a second copy of data, and a logged secret stays leaked until you change it.

## On your service
at: Real logs hold real data
In a test environment trigger an error, search log calls and permitted logs for secrets, and ask who reads logs and for how long.
