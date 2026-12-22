# Key points · 1.4 Authentication, authorisation and least privilege

## What this lesson covers
at: the difference between proving who you are and being allowed to do something
Who you are, what you may do, the HTTP code for each failure, least privilege and default deny, for people and programs.

## Passport and key card
at: At a hotel you do two different things.
**Authentication**: who are you? **Authorisation**: what may you do? The typical bug checks the first and forgets the second.

## 401, 403, 404
at: | Code | Name in the standard |
401: I don't know who you are. 403: I know you, and no. 404: sometimes a polite no. Authorisation runs on **every request**, because the answer depends on the thing you ask for.

## Least privilege, default deny
at: **Least privilege** says: give each person and each program
Only the rights needed, only as long as needed: a small key ring makes a small burglary. **Default deny**: start with "no" and add each "yes" on purpose.

## Rights pile up
at: People change teams and keep their old access.
People change teams and keep access. This **privilege creep** stops only with a regular review.

## Why it matters
at: **Broken Access Control is number one**
It leads the OWASP Top 10:2025. Scanners rarely find it, because they don't know whose ticket it is. It also decides how big an incident gets.

## On your service
at: Pick three routes, and say for each
Find where a user is identified and where a permission is checked. Point to the line that protects three routes. Compare what programs need with what they have.

## Questions for the team
at: If this token leaked, what is the worst thing it could do?
What could a leaked token do? Is a new route open or closed by default? Who still has access and no longer needs it?
