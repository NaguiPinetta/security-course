# Key points · 6.6 Abuse: rate limits, resource limits and monitoring

## What this lesson covers
at: requests that are valid one at a time and harmful in bulk
Limiting failed sign-ins and page size, body limits and timeouts, what to watch, and the lab's two faults.

## Count failures
at: A cash machine lets you get your code wrong
Unlimited sign-in attempts allow guessing. Count **failures**, not attempts; the example is five in five minutes.

## Whom to count
at: What should you count by?
Count by address and account together. It still misses spraying across names, so add wider limits and a second factor. Answer 429 with `Retry-After`, and limit both password doors.

## Page size
at: This keeps counts in memory
Memory counts suit one process; several need a shared store. A client-chosen page size needs a floor, ceiling and default: SQLite reads `LIMIT -1` as no limit.

## Other limits and monitoring
at: The same question applies elsewhere.
Bound bodies, uploads and timeouts, and limit paid actions. Record failed sign-ins, refusals, errors and slow or large requests, never secrets, and have someone watch.

## Why it matters
at: **Guessing is cheap when unlimited.**
Unlimited guessing is cheap, one caller can exhaust a service, and abuse can cost money.

## On your service
at: List the routes that take a password or code
List costly and password routes with their limits, read size and timeout settings, and measure before enforcing a new limit, with your team's agreement.
