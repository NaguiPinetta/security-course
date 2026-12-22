# Key points · 16.1 What changes when your service calls a model

## What this lesson covers
at: the new data flows and trust boundaries a model call adds
New flows and boundaries, untrusted replies, data sent to a provider, cost limits, safe logs, and the threat model rows.

## Two new flows
at: Think of sending a letter to an outside translator.
A model call adds a flow out to the **provider** and a flow back, both across a trust boundary. Send only the fields the task needs.

## The reply is untrusted
at: The model wrote it, partly from text a user typed.
Treat the reply like a form field: escape it, never run it, and check its shape.

## Cost and logs
at: Providers charge for what goes in and what comes out.
Limit input, reply, each user and the daily budget. Log who, which record and sizes, not the text.

## Why it matters
at: A new place holds your data.
The provider now holds your data, unescaped replies bring back XSS, and an unlimited endpoint spends your money.

## On your service
at: List every place where your service calls a model
List each model call, what it sends and how long it is kept, then add flows and threats to your model.
