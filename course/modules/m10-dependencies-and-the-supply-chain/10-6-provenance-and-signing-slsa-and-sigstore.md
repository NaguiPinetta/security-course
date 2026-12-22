# Lesson 10.6 · Provenance and signing: SLSA and Sigstore

**Covers:** the difference between a checksum, a signature and an attestation; provenance and the SLSA build levels; Sigstore's keyless signing; the Trivy compromise of March 2026 as a worked example; how the course's `tools.mjs` checks its downloads; verifying a checksum with `shasum`. **Does not cover:** how signatures work mathematically ([Lesson 3.4](../m03-cryptography-for-builders/3-4-key-exchange-and-signatures.md)), pinning actions and hardening workflows ([Lesson 11.2](../m11-ci-security-gates/11-2-hardening-github-actions-workflows.md)), or attestations made by `docker buildx` (the Docker course, [Lesson 7.6](https://naguipinetta.github.io/docker-course/learn/modules/m07-image-size-and-security/7-6-sboms-and-provenance)).

## 1 · The idea

A parcel arrives. You can check three different things: that it weighs what the order said, that the seal carries the sender's mark, and that the delivery note says which warehouse packed it, from which stock. Each answers a different question.

- **A checksum** (a SHA-256 hash) answers: **are these the bytes I expected?** It is only as good as where the expected value came from. A hash downloaded from the same page as the file can be replaced together with it.
- **A signature** answers: **who signed these bytes?** It needs you to know which signer to expect. It does not say the signer was careful, or not hijacked.
- **An attestation** is a signed statement about a file. **Provenance** is the most useful kind: which source, which commit, which build system and which workflow produced it.

**SLSA** (Supply-chain Levels for Software Artifacts) is a specification for how much to trust a build. Its current approved version is 1.2, with a build track and a source track. The build levels, briefly: **L1**, provenance exists, though it is easy to forge; **L2**, a hosted build platform generates and signs it; **L3**, the platform is hardened so that forging it during a build is much harder. L0 means none of this. A level describes how a thing was built, not whether the code is good.

**Sigstore** removes the hardest part of signing, keeping a private key safe for years. In **keyless signing**, the signing tool (`cosign`) makes a fresh key pair and asks a certificate authority called **Fulcio** for a short-lived certificate, proving who it is with an identity token (OpenID Connect), for example the identity of a CI workflow. It signs, discards the private key, and records the signature and certificate in **Rekor**, a public log that only grows. A verifier checks the signature, the chain to Sigstore's root, the log entry and, most important, **that the identity is the one expected**. "Signed by someone" is worthless; "signed by the release workflow of this repository" means something.

Registries are adopting this. npm can publish provenance, and `npm audit signatures` checks it. PyPI accepts attestations from trusted publishers. GitHub can create artifact attestations, checked with `gh attestation verify`.

**Worked example: Trivy, March 2026.** Trivy is a popular scanner, and this course uses it. According to the advisory (GHSA-69fq-xp46-6x23), an attacker with compromised credentials published a malicious release, v0.69.4, on 19 March, and force-pushed 76 of the 77 version tags of `trivy-action` and all 7 tags of `setup-trivy` to commits that stole secrets from CI runs. On 22 March, malicious Docker Hub images v0.69.5 and v0.69.6 followed. Credentials had been rotated after an earlier incident, but not all at once.

What helped? A **tag** is a movable label, so workflows that used a tag ran the attacker's commit. Images pulled **by digest** were not affected, and neither was a `setup-trivy` pinned to a safe full commit SHA. A digest or SHA names the content itself and cannot be moved. The advisory also warns that a valid signature alone does not prove an artifact is clean, and says to check when it was signed. Anyone who may have run an affected version should rotate every secret that run could read.

**How this course downloads Trivy.** `practice/tools.mjs` pins one version of each scanner and writes its expected SHA-256 **inside the script**, not fetched next to the download. It hashes what arrived, and on any mismatch installs nothing. That file is in your repository, so changing a pin shows up in a diff that someone reviews. This proves you got the bytes the maintainer pinned. It does not prove those bytes were good when pinned, which is why the maintainers also read advisories and wait before raising a pin.

**Verifying a signature** with cosign is optional here: it needs cosign, which the course does not install. The command is `cosign verify-blob` with `--bundle`, `--certificate-identity-regexp` and `--certificate-oidc-issuer`; the advisory shows the values for Trivy.

## 2 · Why it matters

- **Integrity failures are on the list.** Software or Data Integrity Failures is A08 in the OWASP Top 10:2025.
- **Your build trusts downloads.** Tools and actions run with access to deploy keys.
- **Labels move.** A version tag you trusted yesterday can point at other code today.
- **Verification is the point.** A signature that nobody checks protects nobody.

## 3 · Try it

Fifteen minutes with the scanner you installed in Lesson 0.4. Offline. If your tools live elsewhere, `node ~/security-course/practice/tools.mjs path` prints the folder.

1. Hash the installed OSV-Scanner:

```bash
shasum -a 256 ~/security-practice/.tools/bin/osv-scanner
```

2. Look for that hash among the course's pins:

```bash
grep -n "$(shasum -a 256 ~/security-practice/.tools/bin/osv-scanner | cut -d' ' -f1)" ~/security-course/practice/tools.mjs
```

3. Copy the file, record its hash in a checksum file, and verify it:

```bash
mkdir -p ~/security-practice/checksum-demo
cd ~/security-practice/checksum-demo
cp ~/security-practice/.tools/bin/osv-scanner copy
shasum -a 256 copy > SHA256SUMS
shasum -a 256 -c SHA256SUMS
```

4. Change the copy by adding a line at its end, then verify again:

```bash
echo x >> copy
shasum -a 256 -c SHA256SUMS
```

5. In the app, do the exercise "check downloads against pinned checksums" below.

**What you should see:** (1) 64 hexadecimal characters and the path. On an Apple silicon Mac they begin `b22c02877a81`. (2) One line of `tools.mjs` naming your platform (for example `'darwin-arm64'`) with the same hash. No line would mean the file is not the pinned one: stop and find out why. (3) `copy: OK`. (4) `copy: FAILED` and `shasum: WARNING: 1 computed checksum did NOT match`. Two added bytes were enough. Note what step 3 proved: only that the copy had not changed since you wrote the list. Step 2 is stronger, because the expected value came from somewhere else. (5) All four tests pass.

## 4 · On your service

Read-only first.

1. List what your builds download and run: tools fetched with `curl`, CI actions, base images. For each, note whether it is pinned by tag, or by digest or commit SHA, and whether anything checks a hash or signature.
2. Ask whether your releases carry provenance, and whether anything verifies it before deploying.
3. Changing how builds fetch things, or refusing unsigned files at deploy, can stop releases. Agree with your team first.

Questions to bring to the team: If an action we use were hijacked tonight, which secrets could it read? Who would notice? Could we say which of our builds ran in a given 12-hour window?

## 5 · Check yourself

1. What does a matching checksum prove? **That the bytes are the ones the expected value was computed from, nothing about their safety.**
2. What does provenance record? **Which source and build system and process produced a file.**
3. In keyless signing, what replaces a long-lived private key? **A short-lived certificate tied to an identity, with the signature recorded in a public log.**
4. Why did pinning by digest or commit SHA help in the Trivy case? **The attacker moved tags, but a digest or SHA names fixed content.**
5. What must a verifier check besides the signature being valid? **That the signer's identity is the expected one.**

## 6 · Record note

In section 10 of your [Security record](../../kit/security-record.md), write which downloads in your builds are pinned and verified, which are not, and whether your releases carry provenance that anything checks. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- GitHub Advisory, Trivy compromise, GHSA-69fq-xp46-6x23 (CVE-2026-33634): https://github.com/advisories/GHSA-69fq-xp46-6x23 (checked 2026-12-22).
- SLSA 1.2 and its build levels: https://slsa.dev/spec/ (checked 2026-12-22).
- Sigstore overview: https://docs.sigstore.dev/about/overview/ (checked 2026-12-22).
- npm provenance: https://docs.npmjs.com/generating-provenance-statements; PyPI attestations: https://docs.pypi.org/attestations/; GitHub artifact attestations: https://docs.github.com/en/actions/concepts/security/artifact-attestations (checked 2026-12-22).
- OWASP Top 10:2025, A08 Software or Data Integrity Failures: https://owasp.org/Top10/2025/

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A parcel arrives, and you can check three things: that it weighs what the order said, that the seal carries the sender's mark, and that the note says which warehouse packed it.

A checksum asks, are these the bytes I expected? It is only as good as where the expected value came from. A signature asks, who signed these bytes? You need to know which signer to expect. An attestation is a signed statement about a file, and the most useful kind, provenance, says which source and which build produced it.

SLSA is a specification that grades builds. Version one point two is current. At level one, provenance exists but is easy to forge. At level two, a hosted build platform signs it. At level three, the platform is hardened. A level says how something was built, not whether the code is good.

Sigstore removes the need to guard a signing key for years. The tool makes a fresh key, gets a short-lived certificate tied to an identity such as a CI workflow, signs, throws the key away, and records it in a public log. The verifier must check that the identity is the expected one.

Now a real case. In March twenty twenty-six, an attacker with compromised credentials published a malicious Trivy release, moved seventy six of seventy seven version tags of one Trivy action, and all seven of another, to code that stole secrets from builds. Malicious Docker images followed. Images pulled by digest were not affected, because a digest names the content itself. A tag is only a label, and labels move. And a valid signature alone did not prove a file was clean.

If you may have run an affected version, rotate every secret that run could read.

Our course's install script pins each scanner's version and writes the expected hash inside the script. On a mismatch it installs nothing. That proves you got the bytes the maintainer pinned, not that they were good when pinned.

Why care? Your build trusts its downloads, and they run near your deploy keys. A signature nobody checks protects nobody.

In the hands-on part you hash the installed scanner, find that hash among the course's pins, then verify a copy, change it and watch the check fail. Signature checking with cosign is optional, because the course does not install it.

</details>
