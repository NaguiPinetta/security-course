# Key points · 2.6 Network attacks

## What this lesson covers
at: how spoofing, man in the middle, replay and denial of service work
Four network attacks, the control for each, a repeated request in the lab, and replay protection.

## Spoofing
at: Four tricks against a post office
A sender can write its own source address. Never treat it as identity; authenticate with keys or tokens.

## Man in the middle
at: **Man in the middle** (MITM) is an attacker placed on the path
Someone on the path reads or changes traffic. Verified TLS, HSTS and SSH host keys stop that.

## Replay
at: **Replay** is capturing a valid message
A genuine message sent twice. Sign it with a timestamp and a nonce, or use an idempotency key.

## Denial of service
at: **Denial of service** (DoS) is using up
Limits and timeouts protect the application; floods must be absorbed upstream. The lab stores every repeated comment.

## Recognising them
at: **Recognising them.**
Certificate warnings, repeated request identifiers, and sudden rises in connections or errors.

## Why it matters
at: **A network field is a claim, not proof.**
Fields can be forged, valid is not new, and availability is part of security.

## On your service
at: List the actions that would hurt if done twice
List repeat-sensitive actions, check webhooks and limits, and never test attacks on shared systems.
