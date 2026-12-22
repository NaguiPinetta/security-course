# Key points · 13.1 What to log for security

## What this lesson covers
at: the fields of a security event (time in UTC
The fields of a security event, what never to log, log injection, clocks, retention, and events for the lab.

## Six fields
at: Six fields make it useful
Time in UTC, who, what, result, source and request id.

## The gap in the lab
at: writes a text line for every login attempt
The lab logs the attempt but not how it ended. Structured events answer questions with a search.

## Keep secrets and forgeries out
at: **What never goes in.**
No passwords, tokens, cookies, keys, reset codes or whole bodies. JSON keeps a hostile name inside its field.

## Clocks, retention, access
at: Events from two machines can only be put in order
Synchronise clocks, write UTC, set retention, limit who reads and deletes, and keep a copy elsewhere.

## Why it matters
at: You cannot detect what you never recorded.
No events, no detection and no reconstruction. Choose events rather than recording everything.

## On your service
at: Write down the events your service should record
List the events, test that a failure and a refusal appear, and ask about retention and access.
