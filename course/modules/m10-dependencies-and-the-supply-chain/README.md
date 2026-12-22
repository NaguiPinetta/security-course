# Module 10 · Dependencies and the supply chain

Most of the code you run was written by someone else. You learn how that code can hurt you, scan and clean a
practice lab of old packages without ever installing them, list what you ship and check what you download.

| | Page | Time |
|---|---|---|
| 10.1 | [Dependency risk](10-1-dependency-risk.md) | 25 min |
| 10.2 | [Typosquatting and dependency confusion](10-2-typosquatting-and-dependency-confusion.md) | 25 min |
| 10.3 | [Lockfiles, pinning and updates](10-3-lockfiles-pinning-and-updates.md) | 25 min |
| 10.4 | [Scanning dependencies with OSV-Scanner](10-4-scanning-dependencies-with-osv-scanner.md) | 40 min |
| 10.5 | [SBOMs: CycloneDX and SPDX](10-5-sboms-cyclonedx-and-spdx.md) | 25 min |
| 10.6 | [Provenance and signing: SLSA and Sigstore](10-6-provenance-and-signing-slsa-and-sigstore.md) | 30 min |

**By the end of this module** you can judge a package before adding it, keep installs locked and up to date,
read a scanner's findings and record exceptions, say what you ship from an SBOM and check what you download.

**Adds to the security kit:** the [dependency and SBOM policy](../../kit/dependency-sbom-policy.md).

## Milestone: use it at work

- **At work you can now:** review a new dependency, triage a scanner finding and answer "do we use X?" for a release.
- **Tool:** [Dependency and SBOM policy](../../kit/dependency-sbom-policy.md), saved in your service's repo as
  `docs/security/dependencies.md`.
- **Security record:** section 10 holds the dependency counts, registries, update rhythm, findings, exceptions,
  where SBOMs are kept and which downloads are verified.
- **Done when:**
  - [ ] Every build installs from a committed lockfile, or section 10 says which does not and who will change it.
  - [ ] Each private package name has one place that may answer for it, or there are none.
  - [ ] A scan of the repository shows no finding without an exception that has a reason and an end date.
  - [ ] Someone can say in under five minutes whether a named package is in the current release.

**Team session (optional, about an hour):** scan your service together, run the three reachability questions on
the two worst findings, and agree the waiting period and who merges updates.
