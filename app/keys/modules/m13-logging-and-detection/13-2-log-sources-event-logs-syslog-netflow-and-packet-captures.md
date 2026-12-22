# Key points · 13.2 Log sources

## What this lesson covers
at: and the question each answers
Each log source, the question it answers, and one shape for two formats.

## Pick the source by question
at: Know the question before you pick the source
OS, access, application, flow, capture, cloud and identity logs each see something the others miss.

## Operating system events
at: Windows records a successful sign-in as event 4624
Each operating system records sign-ins and changes in its own log.

## Syslog, flows, captures, cloud
at: are like an itemised phone bill
Syslog carries messages; send it over TLS. Flows show who talked to whom. Captures hold content, so capture briefly and with permission.

## Normalise
at: These sources name the same thing differently.
Turn each line into the same fields. Convert local times to UTC before joining.

## Why it matters
at: One source leaves gaps.
Some sources must be switched on beforehand, and volume decides cost.

## On your service
at: Draw a table: each source
List your sources, retention and clocks. Ask before capturing packets or enabling detailed logs.
