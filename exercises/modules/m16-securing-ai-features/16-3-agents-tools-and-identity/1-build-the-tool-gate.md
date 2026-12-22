---
title: "Exercise: build the tool gate"
after: "You write the whole gate: allow list, the user's rights, approval and log."
---
Write `gate(call, user, owners, approved, log)`. It returns `"allow"`, `"ask"` or `"deny"`.

- `call` is `{"tool": "close_ticket", "args": {"ticket": 2}}`, proposed by the model.
- `user` is `{"name": "alice", "role": "user"}`, taken from the session. A user with role `"staff"` may use any ticket.
- `owners` maps a ticket number to its owner's name.
- `approved` is a set of `(user name, tool, ticket)` that a person said yes to.

Refuse (`"deny"`) a tool that is not in `TOOLS`, any argument other than exactly `ticket`, a ticket that does not exist, and a ticket the user may not touch. A tool that needs approval answers `"ask"` unless this exact call is in `approved`. For every call, append `{"user": ..., "tool": ..., "decision": ...}` to `log`.

```python starter
TOOLS = {"read_ticket": {"needs_approval": False}, "close_ticket": {"needs_approval": True}}

def gate(call, user, owners, approved, log):
    # only the allow list so far
    if call["tool"] not in TOOLS:
        return "deny"
    return "allow"
```

```python tests
OWNERS = {1: "alice", 2: "bob"}
ALICE = {"name": "alice", "role": "user"}

def ask(tool, args, user=ALICE, approved=()):
    log = []
    got = gate({"tool": tool, "args": args}, user, OWNERS, set(approved), log)
    return got, log

def test_own_ticket():
    """alice reads her own ticket"""
    expect(ask("read_ticket", {"ticket": 1})[0], "allow")

def test_unknown_tool_and_argument():
    """Default deny: unknown tool, extra or missing argument"""
    expect(ask("delete_ticket", {"ticket": 1})[0], "deny", "A tool that is not listed is refused.")
    expect(ask("read_ticket", {"ticket": 1, "as_user": "bob"})[0], "deny", "An argument you did not expect is refused.")
    expect(ask("read_ticket", {})[0], "deny", "A missing ticket is refused.")

def test_users_rights():
    """The user's rights, not the service's"""
    expect(ask("read_ticket", {"ticket": 2})[0], "deny", "alice must not reach bob's ticket.")
    expect(ask("read_ticket", {"ticket": 9})[0], "deny", "A ticket that does not exist is refused.")
    expect(ask("read_ticket", {"ticket": 2}, {"name": "sam", "role": "staff"})[0], "allow")

def test_approval():
    """Approval is tied to the exact call"""
    expect(ask("close_ticket", {"ticket": 1})[0], "ask", "Closing needs a yes first.")
    expect(ask("close_ticket", {"ticket": 1}, approved=[("alice", "close_ticket", 1)])[0], "allow")
    expect(ask("close_ticket", {"ticket": 1}, approved=[("alice", "close_ticket", 2)])[0], "ask", "A yes for another ticket does not count.")
    expect(ask("close_ticket", {"ticket": 2}, approved=[("alice", "close_ticket", 2)])[0], "deny", "Approval never gives a user rights they don't have.")

def test_log():
    """Every decision is logged, refusals too"""
    expect(ask("read_ticket", {"ticket": 2})[1], [{"user": "alice", "tool": "read_ticket", "decision": "deny"}], "Log every decision, including a refusal.")
```

```python solution
TOOLS = {"read_ticket": {"needs_approval": False}, "close_ticket": {"needs_approval": True}}

def decide(call, user, owners, approved):
    tool, args = call["tool"], call["args"]
    if tool not in TOOLS or set(args) != {"ticket"}:
        return "deny"
    ticket = args["ticket"]
    if ticket not in owners or (user["role"] != "staff" and owners[ticket] != user["name"]):
        return "deny"
    if TOOLS[tool]["needs_approval"] and (user["name"], tool, ticket) not in approved:
        return "ask"
    return "allow"

def gate(call, user, owners, approved, log):
    decision = decide(call, user, owners, approved)
    log.append({"user": user["name"], "tool": call["tool"], "decision": decision})
    return decision
```

```python wrong
# expect: Approval never gives a user rights they don't have
TOOLS = {"read_ticket": {"needs_approval": False}, "close_ticket": {"needs_approval": True}}

def gate(call, user, owners, approved, log):
    tool, args = call["tool"], call["args"]
    decision = "allow"
    ticket = args.get("ticket")
    if tool not in TOOLS or set(args) != {"ticket"} or ticket not in owners:
        decision = "deny"
    elif (user["name"], tool, ticket) in approved:
        decision = "allow"
    elif user["role"] != "staff" and owners[ticket] != user["name"]:
        decision = "deny"
    elif TOOLS[tool]["needs_approval"]:
        decision = "ask"
    log.append({"user": user["name"], "tool": tool, "decision": decision})
    return decision
```
