# Secrets and key rotation policy

**Question it answers:** which secrets does this service have, who owns each one, where does it live, how often
does it change, and how is it switched off?

Built in Module 9. Lands in your service's repository as `docs/security/secrets.yaml`. Fills section 9 of the
[Security record](security-record.md). The file holds names and places, never values.

## The rules

| Rule | Your answer | Status |
|---|---|---|
| Secrets live in (which store) | | |
| Never in: repository, image, logs, tickets, chat, client bundle | | |
| Longest rotation period allowed, in days | | |
| A leaked secret is revoked within (time) | | |
| Who may revoke when the owner is away | | |
| What scans commits and history, and who handles findings | | |
| Who reviews scanner exceptions, and how often | | |

## The inventory

Copy [the ready file](files/docs/security/secrets.yaml) and replace the sample entries:

```yaml
# docs/security/secrets.yaml: names and places only, never values.
# The entries are examples. Replace them with your service's secrets.
secrets:
  - name: database password
    kind: password
    owner: alice
    store: cloud secret manager
    rotate_days: 90
    revoke: disable the old database user
    used_by: [api, migration job]
  - name: session signing key
    kind: signing key
    owner: bob
    store: cloud secret manager
    rotate_days: 180
    revoke: remove the old key ID from the accepted keys and redeploy
    used_by: [api]
  - name: mail API key
    kind: API key
    owner: carol
    store: cloud secret manager
    rotate_days: 90
    revoke: delete the old key in the mail provider console
    used_by: [api, nightly digest job]
```

## The order

Planned: new value, acceptors take both, senders move, check the old one is unused, revoke, test that it is
refused. After a leak: revoke, replace, check for use, clean up, record.

## Done when

- [ ] Every secret has a name, an owner, a store, a rotation period and a revocation step. No values.
- [ ] The repository and its history have been scanned, and each finding is revoked or explained.
- [ ] A commit that adds a secret is stopped before it happens, or in CI (Lesson 11.4).
- [ ] One rotation or leak drill has been run, with its times written down.
