# Key points · 9.4 Rotation and revocation

## What this lesson covers
at: the difference between rotating and revoking
Rotating and revoking, the overlap window and its order, emergencies, owners and periods, testing, and a policy file.

## Two different things
at: When a shop changes its door lock
**Rotation** introduces a new value, **revocation** makes a value stop working. An **overlap window** lets the **acceptor** take old and new while **senders** move.

## The order
at: Make the new value. Keep the old one.
New value, acceptors take both, senders move, check the old one is unused, revoke and test it. After a leak, revocation comes first.

## Owners and the file
at: Each secret needs one named owner
Each secret has an owner and a period your team chooses. A rotation is tested when the old value is refused. The policy file lists `used_by`, never values.

## Why it matters
at: An old key that still works is still a key
A leak ends only when the value is refused. Practise while calm, keep the order, and accept that rotation has a cost.

## On your service
at: Pick one secret. Write its acceptors
For one secret, list acceptors, senders and users, check whether two values are accepted, and write the five steps. Run it only with team agreement.
