# Key points · 8.4 Broken access control in code

## What this lesson covers
at: how one forgotten route undoes the owner check
A forgotten owner check, a role taken from the request, one helper per decision, default deny and a test for unguarded routes.

## The side door
at: A building has a guard at the front door
Signing in is not permission. Every route and object needs its own decision. The lab's print view has a second query with no owner check.

## Never trust a claimed role
at: It checks that you are signed in, then shows **any** ticket
Alice reads bob's ticket through print, and `?role=admin` opens the report. Take the role from the database for the session's user.

## One helper, default deny
at: **One helper per decision.**
Put loading and role checks in helpers. Allow only what a rule clearly allows, so a forgotten guard shows up as an error.

## Test for silence
at: **A test that looks for silence.**
Fail the build when a route is neither public nor guarded, and still test with two users. 404 can hide that an object exists.

## Why it matters
at: It is first on the list
A01 in the OWASP Top 10:2025. It needs no skill to try, scanners miss it, and every new view is another path to the data.

## On your service
at: List your routes. Most frameworks have a command
Write the guard next to each route, check queries on sensitive tables filter by user or tenant, and look for roles or IDs trusted from the request.
