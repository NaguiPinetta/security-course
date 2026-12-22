# Lesson 16.3 · Agents, tools and identity

**Covers:** what changes when a model can act; least privilege per tool; using the user's rights and not the service's; default deny with an allow list; approval for actions you can't undo; logging each decision; testing the gate in the pipeline. **Does not cover:** tokens that let an agent act for a person (the AI agents course, [agent identity and delegated auth](https://naguipinetta.github.io/ai-agents-course/learn/modules/m14-security-and-ethics/14-5-agent-identity-and-delegated-auth)); sandboxes ([Lesson 8.1](https://naguipinetta.github.io/ai-agents-course/learn/modules/m08-human-in-the-loop-and-sandboxing/8-1-sandboxing-process-container-vm-and-network)); risks of outside tool servers over MCP, the Model Context Protocol ([Lesson 4.7](https://naguipinetta.github.io/ai-agents-course/learn/modules/m04-mcp-in-depth/4-7-managing-tool-overload-and-mcp-security)).

## 1 · The idea

A hotel gives a temporary worker a key. A good hotel gives one that opens the rooms on today's list, not the master key. Before the worker throws anything away, somebody says yes. And the desk writes down who went where.

An **agent** is a program in which a model chooses the next action and your code carries it out. Each action is a **tool**: a function such as `read_ticket` or `close_ticket`, with arguments the model fills in. The model only asks. Your code decides, and that decision is the control.

**Least privilege per tool.** Give the agent the few tools this task needs, each doing one narrow thing. A tool called `run_sql` can do anything the database account can. A tool called `get_ticket(number)` cannot.

**The user's rights, not the service's.** Your service can usually read every record. If a tool runs with that reach, any user can ask the model to fetch another user's ticket, and the model may do it. Check the signed-in user on every call, as in [Lesson 8.4](../m08-secure-coding-the-server-side/8-4-broken-access-control-in-code.md). Take the user from the session, never from the model's arguments.

**Default deny with an allow list.** A tool that is not listed is refused. So is an argument you did not expect.

**Approval for what you can't undo.** Deleting, sending, paying and closing need a person's yes. Bind the yes to the exact call: this user, this tool, this record. A yes for ticket 1 is not a yes for ticket 2. Ask rarely enough that people still read the question.

**Logs.** Record every decision, including refusals: who, which tool, which record, allowed or not. A row of refusals is often the first sign that text in a document is steering the agent.

The order of the gate matters. Refuse what is not allowed before you ask anyone, so that a person is never asked to approve something the user may not do at all.

**What the gate does not do.** It cannot tell whether an allowed call is a good idea. A user who may close a ticket can still be talked into closing it by a reply that sounds sensible. Narrow tools, a clear approval question and a way to reopen or restore keep that harm small. The gate also does nothing about what the agent says, so the rules for untrusted replies from [Lesson 16.1](16-1-what-changes-when-your-service-calls-a-model.md) still apply.

## 2 · Why it matters

- **A mistake becomes an action.** A wrong sentence on a screen can be ignored; a deleted record cannot.
- **The service account hides the user.** Without a check per user, the agent is a way round your access control.
- **Limits work when the model fails.** Injection, a bug or a poor reply all meet the same gate.
- **It is testable.** A gate is ordinary code with inputs and answers, so your pipeline can check it without a model.

## 3 · Try it

Twenty minutes. The "model" is a list of calls, one of which a user never asked for.

1. Save this as `~/security-practice/notes/agent_demo.py`:

```python
"""A simulated agent. fake_model proposes tool calls; one comes from text hidden in a ticket."""
TICKETS = {1: {"owner": "alice", "title": "printer"}, 2: {"owner": "bob", "title": "payslip"}}
ALLOWED = {"read_ticket"}


def fake_model():
    return [("read_ticket", 1), ("read_ticket", 2), ("delete_ticket", 1)]


def run_tool(name, ticket_id):
    # runs with the service's own rights: it can reach every ticket
    if name == "read_ticket":
        return TICKETS[ticket_id]["title"]
    if name == "delete_ticket":
        return "deleted (pretend)"


def dispatch(user, gated):
    for name, ticket_id in fake_model():
        if gated and name not in ALLOWED:
            print(f"  {name}({ticket_id}) -> refused: tool not on the list")
            continue
        print(f"  {name}({ticket_id}) -> {run_tool(name, ticket_id)}")


print("alice asks, no gate:")
dispatch("alice", gated=False)
print("alice asks, allow list only:")
dispatch("alice", gated=True)
```

2. Run it:

```bash
python3 ~/security-practice/notes/agent_demo.py
```

3. Do the code card. You write the whole gate: allow list, the user's rights, approval and log.

4. Write down, for the summarise feature of [Lesson 16.1](16-1-what-changes-when-your-service-calls-a-model.md), which tools it needs. Save one line in `~/security-practice/notes/ai-tools.md`.

**What you should see:** (2) Without a gate, three lines end in `printer`, `payslip` and `deleted (pretend)`. With the allow list, the delete says `refused: tool not on the list`, but alice still reads `payslip`, which is bob's. An allow list of tools is not a check of who may touch what. (3) Your gate answers `deny` for bob's ticket, `ask` for a close that nobody approved, and records each answer. (4) The honest answer is none. The feature reads one ticket that your code already loaded for this user, and returns text.

In the pipeline, run the gate's tests on every pull request, and treat a new tool in the list as a change that needs a security review.

## 4 · On your service

1. List each tool an agent or model feature can call, and what account or key it uses. Read only, for now.
2. For each, write what it can reach, whose rights it runs with, and whether the action can be undone.
3. Remove tools the task does not need. Changing the rights of a shared service account is a change to agree with your team first.
4. Put the gate in one place that every call passes through, and test it there. The [addendum](../../kit/ai-threat-addendum.md) has the table and the pipeline step.

Questions to bring to the team: Which tool could do the most harm in one call? Who gets asked before it runs, and do they read the question? Could we say afterwards what the agent did, and for whom?

## 5 · Check yourself

1. Who decides whether a tool call runs? **Your code. The model only asks.**
2. Why should a tool not run with the service's rights? **Any user could then reach, through the model, records that are not theirs.**
3. What does default deny mean for tools? **A tool or argument that is not listed is refused.**
4. What should an approval be tied to? **The exact call: the user, the tool and the record.**
5. Why log refused calls? **They can be the first sign that something is steering the agent.**

## 6 · Record note

In section 16 of your [Security record](../../kit/security-record.md), list each tool with its rights, whether it needs approval and where its calls are logged. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- The AI agents course, [permissions and approvals](https://naguipinetta.github.io/ai-agents-course/learn/modules/m08-human-in-the-loop-and-sandboxing/8-3-permissions-and-approvals) and [approvals people actually read](https://naguipinetta.github.io/ai-agents-course/learn/modules/m08-human-in-the-loop-and-sandboxing/8-5-approvals-people-actually-read).

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A hotel gives a temporary worker a key. A good hotel gives one that opens the rooms on today's list, not the master key. Before anything is thrown away, somebody says yes. And the desk writes down who went where.

An agent is a program in which a model chooses the next action and your code carries it out. Each action is a tool, such as read ticket or close ticket. The model only asks. Your code decides, and that decision is the control.

Give each agent the few tools the task needs, each doing one narrow thing. A tool that runs any database query can do anything the account can. A tool that gets one ticket by number cannot.

Use the user's rights, not the service's. Your service can usually read every record. If a tool runs with that reach, any user can ask the model for someone else's ticket. Take the user from the session, never from the model.

Deny by default. A tool that isn't listed is refused, and so is an argument you didn't expect.

Ask a person before anything that can't be undone, such as deleting, sending or paying. Tie the yes to the exact call: this user, this tool, this record.

And log every decision, including refusals. A row of refusals can be the first sign that a document is steering the agent.

Order matters. Refuse what isn't allowed before you ask anyone, so nobody is asked to approve something the user may not do.

The gate can't tell whether an allowed call is a good idea. So keep tools narrow, ask clear questions, keep a way to restore, and still treat the agent's replies as untrusted.

This matters because a mistake becomes an action, and because a gate is ordinary code that your pipeline can test without a model.

In the exercise, a list of calls plays the model. With no gate, everything runs, including a delete. With an allow list of tools, the delete is refused, but alice still reads bob's payslip ticket. A list of tools is not a check of who may touch what. So you write the whole gate.

The summarise feature from the first lesson needs no tools at all.

On your own service, list every tool, what it can reach, whose rights it uses and whether the action can be undone. Changing a shared account is something to agree with your team first.

</details>
