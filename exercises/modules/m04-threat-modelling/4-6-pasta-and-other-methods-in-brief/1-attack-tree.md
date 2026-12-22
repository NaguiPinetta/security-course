---
title: "Exercise: does the attacker still have a way?"
after: "Block one step of an AND branch and that branch is dead."
---
An attack tree is a nested dictionary. A leaf is a step: `{"step": "guess the password"}`. A branch is `{"all": [...]}` (every child is needed) or `{"any": [...]}` (one child is enough).

Write `possible(node, blocked)`. `blocked` is a set of step names that your controls stop. Return `True` if the goal can still be reached, `False` if it cannot.

For example, `possible({"any": [{"step": "a"}, {"step": "b"}]}, {"a"})` returns `True`.

```python starter
def possible(node, blocked):
    # this version treats every branch as "one child is enough"
    if "step" in node:
        return node["step"] not in blocked
    children = node.get("any") or node.get("all")
    return any(possible(c, blocked) for c in children)
```

```python tests
TREE = {"any": [
    {"all": [{"step": "find a user name"}, {"step": "guess the password"}]},
    {"all": [{"step": "find a user name"}, {"step": "guess the reset code"}]},
    {"step": "copy a session cookie"},
]}

def test_nothing_blocked():
    """With no controls the goal is reachable"""
    expect_call("possible", [TREE, set()], True)

def test_one_of_two_steps_blocked():
    """An "all" branch dies when one of its steps is blocked"""
    expect(possible({"all": [{"step": "a"}, {"step": "b"}]}, {"b"}), False, "An all branch needs every child: block one and it is dead.")

def test_other_branches_remain():
    """Blocking one path leaves the others"""
    expect_call("possible", [TREE, {"guess the password"}], True)

def test_shared_step():
    """A step used by two branches closes both, but not the third"""
    expect_call("possible", [TREE, {"find a user name"}], True)
    expect_call("possible", [TREE, {"find a user name", "copy a session cookie"}], False)
```

```python solution
def possible(node, blocked):
    if "step" in node:
        return node["step"] not in blocked
    if "all" in node:
        return all(possible(c, blocked) for c in node["all"])
    return any(possible(c, blocked) for c in node["any"])
```

```python wrong
# expect: block one and it is dead
def possible(node, blocked):
    if "step" in node:
        return node["step"] not in blocked
    children = node.get("any") or node.get("all")
    return any(possible(c, blocked) for c in children)
```
