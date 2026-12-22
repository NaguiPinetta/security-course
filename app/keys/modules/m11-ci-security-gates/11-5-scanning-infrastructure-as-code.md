# Key points · 11.5 Scanning infrastructure as code

## What this lesson covers
at: what infrastructure as code is and why to scan it
Scanning IaC files with Trivy, narrowing open SSH, a severity gate and its limits.

## Settings as text
at: drawing shows a door before anyone builds the wall
**IaC** files describe what a tool creates, so they can be checked first. The lab lets SSH (port 22) in from `0.0.0.0/0`, everyone.

## The finding, fix and gate
at: Each finding has an ID, a severity
`AWS-0107`: replace the range with your own address, or drop internet SSH. `--exit-code 1` with a severity filter gates.

## What it cannot see
at: It reads files, not your cloud account
Hand changes and unknown variables escape it. The bucket findings wait for Lesson 12.4.

## Why it matters
at: Open remote login gets tried.
Open logins invite guessing, one line is easy to miss, and early fixes are cheap.

## On your service
at: Find your infrastructure files
Scan a clean copy, question each HIGH finding, compare with the console, and agree before changing live rules.
