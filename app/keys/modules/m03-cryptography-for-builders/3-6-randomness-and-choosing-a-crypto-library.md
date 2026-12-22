# Key points · 3.6 Randomness and choosing a crypto library

## What this lesson covers
at: why ordinary random numbers are predictable
Secure randomness, the lab's guessable reset code, what else a reset needs, and choosing a library.

## Predictable numbers
at: A shuffled deck is only secret
`random` and `Math.random` are pseudo-random and predictable. For anything granting access use `secrets` or the platform's secure generator.

## The lab's reset code
at: Length matters as much as the source
`random.randint` gives at most a million codes, some short. `secrets.token_urlsafe(32)` gives 43 unguessable characters.

## A real reset
at: Expire it after a short time
Add expiry, single use, attempt limits, the same answer for unknown accounts, and store only a hash of the token.

## Choosing a library
at: Pick in this order
Never write your own. Prefer the platform, then a high-level library; low-level pieces need review. Check maintenance, advisories and updates.

## The order to pick
at: **Low-level primitives** only if
Platform features first, then high-level libraries such as libsodium, then reviewed primitives. Ask about maintenance, advisories and changing algorithm later.

## Why it matters
at: A guessable reset code is account takeover
It passes feature tests, differs by one import, and home-made cryptography is costly to replace.

## On your service
at: near the words token, code, key
Find weak generators, check reset flows for expiry and limits, list crypto libraries, and agree format changes first.
