# Key points · 8.7 Reviewing code for security

## What this lesson covers
at: a routine for reviewing a pull request for security
What to read first, following input, asking what is missing, writing findings, and practice on two handlers and your lab.

## Read the risky places first
at: A building inspector does not read every brick
New ways in, permission changes, places data becomes a query, path or URL, secrets and dependencies, then errors and logs.

## Source to sink
at: **Follow the input.**
Walk each input from **source** to **sink** and point at the control. Compare new routes with neighbours. Write where, what, fix, blocking or not.

## Limits and practice
at: **Know the limits.** A review is one layer
Ask for small changes; tools and tests cover other things. Then review a Node file download and a Go delete handler.

## Why it matters
at: Review happens before the bug ships
It is cheap, it catches what tools cannot know, a routine works when you are tired, and it teaches.

## On your service
at: Take one merged pull request from your service
Try the kit checklist on one merged change, cut what doesn't fit, and agree with the team before adding it to the template.
