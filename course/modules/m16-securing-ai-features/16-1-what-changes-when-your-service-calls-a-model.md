# Lesson 16.1 · What changes when your service calls a model

**Covers:** the new data flows and trust boundaries a model call adds; why the reply is untrusted input; what you send to a provider; limits on cost; logging a call without personal data; adding the rows to your threat model. **Does not cover:** a full threat modelling method for model features (the AI Engineering course, [threat modelling for LLM apps and agents](https://naguipinetta.github.io/ai-engineering-course/learn/modules/m06-reliable-ai-systems/6-7-threat-modeling-for-llm-apps-and-agents)); prompt injection ([Lesson 16.2](16-2-prompt-injection-and-the-lethal-trifecta.md)); tools and agents ([Lesson 16.3](16-3-agents-tools-and-identity.md)).

## 1 · The idea

Think of sending a letter to an outside translator. The page leaves your office. What comes back was written by someone else. You would not post the whole filing cabinet, and you would read the reply before you act on it.

A **model** is a program that produces text from text. A **provider** is the company that runs it for you. The text you send is the **prompt**. Suppose your helpdesk adds a button, "Summarise this ticket". The feature is imagined, and no real model is called in this lesson.

The threat model from [Module 4](../m04-threat-modelling/README.md) gains two flows and one boundary:

| Flow | From to | What moves | Boundary |
|---|---|---|---|
| f6 | app to model provider | your instructions and the ticket text | b5 app to model provider |
| f7 | model provider to app | the summary | b5 app to model provider |

A **trust boundary** is a line where the level of trust changes. Here it is crossed twice, and each direction has its own problems.

**Going out: what you send.** A ticket can hold names, email addresses, a pasted password or a payroll question. Once sent, it is in someone else's system. Send only the fields the task needs. Read what the provider's terms say about keeping data, training on it and where it is processed, and write down the answer. If you don't know, mark it open.

**Coming back: the reply is untrusted input.** The model wrote it, partly from text a user typed. So treat it like a form field. Escape it before it goes into a page, as in [Lesson 7.4](../m07-secure-coding-injection-and-the-browser/7-4-cross-site-scripting-xss.md). Never run it, never paste it into SQL or a command, and check its shape before code reads it. A polite, well formed reply can still be wrong.

**Cost and limits.** Providers charge for what goes in and what comes out. A loop, a huge ticket or one busy user can spend a lot. Set a maximum input size, a maximum reply size, a limit per user and a daily budget that stops the feature. These are the resource limits of [Lesson 6.6](../m06-api-security/6-6-abuse-rate-limits-resource-limits-and-monitoring.md), with money attached.

**Logs.** You need to know that a call happened: who, which ticket, how long the input and the reply were, which model, and whether it failed. You don't need the text to know that. A log full of prompts is a second copy of your tickets, usually with weaker access rules.

## 2 · Why it matters

- **A new place holds your data.** The provider becomes part of what you protect, and your users may need to be told.
- **Old bugs return through a new door.** A reply shown without escaping is cross-site scripting, even though no user typed it into your page.
- **The bill is an attack surface.** An unlimited endpoint that calls a paid service lets a stranger spend your money.
- **It fits the model you already have.** Two rows of flows and a few threats put the feature into the same review as the rest of the code.

## 3 · Try it

Twenty minutes. A plain Python script stands in for the model. Nothing leaves your machine.

1. Create the folder for your notes:

```bash
mkdir -p ~/security-practice/notes
```

2. Save this as `~/security-practice/notes/ai_sketch.py`:

```python
"""Stand-in for "summarise this ticket". No model and no network: fake_model is plain Python."""
import html

MAX_CHARS = 400
TICKET = """Printer on floor 2 jams again.
Please call Dana at dana@example.com about it.
<img src="x"> pasted from the old system."""


def fake_model(prompt):
    # A real model returns text you did not write. This one repeats part of what it was given.
    return "Summary: " + " ".join(prompt.split("TICKET:\n", 1)[1].split())[:110]


def summarise(user, ticket_id, text):
    if len(text) > MAX_CHARS:
        raise ValueError("ticket too long to summarise")
    prompt = "Summarise the ticket below in one line.\nTICKET:\n" + text
    print("1. leaves your service:", len(prompt), "characters, with an email address:", "@" in prompt)
    reply = fake_model(prompt)
    print("2. comes back:", reply)
    print("3. put into the page:", html.escape(reply))
    print(f"4. log line: user={user} ticket={ticket_id} chars_in={len(prompt)} chars_out={len(reply)}")


summarise("alice", 1, TICKET)
try:
    summarise("alice", 2, "jam " * 500)
except ValueError as err:
    print("5. refused:", err)
```

3. Run it:

```bash
python3 ~/security-practice/notes/ai_sketch.py
```

4. Open `~/security-practice/helpdesk-lab/docs/security/threat-model.yaml`, which you started in [Lesson 4.2](../m04-threat-modelling/4-2-drawing-the-system-data-flows-and-trust-boundaries.md). If you don't have it, create it with three empty lists named `boundaries:`, `flows:` and `threats:`. Add these rows under the matching list. If your `threats:` line ends in `[]`, delete the `[]` first.

```yaml
boundaries:
  - { id: b5, name: App to model provider }
flows:
  - { id: f6, from: app, to: model provider, data: "instructions and ticket text", crosses: [b5] }
  - { id: f7, from: model provider, to: app, data: "summary text", crosses: [b5] }
threats:
  - { id: a1, flow: f6, stride: I, threat: "Personal data in a ticket goes to the provider", control: "Send title and body only; remove email addresses", owner: your-name, status: open, impact: 3, likelihood: 3, response: mitigate, test: "a ticket with an address is sent without it" }
  - { id: a2, flow: f6, stride: D, threat: "Huge or repeated requests run up the bill", control: "Size limit, limit per user, daily budget", owner: your-name, status: open, impact: 2, likelihood: 2, response: mitigate, test: "a long ticket is refused" }
  - { id: a3, flow: f7, stride: T, threat: "The reply carries HTML or a link that the page renders", control: "Escape the reply; no links or images", owner: your-name, status: open, impact: 3, likelihood: 2, response: mitigate, test: "a tag in a ticket shows as text" }
  - { id: a4, flow: f7, stride: E, threat: "Text in a ticket steers the model and the app acts on the reply", control: "The reply is only shown, never obeyed", owner: your-name, status: open, impact: 3, likelihood: 2, response: mitigate, test: "no code path reads a command from the reply" }
```

5. Paste your AI rows, with their three headings, into the check card of this lesson. Then run the local check:

```bash
node ~/security-course/practice/check.mjs 16.1
```

6. Keep the change:

```bash
cd ~/security-practice/helpdesk-lab
git add docs/security/threat-model.yaml
git commit -m "Threat model: summarise-this-ticket feature"
```

**What you should see:** (3) Five numbered lines. Line 1 says `167 characters, with an email address: True`. Line 2 shows the address and the `<img src="x">` tag coming back. Line 3 shows the tag as `&lt;img src=&quot;x&quot;&gt;`, which a browser prints as text. Line 4 has sizes and no ticket text. Line 5 says `refused: ticket too long to summarise`. (5) Four checks with a tick each, then `4 of 4 checks pass. Well done.` (6) One commit with one file changed.

The script shows the problem in line 1 on purpose: it does not remove the address. That is threat a1, still open.

## 4 · On your service

1. List every place where your service calls a model, including tools your team added for support or search. Read the code first.
2. For each one, write down what is sent, who the provider is, how long they keep it and who may read your logs of it.
3. Add the two flows and at least four threats to your `docs/security/threat-model.yaml`. The [AI feature threat addendum](../../kit/ai-threat-addendum.md) has rows to copy.
4. Check the limits. Changing a budget or a limit on a shared account is a change to agree with your team first.

Questions to bring to the team: Who approved sending this data to the provider? What stops the bill if the feature loops at night? Can anyone read a prompt in our logs who could not read the ticket?

## 5 · Check yourself

1. Which two flows does a model call add? **One from your app to the provider and one from the provider back to your app, both crossing a trust boundary.**
2. Why is the model's reply untrusted input? **You did not write it, and part of it comes from text that users typed.**
3. What belongs in the log of a model call? **Who, which record, sizes, the model and errors, without the prompt or reply text.**
4. Which two limits protect your budget? **Any two of: maximum input size, maximum reply size, a limit per user, a daily budget.**

## 6 · Record note

In section 16 of your [Security record](../../kit/security-record.md), list each model call with what it sends, the provider, the limits and the log fields. Mark every line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- The AI Engineering course, [context security and evaluation](https://naguipinetta.github.io/ai-engineering-course/learn/modules/m04-context-engineering/4-5-context-security-and-evaluation) and [observability and logging](https://naguipinetta.github.io/ai-engineering-course/learn/modules/m06-reliable-ai-systems/6-3-observability-and-logging).
- The AI agents course, [data privacy and PII redaction](https://naguipinetta.github.io/ai-agents-course/learn/modules/m14-security-and-ethics/14-4-data-privacy-and-pii-redaction).

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

Think of sending a letter to an outside translator. The page leaves your office, and what comes back was written by someone else. You wouldn't post the whole filing cabinet, and you'd read the reply before acting on it.

That is what happens when your service calls a model. The company that runs it is the provider, and the text you send is the prompt. Say our helpdesk adds a button, summarise this ticket. It's imagined, and no real model is called.

The threat model gains two flows and one boundary. Flow six goes from the app to the model provider, carrying your instructions and the ticket text. Flow seven brings the summary back.

Going out, a ticket can hold names, email addresses or a pasted password. Send only the fields the task needs. Read what the provider's terms say about keeping data and training on it. If you don't know, mark it open.

Coming back, the reply is untrusted input. The model wrote it, partly from text a user typed. Escape it before it goes into a page. Never run it, and never paste it into a query or a command.

Then cost. A loop, a huge ticket or one busy user can spend a lot. Set a maximum input size, a maximum reply size, a limit per user and a daily budget.

Then logs. Record who, which ticket, the sizes, the model and errors. Leave the text out. A log full of prompts is a second copy of your tickets.

This matters because a new place now holds your data, and old bugs come back through a new door. A reply shown without escaping is cross-site scripting.

In the exercise, a plain Python script stands in for the model. You see an email address leave, and an image tag come back. You see it turned into harmless text, a log line with sizes only, and a very long ticket refused. The address still goes out, on purpose. That is an open threat.

Then you add the two flows and four threats to your threat model file, and run the check.

On your own service, list every model call. Write down what is sent, who the provider is and how long they keep it. Changing a budget on a shared account is something to agree with your team first. And ask: who approved sending this data?

</details>
