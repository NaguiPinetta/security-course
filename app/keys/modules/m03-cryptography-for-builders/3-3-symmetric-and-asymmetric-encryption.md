# Key points · 3.3 Symmetric and asymmetric encryption

## What this lesson covers
at: symmetric encryption and why it must be authenticated
Authenticated symmetric encryption, nonces, key pairs, envelope encryption and where keys live.

## One key, and authenticated
at: A house key locks and unlocks the same door
**Symmetric** encryption uses one key both ways. Use **AEAD** (AES-GCM, ChaCha20-Poly1305): it hides the data and detects any change.

## Nonces
at: Both AEADs take a **nonce**
A nonce is not secret but must never repeat under one key. Reuse reveals how messages differ and can allow forgery; it comes from restarts, copies and constants.

## Key pairs and envelopes
at: **Asymmetric encryption** is the letterbox
Public key encrypts, private key decrypts (RSA, elliptic curves). **Envelope encryption**: encrypt data with a random data key, then wrap that key.

## Where the key lives
at: To read the data, unwrap the data key
A key beside the data protects little. A KMS adds permissions and logs. Encryption at rest stops stolen disks, not an attacker inside your running app.

## Authenticated encryption
at: Modern symmetric encryption should be **AEAD**
**AEAD** (AES-GCM, ChaCha20-Poly1305) keeps data secret and makes any change fail decryption. Old modes without it let data be altered unnoticed.

## Why it matters
at: Encryption without authentication surprises people
Secret is not unchanged, nonce reuse breaks strong ciphers, key care is most of the work, and each encryption stops only certain attackers.

## On your service
at: List what your service encrypts itself
Check the mode and nonce source, and record where each key lives, who uses it and how it rotates. Never write the key.
