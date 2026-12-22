# Key points · 7.1 Untrusted input and the OWASP Top 10

## What this lesson covers
at: what untrusted input is and where it arrives
Untrusted input, trust boundaries in code, source to sink, validation versus encoding, and the OWASP Top 10:2025 as a map of this course.

## Untrusted input
at: Picture a mail room.
Any value someone outside the code can choose or change: forms, query strings, headers, file names, other services, and stored rows users wrote.

## Source and sink
at: Two words help you follow a value across that line.
The **source** is where a value enters; the **sink** is where text can act as instructions. Bugs are paths from one to the other with nothing suitable between.

## Two different defences
at: People often mix them up.
**Validation** at arrival: do I accept this value? **Encoding** or parameters at the sink: keep it data. A valid name with a quote still needs the second.

## Validation is not encoding
at: Validation cannot replace the second defence.
A title like "O'Brien can't print" is valid and contains quotes. Accept what the field means, and encode for where it goes.

## The Top 10 as a map
at: is a list of the most important risk groups
The OWASP Top 10:2025 names ten risk groups, A01 to A10. Each has a module here. It checks for forgotten areas; it is not a test plan.

## Why it matters
at: Every request is a claim.
Each handler checks for itself, stored data is still input, and naming source and sink makes review possible.

## On your service
at: Pick one feature that takes input
Follow each value of one feature from source to sink and note validation and encoding. A blank is a finding.
