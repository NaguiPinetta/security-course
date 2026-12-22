# Exposure map

**Question it answers:** who can reach what in your service, over which protocol, and what protects the way?

Built in [Module 2](../modules/m02-networks-and-protocols-for-builders/README.md). It lands in section 2,
"Exposure", of the [Security record](security-record.md), kept in your service's repository as
`docs/security/record.md`. Copy the tables below into that section.

## Ways in

| Entry point | Address and port | Protocol and TLS | Who can reach it | How callers are authenticated | Still needed? | Status |
|---|---|---|---|---|---|---|
| for example: public web app | public, 443 | HTTPS, TLS 1.2 or newer, HSTS | anyone | session sign-in | yes | guess (?) |
| | | | | | | |
| | | | | | | |

## Names

| DNS name | Record type | Points to | Owner | Status |
|---|---|---|---|---|
| | | | | |

Who can edit DNS, and do they use MFA:

## Ways out

| From | Destination and port | Why it is needed | Limited by a rule? | Status |
|---|---|---|---|---|
| | | | | |

## Network attacks

| Attack | Control we have | Status |
|---|---|---|
| Spoofing | | |
| Man in the middle | | |
| Replay | | |
| Denial of service | | |

## How to fill it

1. **Ways in.** Start from what really listens (`lsof -nP -iTCP -sTCP:LISTEN` or `ss -ltnp` on a machine you may
   inspect), published container ports, load balancers and firewall rules. Add admin panels, databases,
   monitoring and webhooks, not only the public site.
2. **Who can reach it** is the widest true answer: this machine, one segment, the office, or anyone. If you have
   not checked the rule, mark it guess (?).
3. **Protocol.** Write "plain" where there is no TLS or SSH, and where certificate checking is switched off.
4. **Names.** Export the records from your DNS provider. A record nobody can explain is open.
5. **Ways out.** List what the service calls: APIs, mail, package registries, storage. Anything else that is
   allowed today goes in as open.
6. **Put a name next to each open item.** Don't record passwords, keys or real exploit details; say where they
   are kept.
7. **Keep it current.** Update it in the same pull request that adds a port, a name or an outside call.

## Done when

- [ ] Every listener and public name has an owner and a reason to exist.
- [ ] Every path that leaves a machine uses verified TLS or SSH, or is listed as open with a name.
- [ ] Nothing that only needs local or internal callers is reachable from the internet.
- [ ] Actions that would hurt if repeated have a named replay control.
