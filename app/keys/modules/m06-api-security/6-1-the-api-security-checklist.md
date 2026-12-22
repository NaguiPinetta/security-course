# Key points · 6.1 The API security checklist

## What this lesson covers
at: turning "is this API secure?" into questions you can test
A test checklist for APIs: seven groups, what counts as evidence, and a first run against helpdesk-lab. Design belongs to the API Design course; fixes come in Lessons 6.2 to 6.6.

## Test the refusals
at: Before a small plane takes off
A list exists because knowing and having checked differ. An API that works tells you nothing about what it refuses, and security is mostly the refusals.

## Seven groups and evidence
at: **Authentication**: who is calling
Authentication, access, input, processing, output, CI/CD, monitoring. Each line is **pass**, **fail** or **not checked**, with evidence someone else can repeat. No evidence means not checked.

## Testing, not design
at: **403** means "I know who you are
403 is a refusal to a known caller; 404 also hides that the object exists. The API Design review asks what you designed; this list asks what a real request gets back. It is not a threat model or a specialist test.

## Why it matters
at: **The common API faults are missing checks.**
Broken object-level authorisation tops the OWASP API Security Top 10 (2023). A missing check is a missing line, which a test finds. Written results can be repeated.

## On your service
at: List the routes. Take them from the router
List the routes, copy the checklist into your repository, start with A1, B1 and B3 using two ordinary accounts and an admin, and write "not checked" where you only read code.
