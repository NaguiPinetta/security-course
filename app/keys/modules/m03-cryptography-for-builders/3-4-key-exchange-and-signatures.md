# Key points · 3.4 Key exchange and signatures

## What this lesson covers
at: how two sides agree a key over an open network
Key exchange and forward secrecy, signatures and MACs, verifying webhooks, and post-quantum exchange.

## A secret in a crowded room
at: Two people shouting across a crowded room
**ECDH**: each side combines its private key with the other's public key. **Ephemeral** keys give forward secrecy. A signature says who you exchanged with.

## Signatures and MACs
at: is made with a private key and checked with the matching public key
A **signature** is verified with a public key; only the private key signs. **HMAC** shares one secret, so any holder can create it. Neither hides the message.

## Verifying webhooks
at: Another service calls your URL
HMAC the raw bytes before parsing, compare with `compare_digest`, refuse old signed timestamps, and remember delivery IDs.

## Post-quantum
at: A large enough quantum computer
ML-KEM (FIPS 203) is combined with classical exchange in TLS hybrid groups, so both would need breaking.

## Why it matters
at: An unverified webhook is a public write API
Small mistakes leave gaps, shared secrets spread the power to forge, and forward secrecy protects old traffic.

## On your service
at: List every incoming webhook and callback
Check raw-body signature, constant-time compare and time limit; list algorithms and secret holders; test only in your own environment.
