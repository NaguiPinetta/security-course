# Key points · 10.6 Provenance and signing: SLSA and Sigstore

## What this lesson covers
at: the difference between a checksum, a signature and an attestation
Checksums, signatures, provenance, SLSA, Sigstore, the Trivy compromise and checking downloads.

## Three different checks
at: A parcel arrives. You can check three different things
**Checksum**: expected bytes? **Signature**: who signed? **Attestation**: a signed statement; **provenance** says which source and build made the file.

## SLSA levels
at: is a specification for how much to trust a build
Version 1.2. L1: provenance exists. L2: hosted platform signs it. L3: hardened platform. A level is about the build, not code quality.

## Keyless signing
at: removes the hardest part of signing
**Sigstore**: short-lived certificate from Fulcio tied to an identity, signature logged in Rekor. The verifier must check it is the expected identity.

## Trivy, March 2026
at: Trivy is a popular scanner
Stolen credentials: a malicious release and moved action tags stole CI secrets. Digests and safe commit SHAs held. A valid signature alone proves little.

## Pinned checksums
at: pins one version of each scanner
`tools.mjs` keeps each expected SHA-256 inside the script and installs nothing on mismatch. It proves the pinned bytes, not their safety.

## Why it matters
at: Software or Data Integrity Failures is A08
A08 in OWASP Top 10:2025. Builds trust downloads, labels move, and unchecked signatures protect nobody.

## On your service
at: List what your builds download and run
List downloads, actions and images, how each is pinned and verified, and whether releases carry provenance. Agree changes first.
