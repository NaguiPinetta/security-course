# Module 3 · Cryptography for builders

The cryptography a builder actually chooses: how to tell the operations apart, store passwords, encrypt, sign,
manage certificates and make unguessable values. You use existing libraries; you don't invent any.

| | Page | Time |
|---|---|---|
| 3.1 | [Encoding, hashing, encryption and obfuscation](3-1-encoding-hashing-encryption-and-obfuscation.md) | 20 min |
| 3.2 | [Storing passwords: salts, bcrypt and Argon2](3-2-storing-passwords-salts-bcrypt-and-argon2.md) | 25 min |
| 3.3 | [Symmetric and asymmetric encryption](3-3-symmetric-and-asymmetric-encryption.md) | 25 min |
| 3.4 | [Key exchange and signatures](3-4-key-exchange-and-signatures.md) | 30 min |
| 3.5 | [PKI and the certificate lifecycle](3-5-pki-and-the-certificate-lifecycle.md) | 30 min |
| 3.6 | [Randomness and choosing a crypto library](3-6-randomness-and-choosing-a-crypto-library.md) | 25 min |

**By the end of this module** you can say which operation a task needs, judge how passwords and keys are
handled, verify a signed webhook, plan certificate renewals and spot a guessable token.

**Adds to the security kit:** the [crypto choices card](../../kit/crypto-choices.md).

## Milestone: use it at work

- **At work you can now:** review a change that hashes, encrypts, signs or makes tokens, and name what is wrong.
- **Tool:** [Crypto choices card](../../kit/crypto-choices.md), kept with your service's Security record in
  `docs/security/record.md`.
- **Security record:** section 3 lists the cryptography in use, where keys live and when certificates expire.
- **Done when:**
  - [ ] Password storage names its function and parameters, or the provider that handles it.
  - [ ] Every key has a stated place and an owner, and no key is written in the record.
  - [ ] Every certificate has an expiry date, a renewal method and an owner.
  - [ ] Every token or code that grants access comes from a secure generator.

**Team session (optional, about an hour):** fill in the card together and agree who takes each open line.
