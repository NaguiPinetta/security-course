# Key points · 1.3 Defence in depth and zero trust

## What this lesson covers
at: why one strong wall is not enough
Layers that fail for different reasons, what only looks like a layer, and zero trust as checking every request.

## Layers
at: A bank doesn't rely on its front door.
**Defence in depth**: several independent controls, so that one mistake isn't the end. Independent means that they **fail for different reasons**.

## Five layers of a ticket service
at: | Layer | Example in a ticket service |
Correct code, a narrow database account, data that is hard to use, someone who notices, and a tested restore. The second and third layers separate a bad day from a disaster.

## Zero trust
at: Older networks worked like a castle
Hiding, a double check in one place, and a check in the browser are not layers. **Zero trust**: where a request comes from proves nothing. Every request shows who is asking.

## Three habits
at: **Authenticate every call**, also between your own services.
Authenticate every call. Decide close to the data. Grant little, for a short time. And choose few layers that people don't work around.

## Why it matters
at: **Every control fails some day.**
Code has bugs and keys leak. Breaches grow where services trust their neighbours. Layers needn't be perfect. They must not fail together.

## On your service
at: Write each control on its own line
List the layers in front of your most important data, and how each one fails. Two that fail for the same reason count as one.
