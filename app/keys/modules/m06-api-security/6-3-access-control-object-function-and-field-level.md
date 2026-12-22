# Key points · 6.3 Access control: object, function and field level

## What this lesson covers
at: the three places an API decides what a signed-in caller may do
Which object, which function, which fields: one planted fault of each, its fix and its test.

## Object level
at: At a hotel, your keycard opens your room
Signing in says who you are, not what you may do. The ticket route fetches any id, so alice reads bob's. Look the object up by id **and** owner; random ids are not enough.

## Field level
at: `own_ticket` searches by id **and** owner
**Mass assignment** copies every client field into the record, the owner included. List the writable fields and refuse the rest, so new fields start closed.

## Function level
at: Reading has the same level.
The admin route only checks sign-in. Hiding a button protects nothing: check the role on the server, from your own data, never from the request.

## One place for checks
at: A check written by hand in each route
Put checks where every route must pass, such as a lookup helper or a decorator, and make "no rule" mean refused. Row-level security is a second layer.

## Why it matters
at: **It tops the API list.**
Object-level faults are API1 in the 2023 list, field and function level are API3 and API5. Scanners do not know who owns what, and the requests look normal.

## On your service
at: Make a table with one row per route
Tabulate routes, objects, callers and fields. Find lookups by id alone and whole-body updates. Test as the wrong user, and agree before tightening a shared route.
