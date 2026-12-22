# Key points · 10.5 SBOMs: CycloneDX and SPDX

## What this lesson covers
at: what a software bill of materials (SBOM) lists
What an SBOM is for, its two formats, its limits and VEX.

## A label for software
at: A packet of biscuits lists its ingredients
An **SBOM** lists components and versions to answer "do we use X?". Formats: **CycloneDX** (OWASP) and **SPDX** (Linux Foundation).

## purl
at: names the ecosystem, the package and the version in one string
A **purl** is the string to search. Make the SBOM from what you ship, at build time, and keep it with the release.

## Limits and VEX
at: It lists what the tool could see
Missing transitive or copied code is possible; it says nothing about flaws or trust. **VEX** says whether a flaw is exploitable in your product.

## Why it matters
at: It turns a day of searching into a minute
Fast answers, old releases stay visible, customers may ask. A stale list misleads.

## On your service
at: Count the components and compare
Make one for your repository, note what is missing, decide where copies live and who sees them.
