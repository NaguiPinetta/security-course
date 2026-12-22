# Module 11 · CI security gates

Your build pipeline runs other people's code while holding your keys. You harden the workflow, add four scans, and
decide what blocks a merge and what only warns.

| | Page | Time |
|---|---|---|
| 11.1 | [Threats to the build pipeline](11-1-threats-to-the-build-pipeline.md) | 25 min |
| 11.2 | [Hardening GitHub Actions workflows](11-2-hardening-github-actions-workflows.md) | 30 min |
| 11.3 | [Static analysis (SAST) in CI](11-3-static-analysis-sast-in-ci.md) | 30 min |
| 11.4 | [Dependency, secret and image scanning in CI](11-4-dependency-secret-and-image-scanning-in-ci.md) | 30 min |
| 11.5 | [Scanning infrastructure as code](11-5-scanning-infrastructure-as-code.md) | 20 min |
| 11.6 | [Gates, exceptions and keeping the noise down](11-6-gates-exceptions-and-keeping-the-noise-down.md) | 30 min |

**By the end of this module** you can harden a workflow, run code, dependency, secret and configuration scans the
same way on your computer and in CI, and write gate rules with exceptions that expire.

**Adds to the security kit:** the [secure-by-default CI pipeline](../../kit/secure-ci-pipeline.md).

## Milestone: use it at work

- **At work you can now:** review a workflow change for risk, and add a security check that people keep on.
- **Tool:** [Secure-by-default CI pipeline](../../kit/secure-ci-pipeline.md), saved in your service's repo as
  `.github/workflows/security.yml`.
- **Security record:** section 11 holds the pipeline's risks, the scans, the gate rules and the open exceptions.
- **Done when:**
  - [ ] Every workflow states its token rights, and every action is pinned to a commit SHA.
  - [ ] Code, dependency, secret and configuration scans run on pull requests, or section 11 says why not.
  - [ ] A planted test finding makes the pipeline fail.
  - [ ] Every exception has an owner and an expiry date.

**Team session (optional, about an hour):** read one workflow together, list what each job holds and whose code it
runs, then agree the block and warn table.
