# Module 2 · Networks and protocols for builders

The network questions that decide who can reach your service and what they can read or change on the way:
listening addresses, names, TLS, old protocols, segments and the classic network attacks. You look at your own
machine and your own lab; nothing here attacks a network.

| | Page | Time |
|---|---|---|
| 2.1 | [Ports, protocols and the layers that matter](2-1-ports-protocols-and-the-layers-that-matter.md) | 25 min |
| 2.2 | [DNS: how names are found and how they are attacked](2-2-dns-how-names-are-found-and-how-they-are-attacked.md) | 25 min |
| 2.3 | [TLS: what it guarantees and what it does not](2-3-tls-what-it-guarantees-and-what-it-does-not.md) | 35 min |
| 2.4 | [Secure and insecure protocols](2-4-secure-and-insecure-protocols.md) | 25 min |
| 2.5 | [Segmentation, firewalls and the DMZ](2-5-segmentation-firewalls-and-the-dmz.md) | 30 min |
| 2.6 | [Network attacks: spoofing, man in the middle, replay and DoS](2-6-network-attacks-spoofing-man-in-the-middle-replay-and-dos.md) | 30 min |

**By the end of this module** you can list what your service exposes, spot a dangling DNS record and a plain
protocol, say what a certificate does and does not prove, read a firewall rule list, and name the control for
each classic network attack.

**Adds to the security kit:** the [exposure map](../../kit/exposure-map.md).

## Milestone: use it at work

- **At work you can now:** say who can reach each part of your service, over which protocol, and what protects
  the path.
- **Tool:** [Exposure map](../../kit/exposure-map.md), saved in your service's repo as section 2 of
  `docs/security/record.md`.
- **Security record:** section 2 holds the entry points, names, outbound destinations and open items.
- **Done when:**
  - [ ] Every listener and public name has an owner and a reason to exist.
  - [ ] Every path that leaves a machine uses verified TLS or SSH, or is listed as open with a name.
  - [ ] Nothing that only needs local or internal callers is reachable from the internet.
  - [ ] Actions that would hurt if repeated have a named replay control.

**Team session (optional, about an hour):** fill the map together on a whiteboard, then check three of the
answers against the real configuration and correct what was wrong.
