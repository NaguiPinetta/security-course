# Threat model template

**Question it answers:** what can go wrong in this system or change, what are we doing about it, and who owns
what is left?

Built in [Module 4](../modules/m04-threat-modelling/README.md). It lives in your service's repository as
`docs/security/threat-model.yaml` and fills section 4 of the [Security record](security-record.md).
[Module 16](../modules/m16-securing-ai-features/README.md) adds a section for AI features.

## The one-hour session

| Minutes | Do | Done |
|---|---|---|
| 5 | Name the change or feature and who is in the room | |
| 10 | List actors, processes, stores and flows; mark trust boundaries | |
| 30 | For each crossing flow, ask STRIDE: spoofing, tampering, repudiation, information disclosure, denial of service, elevation of privilege | |
| 10 | Score impact and likelihood (1 to 3 each); choose mitigate or accept | |
| 5 | Name owners, open tickets, date the file | |

## The file

Copy it, then replace every line marked SAMPLE. The sample describes a made-up upload feature. The same file is
in the course repository under `course/kit/files/docs/security/threat-model.yaml`.

```yaml
# status: decided (agreed), guess (not verified) or open (needs work; the owner drives it)
# impact and likelihood: 1 low, 2 medium, 3 high. Score = impact x likelihood.
boundaries:
  - { id: b1, name: SAMPLE browser to app }
flows:
  - { id: f1, from: browser, to: app, data: SAMPLE uploaded document, crosses: [b1] }
threats:
  - id: t1
    flow: f1
    stride: E              # one of S, T, R, I, D, E
    threat: SAMPLE an uploaded file is run by the server
    control: SAMPLE store uploads outside the code and never execute them
    owner: sample-owner
    status: open
    impact: 3
    likelihood: 2
    response: mitigate     # or accept, with "reason" instead of "test"
    test: SAMPLE an uploaded script is served as a download
```

## Update it when

- there is a new way in (endpoint, webhook, upload, job reading outside data);
- there is a new kind of data, outside service, role or sign-in method;
- an incident shows something the model missed.

## Done when

- [ ] Every flow that crosses a trust boundary has at least one threat, or a note that you looked and found none.
- [ ] Every open threat has a named owner.
- [ ] Threats scoring 6 or more have a ticket and a test, or a written reason for accepting them.
- [ ] No line still says SAMPLE.

For features that call a language model, see also the AI Engineering course's
[threat modelling for LLM apps and agents](https://naguipinetta.github.io/ai-engineering-course/learn/modules/m06-reliable-ai-systems/6-7-threat-modeling-for-llm-apps-and-agents).
