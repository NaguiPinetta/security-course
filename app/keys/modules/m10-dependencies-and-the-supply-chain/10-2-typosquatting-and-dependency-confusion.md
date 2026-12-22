# Key points · 10.2 Typosquatting and dependency confusion

## What this lesson covers
at: how a name can lead you to the wrong package
Look-alike names, public packages standing in for private ones, and the registry settings that stop it.

## Typosquatting
at: Think of a phone call to your bank
A look-alike name (swapped or missing letter, plausible variant) waits for a slip by a person, a copied command or an AI assistant.

## Dependency confusion
at: concerns names that only exist inside your organisation
Your private name is published publicly with a higher version. pip with `--extra-index-url` prefers neither index. Rule: **one index per name**.

## The defences
at: give it a private server that serves your own names itself
One index only, scoped npm names tied to one registry, own your scope publicly, lock with hashes. Check what each tool actually sees.

## One edit away
at: For typosquatting, the defences are habits
Copy names from official docs, review new lines, flag names one edit from an approved list. Normalise PyPI names first. A flag asks a person.

## Why it matters
at: One install is enough
One install runs someone's code with your rights, build machines hold credentials, tests may still pass, and the fix is configuration.

## On your service
at: List your private package names
List private names, search for index and registry settings, give each name one source, and agree changes with your team.
