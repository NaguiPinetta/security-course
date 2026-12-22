# Key points · 0.4 Setting up the lab and the scanners

## What this lesson covers
at: installing the course's four scanners
Installing four scanners with checked downloads, making and starting your own lab, its safety rails, and your first scan and check.

## Four scanners
at: A chemistry student doesn't start with the experiment.
**Semgrep** reads code, **gitleaks** finds secrets, **OSV-Scanner** finds known-vulnerable dependencies, **Trivy** finds unsafe settings. A scanner is a smoke alarm: fast, but it can beep at toast and miss a fire.

## Trust the download
at: **Trusting the download.**
A **checksum** is a fingerprint of every byte. The expected values are in the course's own code, so a swapped file is caught. Versions are pinned, and scans run offline after the install.

## The lab's safety rails
at: **The lab, and its safety rails.**
It listens only on `127.0.0.1`, answers only requests addressed to this computer, and keeps its bugs inside its own folder. Never deploy it, share its port or put real data in it.

## The checker
at: `check.mjs` answers "did I really fix it?"
`check.mjs` starts its own copy of your lab, repeats the lesson's probe, runs the scanners, and prints a tick or a cross with a hint.

## Why it matters
at: **A lab makes you bold.**
You can break things only where it hurts nobody. Security tools are targets too, so install them with care. Same versions give the same results.

## On your service
at: Find out which of these alarms your service already has.
Which scanners run on your service, and who reads the results? Is one tool you download pinned and checked?
