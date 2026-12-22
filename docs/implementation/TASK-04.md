# TASK-04 · Modules 9 to 12

**Mode:** Claude plans and reviews; Sonnet subagents write, one per module.

## Why
The delivery half of the running example: secrets, dependencies, build gates and the platform.

## Scope
- Module 9, secrets: 5 lessons on `secrets-lab` and helpdesk-lab. Kit: rotation policy.
- Module 10, dependencies and the supply chain: 6 lessons on `deps-lab`. Kit: dependency and SBOM policy.
- Module 11, CI security gates: 6 lessons. Kit: a ready GitHub Actions workflow. Version tags stay as they are:
  looking up commit SHAs for actions needs a widening of lock row 46, which is the owner's decision. The lessons
  teach SHA pinning and say where the reader fills in the SHA.
- Module 12, the platform map: 5 lessons that link to the Docker, AWS, Kubernetes and Linux courses. Kit: platform
  controls map.

## Done when
All test files and the build pass, the all-fixes-together test passes, the guard passes, every script was read
against its page, REPORT-04 written.
