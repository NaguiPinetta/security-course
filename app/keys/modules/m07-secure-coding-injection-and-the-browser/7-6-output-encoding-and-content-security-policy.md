# Key points · 7.6 Output encoding and Content Security Policy

## What this lesson covers
at: why each place in a page needs its own encoding
Encoding per context, the limits of autoescaping, Content Security Policy, hashes, nonces, report-only, and your lab.

## Context decides
at: Picture one address written for three readers
HTML, URL and JavaScript readers have different special characters. **Output encoding** writes a value so the reader at that spot sees data.

## What autoescaping misses
at: Autoescaping replaces the characters that start tags and end quoted values
Quote attributes, check link schemes, use `urlencode` and `tojson`, and keep values out of inline scripts and event attributes.

## A second layer: CSP
at: is a response header in which the server tells the browser
Start with `default-src 'none'`; add `form-action`, `base-uri` and `frame-ancestors`, which do not inherit it.

## Hashes, nonces, report-only
at: The lab's page has one `<style>` block.
Allow your own blocks by hash or per-response nonce, avoid `unsafe-inline`, and try report-only first. Encoding still comes first.

## Why it matters
at: Wrong context, no protection.
Escaping for the wrong place protects nothing, someone will miss one, and reports show what slips.

## On your service
at: Run `curl -sI` against a test copy of your service
Read your current headers, find risky contexts and inline scripts, then propose a report-only policy with your team.
