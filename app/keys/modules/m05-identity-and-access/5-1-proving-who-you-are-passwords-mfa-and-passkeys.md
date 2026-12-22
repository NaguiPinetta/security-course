# Key points · 5.1 Proving who you are: passwords, MFA and passkeys

## What this lesson covers
at: the three kinds of proof a person can give
Kinds of proof, password rules from current NIST guidance, MFA ranked by phishing resistance, passkeys, recovery, and a tested password policy.

## Three kinds of proof
at: Think of getting a parcel from a locker
Something you know, have or are. MFA needs two different kinds. NIST SP 800-63B-4 is the password guidance this lesson follows.

## Password rules
at: A password used on its own needs at least 15 characters
At least 15 characters alone, 8 with MFA, 64 allowed. No composition rules, a blocklist, no calendar expiry, paste allowed, guessing limited.

## MFA ranked
at: **Phishing** is tricking a person into handing a secret to a fake site
Passkeys and security keys first (phishing-resistant), then authenticator apps, then approve-only push, then SMS or voice.

## Passkeys
at: When you register, your device makes a **key pair**
The private key stays with you; the site keeps the public one. You sign a fresh challenge plus the site's address, so a look-alike site gets nothing.

## Recovery
at: Every account needs a way back after a lost phone
Recovery is another way in. Use hashed recovery codes or a second authenticator, and tell the owner each time. The lab's reset only checks length 12.

## Why it matters
at: A leak somewhere else becomes a sign-in at your service
Reused passwords, uneven MFA and weak recovery: authentication failures are A07 in the OWASP Top 10:2025.

## On your service
at: Find the password rules in your code or identity provider's settings
Read the rules, list who has which MFA, walk the recovery path on a test account, and start passkeys with administrators.
