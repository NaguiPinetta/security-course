# Module 16 · Securing AI features

What changes when your service calls a model, and how to put that feature into the threat model, review and pipeline you already have.

| | Page | Time |
|---|---|---|
| 16.1 | [What changes when your service calls a model](16-1-what-changes-when-your-service-calls-a-model.md) | 30 min |
| 16.2 | [Prompt injection and the lethal trifecta](16-2-prompt-injection-and-the-lethal-trifecta.md) | 25 min |
| 16.3 | [Agents, tools and identity](16-3-agents-tools-and-identity.md) | 30 min |

**By the end of this module** you can draw a model call as data flows, say whether a feature has all three legs of the lethal trifecta and break one, and put a default-deny gate in front of an agent's tools.

**Adds to the security kit:** the [AI feature threat addendum](../../kit/ai-threat-addendum.md).

## Milestone: use it at work

- **At work you can now:** review a feature that calls a model and name its data, its way out and its tool rights.
- **Tool:** [AI feature threat addendum](../../kit/ai-threat-addendum.md), saved in your service's repo as the AI section of `docs/security/threat-model.yaml`.
- **Security record:** section 16 lists each model call, what it sends, its limits, its trifecta legs and its tools.
- **Done when:**
  - [ ] Every model call is a flow in the threat model, with what is sent and to whom.
  - [ ] No feature has private data, untrusted text and a way out together, or a named person accepted it.
  - [ ] Every tool is on an allow list, runs with the user's rights and asks before actions that can't be undone.
  - [ ] A test without a model checks the broken leg and the gate on every pull request.

**Team session (optional, about an hour):** pick one model feature, fill in the addendum together, and try to name a way out that nobody had listed.
