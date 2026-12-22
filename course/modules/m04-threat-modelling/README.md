# Module 4 · Threat modelling

Think about what can go wrong before someone shows you. You build one threat model of helpdesk-lab, a lesson at a
time, in a short text file that lives with the code, then use the same steps on your own service.

| | Page | Time |
|---|---|---|
| 4.1 | [What a threat model is and when to make one](4-1-what-a-threat-model-is-and-when-to-make-one.md) | 20 min |
| 4.2 | [Drawing the system: data flows and trust boundaries](4-2-drawing-the-system-data-flows-and-trust-boundaries.md) | 25 min |
| 4.3 | [STRIDE, one boundary at a time](4-3-stride-one-boundary-at-a-time.md) | 30 min |
| 4.4 | [Mapping the attack surface](4-4-mapping-the-attack-surface.md) | 25 min |
| 4.5 | [Ranking threats and choosing controls](4-5-ranking-threats-and-choosing-controls.md) | 30 min |
| 4.6 | [PASTA and other methods, in brief](4-6-pasta-and-other-methods-in-brief.md) | 20 min |

**By the end of this module** you can draw a system as flows and boundaries, find threats with STRIDE, list what
is reachable without signing in, rank the threats and turn the top ones into tickets and tests.

**Adds to the security kit:** the [threat model template](../../kit/threat-model.md).

## Milestone: use it at work

- **At work you can now:** run a one-hour threat modelling session on a change and leave with owned tickets.
- **Tool:** [Threat model template](../../kit/threat-model.md), saved in your service's repo as
  `docs/security/threat-model.yaml`.
- **Security record:** section 4 holds the boundaries, the top threats and what is still open.
- **Done when:**
  - [ ] Every flow that crosses a trust boundary has at least one threat, or a note that you looked and found none.
  - [ ] Every open threat has a named owner.
  - [ ] The top-ranked threats each have a ticket and a test, or a written reason for accepting them.
  - [ ] The team knows which changes trigger an update.

**Team session (optional, about an hour):** pick one change that is about to be built. Spend ten minutes on the
flows, thirty on threats, twenty on ranking and owners.
