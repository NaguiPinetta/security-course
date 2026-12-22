# Module 5 · Identity and access

Who someone is, how they stay signed in and what they may reach: passwords and passkeys, single sign-on, sessions,
attacks on credentials and access reviews. You fix a sign-out bug in helpdesk-lab and prove it with a check.

| | Page | Time |
|---|---|---|
| 5.1 | [Proving who you are: passwords, MFA and passkeys](5-1-proving-who-you-are-passwords-mfa-and-passkeys.md) | 25 min |
| 5.2 | [Single sign-on and directories: SSO, LDAP, Kerberos and RADIUS](5-2-single-sign-on-and-directories-sso-ldap-kerberos-and-radius.md) | 25 min |
| 5.3 | [Sessions and tokens: keeping someone signed in](5-3-sessions-and-tokens-keeping-someone-signed-in.md) | 35 min |
| 5.4 | [Credential attacks: stuffing, spraying, pass-the-hash and replay](5-4-credential-attacks-stuffing-spraying-pass-the-hash-and-replay.md) | 30 min |
| 5.5 | [Privilege escalation and access reviews](5-5-privilege-escalation-and-access-reviews.md) | 30 min |

**By the end of this module** you can write password and MFA rules that follow current guidance, check a sign-in
statement, end sessions on the server, recognise attacks on credentials and run an access review.

**Adds to the security kit:** the [identity and session baseline](../../kit/identity-baseline.md).

## Milestone: use it at work

- **At work you can now:** say how people sign in to your service, how to end their access, and who has more than they need.
- **Tool:** [Identity and session baseline](../../kit/identity-baseline.md), filled into section 5 of your service's `docs/security/record.md`.
- **Security record:** section 5 holds the sign-in rules, the session design and lifetimes, the sign-in limits and the access review.
- **Done when:**
  - [ ] Every administrator account has MFA, and the record names the kind.
  - [ ] Sign-out, password change and account disable end sessions, tried with a test account.
  - [ ] Sign-in logs hold account, source and result, and no passwords.
  - [ ] One access review is dated, with each line marked keep, reduce or remove.

**Team session (optional, about an hour):** take a test account through a whole life: join, change role, leave. After
each step, list together what it can still reach.
