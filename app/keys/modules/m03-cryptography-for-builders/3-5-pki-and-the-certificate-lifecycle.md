# Key points · 3.5 PKI and the certificate lifecycle

## What this lesson covers
at: what a certificate and a certificate authority are
Certificates, chains, the lifecycle, ACME, revocation, shrinking lifetimes and a practice CA.

## Certificates and chains
at: A passport works because
A **certificate** ties a public key to a name for a period, signed by a **CA**. Clients walk leaf, intermediate, root; the server sends the intermediates.

## Lifecycle and revocation
at: You make a key pair and a certificate signing request
Request, prove control, install, renew (**ACME**), expire or revoke. Revocation checking is uneven, so replace a leaked key.

## Shrinking lifetimes
at: set the maximum for public TLS certificates by issue date
Public maximum: 200 days from March 2026, 100 from March 2027, 47 from March 2029. Automate and monitor.

## Private CAs
at: is the same machinery for your own systems
A private CA skips those limits, but you protect its key, distribute the root and handle expiry and revocation.

## The chain of trust
at: ship a list of trusted **root** certificates
Trusted **roots** sign intermediates, which sign leaf certificates. The client checks signatures, dates and name; send the intermediates.

## Why it matters
at: Expiry is an outage you can predict
Forgotten certificates cause outages, `verify=False` removes the protection, and private keys are secrets.

## On your service
at: List every certificate you depend on
Record owner, expiry and renewal; read one chain you own; find disabled verification; alert before expiry.
