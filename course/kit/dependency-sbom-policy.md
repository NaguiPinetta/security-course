# Dependency and SBOM policy

**Question it answers:** which outside code do we accept, how do we keep it current and what do we ship? Built in
[Module 10](../modules/m10-dependencies-and-the-supply-chain/README.md). It lands in your service's repository as
`docs/security/dependencies.md` and fills section 10 of the [Security record](security-record.md).

Copy the file below (also in [files/docs/security/dependencies.md](files/docs/security/dependencies.md)) and
replace every `<...>`. Agree with your team before any rule that changes the build or blocks a merge.

```markdown
# Dependencies and SBOM policy

Service: <name>. Owner: <name>. Last reviewed: <date>.
Mark each answer decided, guess (?) or open, and put a name next to each open item.

## Adding a dependency
A change that adds one says, in the pull request:
- why we need it and what we would write instead;
- the link from the project's own documentation to its registry page;
- last release date, who can release, how past advisories were handled;
- how many transitive packages it adds, whether it runs install scripts, its licence.

Reviewer: <role or name>.

## Names and registries
| Private name or scope | The one index or registry that answers | Where it is set |
|---|---|---|
| | | |

## Locking and installing
- Lockfiles committed: <files>.
- Build installs with: <npm ci / uv sync --locked / pip install --require-hashes -r ...>.
- Install scripts allowed for: <list or none>.

## Updates
- Security fixes: within <days> of triage.
- Minor and patch: grouped, every <1 or 2> weeks.
- Major: one at a time, change notes read.
- Waiting period for new releases: <days>. Security fixes skip it.
- Who merges update pull requests: <name>.

## Scanning and exceptions
- Scanner and when it runs: <for example OSV-Scanner on every pull request and weekly>.
- Fix-by times: critical <days>, high <days>, others <days>. A reachable finding moves up.
- Exceptions live in <file>, each with identifier, reason, approver and end date (at most <days> ahead).

## SBOM
- Format: <CycloneDX or SPDX>. Made at: <build step>. Kept: <place>, one per release, for <period>.
- Known gaps: <copied code, system packages, ...>.
- Who may receive it: <roles>.

## Downloads and provenance
- Actions and images pinned by: <commit SHA / digest>.
- Downloaded tools are checked against: <pinned SHA-256 / signature with expected identity>.
- Our releases carry provenance: <yes, checked at ... / not yet>.

## When a package is reported compromised
1. Search the SBOMs of running releases for the name and version.
2. Stop builds from taking it; pin to a known good version.
3. If it ran anywhere, rotate every secret that run could read.
4. Record what happened in the incident log.
```

## Done when

- [ ] Every build installs from a committed lockfile, or section 10 says which does not and who will change it.
- [ ] Each private package name has one place that may answer for it, or there are none.
- [ ] A scan of the repository shows no finding without an exception that has a reason and an end date.
- [ ] Someone can say in under five minutes whether a named package is in the current release.
