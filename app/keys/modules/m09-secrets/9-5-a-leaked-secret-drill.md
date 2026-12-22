# Key points · 9.5 A leaked-secret drill

## What this lesson covers
at: the order of work when a secret has leaked
A timed drill on secrets-lab with a stand-in provider: revoke, replace, check use, clean up, record.

## Five steps
at: A fire drill is run when there is no fire
**Revoke**, **replace**, **check for use**, **clean up**, **record**. If revoking would stop the service, issue the new value and revoke straight after.

## Honest checking
at: Two points make step 3 honest
You can only report no sign of use in the logs you have. Foreign use makes it an incident. The stand-in provider and its log are sample data. Time the drill.

## Why it matters
at: The slow part is usually finding out who can revoke
Drills find who can revoke. Cleaning first wastes time while the key works. A written record answers later questions. Fakes do not test real permissions.

## On your service
at: Pick the secret whose leak would hurt most
On paper: who revokes, how you know, which log shows use and how far back, who decides it is an incident.
