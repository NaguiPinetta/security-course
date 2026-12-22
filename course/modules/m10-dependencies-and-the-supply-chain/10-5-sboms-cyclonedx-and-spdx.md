# Lesson 10.5 · SBOMs: CycloneDX and SPDX

**Covers:** what a software bill of materials (SBOM) lists and what it is for; the two common formats, CycloneDX and SPDX; making one from lockfiles with the course's script; answering "do we use it?" from the file; the limits of an SBOM, and VEX in one line. **Does not cover:** SBOMs for container images and build provenance with Docker (the Docker course, [Lesson 7.6](https://naguipinetta.github.io/docker-course/learn/modules/m07-image-size-and-security/7-6-sboms-and-provenance)), or signing what you made ([Lesson 10.6](10-6-provenance-and-signing-slsa-and-sigstore.md)).

## 1 · The idea

A packet of biscuits lists its ingredients. When a supplier announces that one batch of flour was contaminated, the shop reads the labels instead of tasting every packet.

A **software bill of materials**, or SBOM, is that label for a piece of software: a machine-readable list of the components it contains, with their versions. Its job is to answer, quickly and for every release you still run, **"do we use X, and which version?"** That question arrives on the worst days, when a serious flaw or a hijacked package is in the news.

There are two common formats. **CycloneDX** is an OWASP project. **SPDX** comes from the Linux Foundation. Both can carry the same core facts, and tools convert between them, so pick the one your customers or your tools ask for. Here is one component in CycloneDX, from `deps-lab`:

```json
{
  "bom-ref": "pkg:npm/ms@2.1.3",
  "type": "library",
  "name": "ms",
  "version": "2.1.3",
  "purl": "pkg:npm/ms@2.1.3"
}
```

The **purl** (package URL) is the part to search: it names the ecosystem, the package and the version in one string, so `ms` from npm is not confused with a package of the same name elsewhere.

Make the SBOM **from what you actually ship**, at build time, and keep it with the release. An SBOM written by hand, or made once for an audit, describes something that no longer exists.

**Limits.** An SBOM is only as complete as its input.

- It lists what the tool could see. Our `requirements.txt` names only direct packages, so the SBOM has `requests` but not the libraries `requests` needs, such as urllib3. "Not in the file" does not always mean "not used". A real lockfile, or a scan of the built image, sees more.
- It misses code copied into your repository, and often what was installed by hand on a server.
- It says what is there, not whether it is flawed, abandoned or reachable.
- It is not proof of anything unless someone can trust who made it (Lesson 10.6).
- It describes your insides. Decide who gets a copy.

**VEX** (Vulnerability Exploitability eXchange), in one line: a machine-readable statement that says whether a known flaw in a component can actually be exploited in your product, for example "not affected, the function is never called". It is the SBOM's companion, and your exceptions from Lesson 10.4 are the raw material.

An SBOM also works in reverse. A scanner can read it later, without the source code, and check an old release against today's advisories.

## 2 · Why it matters

- **It turns a day of searching into a minute.** With one file per release, a search answers who is affected.
- **Old releases stay visible.** What you shipped months ago may still be running, even if the main branch has moved on.
- **Customers may ask for it.** Some buyers and rules now expect an SBOM with delivered software.
- **It can mislead if stale.** A wrong list is worse than none, because people stop looking.

## 3 · Try it

Fifteen minutes on `deps-lab`, after Lesson 10.4.

1. Make both formats from the lockfiles, offline:

```bash
cd ~/security-practice/deps-lab
node ~/security-course/practice/scan.mjs sbom > sbom.cdx.json
node ~/security-course/practice/scan.mjs sbom . --spdx > sbom.spdx.json
```

2. List every component by its purl:

```bash
grep '"purl"' sbom.cdx.json
```

3. Now answer three questions from the file only. Make `sbom-answers.txt` in `deps-lab` with these three lines, replacing each `<...>` with what the SBOM says. Write `not listed` if it is not there.

```text
pyyaml: <version>
lodash: <version>
urllib3: <version or not listed>
```

Search for the last one like this:

```bash
grep -c urllib3 sbom.cdx.json
```

4. See that the scanner can read the SBOMs too:

```bash
OSV_SCANNER_LOCAL_DB_CACHE_DIRECTORY=~/security-practice/.tools/osv-db ~/security-practice/.tools/bin/osv-scanner scan source --offline --no-ignore -r . 2>&1 | grep Scanned
```

5. Check your work:

```bash
node ~/security-course/practice/check.mjs 10.5
```

**What you should see:** (1) No output: the two files are written. (2) Six lines, from `"purl": "pkg:npm/lodash@4.18.1",` to the `requests` line, with the versions your lockfiles name now. (3) `grep -c urllib3 sbom.cdx.json` prints `0`, so that line is `urllib3: not listed`, although installing `requests` would bring urllib3 in. (4) Four `Scanned` lines: both lockfiles and both SBOMs, the SBOMs with 6 packages each. So a stale SBOM left in the folder is scanned as well: make it again after you change a version. (5) `3 of 3 checks pass.`

## 4 · On your service

Read-only for your code; the output is a file.

1. Run `node ~/security-course/practice/scan.mjs sbom <path to your repository> > sbom.cdx.json`.
2. Count the components and compare with what you know from Lesson 10.1. What is missing: copied code, system packages in the image, a language with no lockfile?
3. Decide where SBOMs are kept, per release, and who may see them. Adding a build step that publishes them is something to agree with your team first.

Questions to bring to the team: If a package was reported hijacked today, how long would it take to say which of our releases contain it? Does anyone outside expect an SBOM from us?

## 5 · Check yourself

1. What question is an SBOM mainly for? **Whether a given component is in a given release, and at which version.**
2. Name the two common formats. **CycloneDX and SPDX.**
3. What does a purl identify? **The ecosystem, package name and version in one string.**
4. A package is not in your SBOM. Can you conclude you don't use it? **Not without knowing what the SBOM was built from; its input may be incomplete.**
5. What does a VEX statement add? **Whether a known flaw in a listed component is actually exploitable in this product, and why.**

## 6 · Record note

In section 10 of your [Security record](../../kit/security-record.md), write how an SBOM is made for your service, where each release's copy is kept, what it is known to miss and who may receive it. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- CycloneDX: https://cyclonedx.org/ and its VEX page: https://cyclonedx.org/capabilities/vex/ (checked 2026-12-22).
- SPDX: https://spdx.dev/
- Outputs above come from Trivy 0.77.0, which writes CycloneDX 1.7 and SPDX 2.3.

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A packet of biscuits lists its ingredients. When one batch of flour turns out bad, the shop reads labels instead of tasting every packet.

A software bill of materials, or SBOM, is that label. It is a list, readable by machines, of the components in a piece of software, with their versions. Its main job is to answer one question quickly, for every release you still run: do we use this, and which version? That question arrives on the worst days, when a serious flaw or a hijacked package is in the news.

There are two common formats. CycloneDX is an OWASP project, and SPDX comes from the Linux Foundation. Both carry the same core facts, so pick what your customers or tools ask for. Each component has a purl, a package address that names the ecosystem, the package and the version in one string.

Make it from what you actually ship, at build time, and keep it with the release. A list written by hand, or made once for an audit, describes something that no longer exists.

Know the limits. It lists only what the tool could see. Our lab's requirements file names direct packages only, so the list has requests, but not urllib three, which requests needs. Not in the file does not always mean not used. It also misses code copied into your repository. It says what is there, not whether it is flawed or reachable. It is not proof unless you can trust who made it. And it describes your insides, so decide who gets a copy.

There is a companion called VEX. It says whether a known flaw can actually be exploited in your product, for example, not affected, because the function is never called. Your recorded exceptions are the raw material.

Why care? A day of searching becomes a minute. Old releases stay visible. Some buyers expect the file. But a stale one misleads, because people stop looking.

In the hands-on part you make both formats offline from the lab, list the components, and answer three questions from the file, including one where the honest answer is not listed. Then you see that the scanner can read an SBOM as well, so an old release can be checked against new advisories without its source.

</details>
