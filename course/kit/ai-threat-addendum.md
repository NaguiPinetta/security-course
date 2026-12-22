# AI feature threat addendum

**Question it answers:** what changes in our threat model, review and pipeline when a feature calls a model?

Built in [Module 16](../modules/m16-securing-ai-features/README.md). It becomes the AI section of your service's `docs/security/threat-model.yaml` (the file from the [threat model template](threat-model.md)) and fills section 16 of the [Security record](security-record.md). Use one copy per feature.

## The feature

| Question | Answer | Status |
|---|---|---|
| What does the feature do, and who can use it? | | |
| What exactly is sent to the provider? | | |
| Who is the provider; how long do they keep it, and do they train on it? | | |
| Where is the reply shown or used? | | |
| Input limit, reply limit, limit per user, daily budget | | |
| What is logged (no prompt or reply text) | | |

## The three legs

| Leg | What exactly | Present? | If we break it, how |
|---|---|---|---|
| Private data | | | |
| Untrusted content | | | |
| A way out (links, images, tools, webhooks) | | | |

## Tools

| Tool | Can reach | Runs with whose rights | Can it be undone? | Allow, ask or deny | Logged where |
|---|---|---|---|---|---|
| | | | | | |

## Rows for the threat model

Add them inside the lists you already have, and change the ids if they clash. Replace every SAMPLE.

```yaml
boundaries:
  - { id: b5, name: App to model provider }
flows:
  - { id: f6, from: app, to: model provider, data: SAMPLE instructions and record text, crosses: [b5] }
  - { id: f7, from: model provider, to: app, data: SAMPLE reply text, crosses: [b5] }
threats:
  - { id: a1, flow: f6, stride: I, threat: SAMPLE personal data goes to the provider, control: SAMPLE send only needed fields, owner: sample-owner, status: open, impact: 3, likelihood: 3, response: mitigate, test: SAMPLE an address is removed before sending }
  - { id: a2, flow: f6, stride: D, threat: SAMPLE requests run up the bill, control: SAMPLE size limit and daily budget, owner: sample-owner, status: open, impact: 2, likelihood: 2, response: mitigate, test: SAMPLE an oversized input is refused }
  - { id: a3, flow: f7, stride: T, threat: SAMPLE the reply carries HTML or a link, control: SAMPLE show as plain text, owner: sample-owner, status: open, impact: 3, likelihood: 2, response: mitigate, test: SAMPLE an image link shows as text }
  - { id: a4, flow: f7, stride: E, threat: SAMPLE injected text makes the app act, control: SAMPLE default-deny gate with the user's rights, owner: sample-owner, status: open, impact: 3, likelihood: 2, response: mitigate, test: SAMPLE another user's record is refused }
```

## Review line for pull requests

Add to the "Security review" section of your [pull request template](pr-security-review.md):

```markdown
- [ ] **Model features**: private data, untrusted text and a way out are not all present; new data sent, new tools and new ways to show a reply are named; a test proves the leg that is missing.
```

## Pipeline step

The tests use saved replies and proposed tool calls, so they need no model, key or network. Put them in `tests/` and add this step to the workflow from your [CI pipeline](secure-ci-pipeline.md):

```yaml
      - name: AI feature guards (no model needed)
        if: ${{ !cancelled() }}
        run: python3 -m unittest discover -s tests
```

## Done when

- [ ] Every model call is a flow in the threat model, with what is sent and to whom.
- [ ] No feature has all three legs, or a named person accepted it with a date to look again.
- [ ] Every tool is on an allow list, runs with the user's rights and asks before actions that can't be undone.
- [ ] A test without a model checks the broken leg and the gate on every pull request.
