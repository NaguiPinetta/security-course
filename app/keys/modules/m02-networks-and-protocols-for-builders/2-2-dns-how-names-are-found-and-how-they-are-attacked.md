# Key points · 2.2 DNS: how names are found and how they are attacked

## What this lesson covers
at: the DNS record types that matter for security
Records, subdomain takeover, cache poisoning, DNSSEC, CAA, and DNS rebinding with the `Host` check.

## The address book
at: DNS is the address book of the internet
Whoever controls the answers decides where users go. Know `A`, `AAAA`, `CNAME`, `MX`, `TXT`, `NS` and `CAA`.

## Subdomain takeover
at: **Dangling records and subdomain takeover.**
A record pointing at something nobody holds may be claimed by a stranger. Remove the record first, then the service.

## Poisoning and DNSSEC
at: **Cache poisoning.** Resolvers remember answers
**Cache poisoning** plants a false answer in a resolver. **DNSSEC** signs records so tampering shows; it encrypts nothing.

## CAA and rebinding
at: **CAA** tells certificate authorities who may issue
**CAA** limits who issues certificates. **Rebinding** points an attacker's name at your machine so your browser can read local replies.

## Check the Host header
at: The real function also has an opt-in name
Refuse names you don't serve. Loopback alone does not help, because the request comes from your own browser.

## Why it matters
at: **A forgotten record outlives the service.**
Takeover needs no break-in, DNS decides where mail goes, and local services are reachable from a browser.

## On your service
at: Export or list the records of your domain
List records with owners, check who edits DNS and MFA, test the `Host` check, and agree changes.
