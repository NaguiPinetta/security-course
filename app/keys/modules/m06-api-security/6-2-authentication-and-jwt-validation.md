# Key points · 6.2 Authentication and JWT validation

## What this lesson covers
at: what a server has to verify before it trusts a token
Signature with a server-chosen algorithm, expiry, issuer and audience; the lab's two verifier faults, the fix and its tests.

## A signed note
at: A theatre usher checks a ticket
A **JWT** is header, claims and signature. It is encoded, not encrypted: anyone can read it or write a new one. Only the signature check makes it trustworthy. The lab's `verify()` has two faults.

## The token must not choose
at: **Fault one: the token chooses the check.**
The sender writes `alg`, so "none" skips the check. Letting a token pick HS256 where RS256 was expected can turn a public key into the secret. The server decides the algorithm.

## Claims must be checked
at: a token copied from a log works for ever
Check `exp` (and refuse tokens without it), `iss` and `aud`. Then verify with fixed HS256, matching issuer and audience, and an unexpired time. In real services use a maintained library.

## Settings, and the limits
at: claims = jwt.decode(token, key
Write the rules as visible settings. A verified token is still a **bearer** token: keep it short-lived, on TLS, out of logs. Permission is a separate question (6.3).

## Why it matters
at: **One accepted forgery is every account.**
An accepted forgery can name any user, normal tests never show it, and the fix is a few lines that RFC 8725 asks for.

## On your service
at: Find every place that reads a token
Find every token reader, note algorithms and claim checks, add tests with bad tokens expecting 401, and agree with your team before tightening a shared verifier.
