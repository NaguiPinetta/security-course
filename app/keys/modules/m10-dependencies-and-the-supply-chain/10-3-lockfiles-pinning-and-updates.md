# Key points · 10.3 Lockfiles, pinning and updates

## What this lesson covers
at: version ranges and exact pins
Ranges, pins, lockfiles and hashes, how to update on purpose, waiting periods and Dependabot.

## Ranges, locks, hashes
at: A recipe that says "flour, any recent brand"
A range says what is accepted, a **pin** one version, a **lockfile** every package's exact version. A **hash** fixes the file's bytes.

## Install from the lock
at: refuses any package that has no matching hash
`pip install --require-hashes` needs every package hashed. `npm ci` follows the lockfile and fails on disagreement. Pinning is only half: update too.

## Update rhythm
at: as soon as triage says so
Security fixes at once, small updates grouped, majors one by one. Wait some days before new releases, except fixes. Dependabot's cooldown skips security updates.

## Why it matters
at: Unlocked builds are different builds
Unlocked builds differ, hashes catch swapped files, stale pins pile up, and taking every release at once carries its own risk.

## On your service
at: is it committed, and does the build use it
Check the lockfile is committed and used, find your oldest version, draft rhythm and waiting period, agree them with the team.
