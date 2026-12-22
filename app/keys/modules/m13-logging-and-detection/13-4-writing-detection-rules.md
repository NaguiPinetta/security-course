# Key points · 13.4 Writing detection rules

## What this lesson covers
at: a detection rule as a question
A rule as question, threshold, window and exception, written in YAML and tested.

## Four parts
at: Write four parts before any query
Question, threshold, window, exception. A sliding window looks back from each event.

## Written down
at: Here is the rule as YAML
A rule in a file can be reviewed by a colleague.

## Grouping and log fields
at: **The rule depends on the log.**
Group by account for guessing, by source for spraying. A log format change is a rule change.

## Exceptions, tests, gaps
at: need a reason, an owner and a review date
Own every exception, keep bad and good samples, and know that slow guessing slips under.

## Why it matters
at: A rule without a test is a hope.
Thresholds trade recall against precision, and written rules can be questioned.

## On your service
at: Pick one question your team would hate
Check the events exist, try the rule on last week, and agree it before it alerts.
