# Key points · 9.3 Storing secrets: stores, vaults and environment variables

## What this lesson covers
at: where a secret should live and how it reaches the program
Where secrets live: variables, files, stores and vaults, short-lived credentials, workload identity, and refusing to start when a secret is missing.

## Environment variables
at: A shop can keep its safe key under the till
Secrets stay out of the repository. **Environment variables** are easy but are inherited by child processes, printed in crash reports and CI logs, and readable by your user.

## Files and stores
at: readable only by the account that runs the service
A tightly permitted file outside the project avoids inheritance. A **secret store** or **vault** controls and records reads, at the cost of a dependency.

## Identity and expiry
at: The platform vouches for the running program
**Workload identity**, including cloud roles and **OIDC**, needs no stored first password. **Short-lived credentials** expire. **Fail closed** instead of inventing a missing secret.

## The lab's fallback
at: This is a fair choice for a practice app
A random fallback key signs users out at each restart and splits servers. A good loader checks presence and length and names the setting, never the value.

## Why it matters
at: Where a secret lives decides who can read it
Fewer copies mean fewer ways out, a read log answers who fetched a value, silent defaults cause later trouble, and a store does not stop a program leaking.

## On your service
at: write where it lives now and how it reaches the program
Record how each secret reaches the program, find silent defaults, check what prints the environment, and agree changes with your team.
