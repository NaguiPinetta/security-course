# Key points · 5.3 Sessions and tokens: keeping someone signed in

## What this lesson covers
at: what a session is
Sessions, two designs, sign-out that really ends them, lifetimes and cookie attributes.

## The cookie is the ticket
at: A cloakroom gives you a numbered ticket
Whoever holds the session cookie is you. Server-side sessions can be deleted; signed self-contained ones are hard to take back.

## The sign-out bug
at: `helpdesk-lab` uses Flask's default
The lab's cookie is signed but readable, and sign-out only clears the browser. A copy keeps working (CWE-613).

## The fix and new sessions
at: **The fix** keeps the signed cookie
Store `session_version` in the session, compare it on every request, add one at sign-out (all devices). Start a new session at sign-in.

## Lifetimes
at: An **idle lifetime** ends a session after a quiet period
Idle covers forgotten browsers, absolute covers stolen cookies. NIST suggests 24 hours and 1 hour idle with two factors; the server enforces them.

## Attributes and tokens
at: page scripts can't read it
HttpOnly, Secure, SameSite and `__Host-` limit a cookie. Keep signed tokens short-lived and refresh tokens revocable.

## Why it matters
at: Stealing the cookie skips both the password and MFA
A stolen session skips sign-in. Users trust sign-out, incidents need it, and lifetimes cap damage.

## On your service
at: Find which session design you use
Find where sessions end, check cookie attributes and lifetimes, and test sign-out with your own test session.
