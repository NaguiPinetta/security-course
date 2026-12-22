# Key points · 11.1 Threats to the build pipeline

## What this lesson covers
at: what a build pipeline holds and why it is a target
Why a pipeline is a target, five threats to it, a small threat model, and the March 2026 Trivy action tag hijack.

## The pipeline is the loading dock
at: Picture the loading dock of a shop
A **pipeline** tests, packages and ships your code. Its jobs hold secrets and tokens and run code your team did not write. Ask: whose code runs here, and what can it reach?

## Five threats
at: **Poisoned pull request code.**
Outsider code with your secrets; a step that reads other steps' secrets; **poisoned caches**; **third-party actions** behind movable tags; **artifacts** from a pull request run by a privileged job.

## The Trivy tag hijack
at: moved version tags of
On 19 March 2026 stolen credentials were used to move Trivy action tags to code that stole secrets. Unchanged workflows ran different code. Rotate every reachable secret.

## Model the pipeline
at: b1 outsider to runner
Boundaries: outsider to runner, third party to runner, runner to outside, run to run. Walk STRIDE over each flow. A model lists what could happen, not what has.

## Why it matters
at: The pipeline can change what you ship
The pipeline can alter releases, holds strong keys, runs other people's code and is rarely reviewed.

## On your service
at: For each job, write down what it holds
Read only: for each job list what it holds and whose code it runs. Long lists on both sides come first. Ask who reviews workflow changes.
