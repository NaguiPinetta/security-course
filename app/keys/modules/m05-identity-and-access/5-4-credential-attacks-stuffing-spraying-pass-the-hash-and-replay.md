# Key points · 5.4 Credential attacks: stuffing, spraying, pass-the-hash and replay

## What this lesson covers
at: explained for the defender with the signal each leaves
Five credential attacks, their signals and controls, telling stuffing from spraying, and what a sign-in log needs.

## Brute force
at: Picture a building with many doors and a guard at each
Many guesses on one account. Limit attempts per account; a hard lockout can be abused.

## Spraying and stuffing
at: **Password spraying** is a few common passwords
Spraying: few passwords, many accounts. Stuffing: leaked pairs, often unknown names. Count across accounts and use MFA.

## Telling them apart, and pass-the-hash
at: Without the passwords, stuffing and spraying can look alike
Never log passwords. A success from an attacking source matters most. Pass-the-hash: a stolen NTLM hash signs in; reduce NTLM and separate admin accounts.

## Replay and logs
at: **Replay** is capturing something that proves identity
Stop replay with TLS, short lifetimes, nonces and bound tokens. Log time, account, source, result and method, never the password.

## ATT&CK summary
at: These map to entries in MITRE ATT&CK
T1110 covers guessing, spraying and stuffing; T1550 covers stolen hashes and session material. The table pairs signal and first control.

## Why it matters
at: These attacks use your sign-in exactly as designed
No code bug is needed, one success is a breach, and you can't count what you never recorded.

## On your service
at: Find where sign-ins are logged
Check log fields and limits, look for secrets in logs, and ask which accounts lack a second factor.
