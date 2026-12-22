# REPORT-04 · Modules 9 to 12

**Status:** done, 2026-12-22. Nothing pushed.

## Delivered
- Modules 9 to 12: 22 lessons with scripts, key points, local checks 9.2, 9.5, 10.4, 10.5, 11.2, 11.3, 11.5, 12.2,
  12.3 and 12.4, browser cards, Python exercises, and the kit tools rotation policy, dependency and SBOM policy,
  secure CI pipeline and platform controls map.
- `setup.mjs` and `tools.mjs` now also run through a symlinked folder (before, they silently did nothing).
- ZAP 2.17.1 pinned by digest in `docs/toolchain.md` for Lesson 14.4.

## Decisions
- No commit SHA of any GitHub Action was looked up. The kit's workflow has placeholders that the reader fills in.
  Lock row 46 would need the owner's yes to change that.
- The old package versions of `deps-lab` were only scanned, never installed.

## Not verified
- The kit's workflow never ran on GitHub. Its checksums match `practice/tools.mjs`.
- The fixed Dockerfile was scanned, not built. The Kubernetes manifest was not applied to a cluster.
- cosign, `uv` and `pip-compile` commands were not run. Linux commands of 12.5 are marked as not run.
- Check 10.4 depends on the offline OSV database of 2026-12-17. After a refresh, new advisories can make its clean
  versions stop being clean.
