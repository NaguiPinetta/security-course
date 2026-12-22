# Key points · 16.3 Agents, tools and identity

## What this lesson covers
at: what changes when a model can act
Narrow tools, the user's rights, default deny, approval, logs and tests for the gate.

## The model asks, your code decides
at: A hotel gives a temporary worker a key.
Give few narrow tools and check the signed-in user on every call, not the service's reach.

## Deny, approve, log
at: **Default deny with an allow list.**
Refuse what is not listed. Ask before actions that can't be undone, tied to the exact call. Log every decision.

## Order of the gate
at: The order of the gate matters.
Refuse what is not allowed first, then ask a person only about what the user may do.

## Why it matters
at: A mistake becomes an action.
Agents act, service accounts hide the user, and a gate is testable code that works even when the model fails.

## On your service
at: List each tool an agent or model feature can call
Write each tool's reach, rights and reversibility, remove what is not needed and put one gate in front.
