# Key points · 11.6 Gates, exceptions and keeping the noise down

## What this lesson covers
at: deciding what blocks and what only warns
Block or warn, dated exceptions, ignore files and measuring noise.

## Gate or warning
at: At an airport, a few things stop you
Block real secrets, new serious findings with a fix, and scanner failures; warn on the rest with an owner. A gate must stop the merge.

## Exceptions expire
at: Sometimes you must pass with a known finding
Which, where, why, owner and **until when**. Trivy and OSV-Scanner can expire entries; gitleaks and Semgrep cannot.

## Noise
at: Count before you tune.
Mark results fixed, accepted or false; **precision** is the real share. Narrow noisy rules. Plant a finding to test quiet gates.

## Why it matters
at: People route around noisy gates.
Noisy gates get switched off, undated ignores last for ever, names get action.

## On your service
at: List the checks that can stop a merge today
Review ignore entries for owner and date, judge the noisiest check, propose the table to the team.
