# Key points · 8.1 Server-side request forgery (SSRF)

## What this lesson covers
at: what server-side request forgery is
What SSRF is, why the server's position makes it dangerous, redirects, the allow-list fix with no redirects, and what a real service needs on top.

## The server fetches for you
at: Picture an office assistant who fetches any document
An assistant who fetches any document can fetch from rooms you can't enter. **SSRF** is a user choosing an address so the server makes a request the user could not.

## What the server can reach
at: The server usually sits somewhere useful to an attacker
Loopback services, private services that trust insiders, and cloud **metadata** that can hand out credentials. The lab's preview reads its fake internal service.

## Redirects and the fix
at: **Redirects widen the hole.**
A check on the first address is lost when redirects are followed. Fix with an **allow list**: check scheme and host and port, refuse the rest, do not follow redirects.

## Compare whole values
at: Three decisions are in those lines
The scheme must be expected, and host plus port must equal a list entry. "Contains" and "starts with" tests are easy to fool.

## What a real service adds
at: **Resolve, then connect.**
Resolve the name, refuse internal addresses and connect to the checked one (stops **DNS rebinding**). Add egress rules, hardened metadata mode, a small role, and time and size limits.

## Why it matters
at: It crosses your network boundary for the attacker
The request comes from your own server, so the firewall lets it pass. It can yield cloud credentials. It sits under A01 in the OWASP Top 10:2025.

## On your service
at: List every feature where the server makes a request
List features that fetch user-chosen addresses, note list, redirects, address check and limits, and what each could reach. Change egress or metadata settings only with the team.
