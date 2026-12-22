# Key points · 2.3 TLS: what it guarantees and what it does not

## What this lesson covers
at: the three things TLS gives a connection
What TLS gives, 1.3 against 1.2, certificates, HSTS, and a local HTTPS check.

## Three protections
at: A sealed envelope from a courier
**TLS** gives confidentiality, integrity and authentication of the server. **Mutual TLS** authenticates the client too.

## What a certificate says
at: The server's **certificate** is a signed statement
A CA vouches that the key belongs to the name. It proves control of name and key, not honesty or safe code.

## Prefer 1.3
at: **TLS 1.3 compared with 1.2.**
One round trip, forward secrecy with certificates, weak options gone. Early data can be replayed. Keep 1.2 as the floor.

## HSTS and switched-off checks
at: The browser accepts it only over HTTPS
**HSTS** makes browsers use HTTPS only; the first visit stays open without preload. Never switch certificate checking off.

## Why it matters
at: **Networks you don't control carry your traffic.**
Plain traffic can be read and changed, unchecked TLS protects little, and a padlock is narrow.

## On your service
at: Search your code and configuration for switched-off checks
Find disabled checks, expiry dates, lowest TLS version and HSTS. Agree changes with your team.
