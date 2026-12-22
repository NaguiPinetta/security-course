# Module 9 · Secrets

Passwords, tokens and keys that let a program act. You work out which values are secret, find the ones that
leaked, move them out of the code, plan how to change them, and practise the day one of them gets out.

| | Page | Time |
|---|---|---|
| 9.1 | [What counts as a secret, and where secrets leak](9-1-what-counts-as-a-secret-and-where-secrets-leak.md) | 25 min |
| 9.2 | [Finding secrets with gitleaks](9-2-finding-secrets-with-gitleaks.md) | 35 min |
| 9.3 | [Storing secrets: stores, vaults and environment variables](9-3-storing-secrets-stores-vaults-and-environment-variables.md) | 30 min |
| 9.4 | [Rotation and revocation](9-4-rotation-and-revocation.md) | 30 min |
| 9.5 | [A leaked-secret drill](9-5-a-leaked-secret-drill.md) | 30 min |

**By the end of this module** you can tell a secret from a setting, scan files and history for leaks, keep
secrets out of the code, rotate one without an outage, and run the steps when one leaks.

**Adds to the security kit:** the [secrets and key rotation policy](../../kit/secrets-rotation-policy.md).

## Milestone: use it at work

- **At work you can now:** say where every secret of your service lives, who owns it and how to switch it off.
- **Tool:** [Secrets and key rotation policy](../../kit/secrets-rotation-policy.md), saved in your service's repo
  as `docs/security/secrets.yaml`.
- **Security record:** section 9 holds the inventory of secrets, the scan results and the drill date.
- **Done when:**
  - [ ] Every secret has a name, an owner, a store, a rotation period and a revocation step. No values.
  - [ ] The repository and its history have been scanned, and each finding is revoked or explained.
  - [ ] A commit that adds a secret is stopped before it happens, or in CI (Lesson 11.4).
  - [ ] One rotation or leak drill has been run, with its times written down.

**Team session (optional, about an hour):** pick one real secret, without showing its value. Walk the rotation
steps on paper together and write down every step where someone says "I think".
