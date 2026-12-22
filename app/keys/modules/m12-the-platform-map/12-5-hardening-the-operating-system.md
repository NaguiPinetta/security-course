# Key points · 12.5 Hardening the operating system

## What this lesson covers
at: what hardening means; five habits
Five habits, CIS Benchmarks as a reference, a read-only look at your computer and a baseline comparison.

## Five habits
at: A new house comes with more doors than you use
Patch, run fewer services, sign in to SSH with keys, filter incoming traffic and give the least privilege.

## Baseline and drift
at: are detailed configuration recommendations
Use CIS Benchmarks as a reference. Keep your own baseline and compare; SSH uses the first value it reads for a keyword.

## Why it matters
at: Most machines carry things nobody chose
Defaults favour convenience, unpatched hosts undermine the layers above, and a baseline turns opinion into a check.

## Your hosts
at: Pick one server, or the base image
Read first, write a short baseline, compare, and agree changes with your team, keeping a way back in.

## The five in detail
at: Known holes are closed by updates
Patch and restart, stop services you don't need, use SSH keys, refuse incoming traffic by default and keep administrator rights few.

## Reading the sample
at: The first line fails it
`PermitRootLogin yes` fails. The first `PasswordAuthentication` value wins, and `Include` files mean you check the effective settings.
