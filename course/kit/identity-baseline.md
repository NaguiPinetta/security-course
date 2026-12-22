# Identity and session baseline

**Question it answers:** how do people prove who they are, how long do they stay signed in, and who can reach what?
Built in [Module 5](../modules/m05-identity-and-access/README.md). It lands in section 5 of the [Security record](security-record.md) (`docs/security/record.md` in your service's repository).

Copy the tables into section 5. The "Baseline" column is a starting point: change it where your risk says so, and write why.

**Sign-in** ([Lessons 5.1](../modules/m05-identity-and-access/5-1-proving-who-you-are-passwords-mfa-and-passkeys.md) and [5.2](../modules/m05-identity-and-access/5-2-single-sign-on-and-directories-sso-ldap-kerberos-and-radius.md))

| Item | Baseline | Ours | Status |
|---|---|---|---|
| Password length | 15 alone, 8 with MFA, at least 64 allowed | | |
| Blocklist, no composition rules, no calendar expiry | yes | | |
| MFA for administrators | passkey or security key | | |
| MFA for everyone else | app or better | | |
| Recovery | codes or second authenticator, owner notified | | |
| Behind single sign-on | every system that can | | |

**Sessions and attacks** ([Lessons 5.3](../modules/m05-identity-and-access/5-3-sessions-and-tokens-keeping-someone-signed-in.md) and [5.4](../modules/m05-identity-and-access/5-4-credential-attacks-stuffing-spraying-pass-the-hash-and-replay.md))

| Item | Baseline | Ours | Status |
|---|---|---|---|
| Sign-out, password change, disable | end sessions on the server | | |
| Idle and absolute lifetime | 1 hour and 24 hours | | |
| Session cookie | `HttpOnly`, `Secure`, `SameSite` | | |
| Failed attempts | limited per account and per source | | |
| Sign-in log | time, account, source, result, method; no passwords | | |

**Access review** ([Lesson 5.5](../modules/m05-identity-and-access/5-5-privilege-escalation-and-access-reviews.md)), every three months for administrators, at least yearly for the rest (sample intervals: choose yours).

| Account | Person or owner | Role | Last used | Keep, reduce or remove | Done on |
|---|---|---|---|---|---|
| | | | | | |

Review date: ______ Reviewer: ______ Next review: ______

**Break-glass account:** where it is described, who holds it, who is told on use, last tested. Never write its secret here.

**Done when**
- [ ] Every administrator account has MFA, and the record names the kind.
- [ ] Sign-out, password change and account disable end sessions, tried with a test account.
- [ ] Sign-in logs hold account, source and result, and no passwords.
- [ ] One access review is dated, with each line marked keep, reduce or remove.
