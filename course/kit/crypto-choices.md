# Crypto choices card

**Question it answers:** which cryptography does this service use, is each choice a sound default, and who looks
after the keys?

Built in Module 3. Keep it with your service's Security record (`docs/security/record.md`); it fills section 3.
Never write a key, password or token here: write where it is kept.

## Defaults to compare against (as of December 2026)

| Job | Reasonable default | Avoid |
|---|---|---|
| Carry bytes as text | Base64 (protects nothing) | Calling it encryption |
| Store passwords | Argon2id (19 MiB, 2 iterations, parallelism 1, or more); else scrypt; PBKDF2-HMAC-SHA256 with 600,000+ iterations for FIPS; bcrypt only in existing systems (72-byte limit) | Plain text, reversible encryption, one fast hash |
| Encrypt data | AES-GCM or ChaCha20-Poly1305 through a high-level library; envelope encryption with a key service | Unauthenticated modes, reused nonces, keys beside the data |
| Data in transit | TLS 1.3 with verification on | `verify=False`, `curl -k` |
| Show a webhook is genuine | HMAC-SHA256 over timestamp and raw body, constant-time compare | No signature, `==`, no time limit |
| Sign releases or tokens others verify | Ed25519, ECDSA or RSA-PSS | Sharing the signing key |
| Certificates | Automated renewal (ACME), expiry alerts | Renewal by memory |
| Tokens and codes | `secrets` or the platform's secure generator, 32 bytes, expiry, single use | `random`, `Math.random` |
| Library | Platform feature, then a high-level library | Your own cryptography |

## This service

| Use | What we do now | Algorithm and parameters | Where the key lives | Owner | Status |
|---|---|---|---|---|---|
| Password storage | | | | | |
| Data encrypted by us | | | | | |
| Encryption done by the platform | | | | | |
| Tokens and sessions | | | | | |
| Webhooks and signatures | | | | | |
| Reset and invitation codes | | | | | |
| Libraries and versions | | | | | |

## Certificates

| Name | Issuer | Expires | How it renews | Alert before expiry | Owner | Status |
|---|---|---|---|---|---|---|
| | | | | | | |

Status is **decided**, **guess (?)** or **open**.

## Done when

- [ ] Password storage names its function and parameters, or the provider that handles it.
- [ ] Every key has a stated place and an owner, and no key is written in the record.
- [ ] Every certificate has an expiry date, a renewal method and an owner.
- [ ] Every token or code that grants access comes from a secure generator.
