# Key points · 12.4 Cloud accounts, storage and posture

## What this lesson covers
at: the account as the outer wall of your cloud
The account, a bucket with public access protection off and no versioning, and posture management before and after deployment.

## The account first
at: A rented warehouse has a front office
Whoever controls the account controls everything in it: multi-factor sign-in, personal identities, least privilege, an activity log.

## The bucket
at: is a safety catch with four switches
Switching Block Public Access off removes the guard. Versioning keeps older copies, costs storage and is not a backup.

## Posture management
at: A cloud account collects hundreds of settings
CSPM checks settings against rules: file scans are early but miss hand changes; live scans see them and need an owner.

## Why it matters
at: The account is the biggest blast radius
A stolen admin identity reaches everything, a public bucket needs no exploit, and settings drift.

## Your account
at: list your buckets and note for each
Stay read-only: scan files, list buckets and admins, and ask who reads posture findings.

## Before and after deployment
at: a scanner reads the files that describe the resources
File scans are cheap and early. Live scans see hand changes. A read-only scanner role still sees your whole layout.
