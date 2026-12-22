---
title: "Exercise: what did the scan really say?"
after: "A scan that read nothing is not a clean scan."
---
A pipeline ran some scans. For each one you have its exit code and `targets`, the number of files or lockfiles it actually read.

Write `verdict(exit_code, targets)` that returns:

- `"findings"` when the exit code is `1`;
- `"clean"` when the exit code is `0` and at least one target was read;
- `"nothing scanned"` when the exit code is `0` and no target was read;
- `"error"` for any other exit code.

Then write `gate(runs)`. `runs` is a list of `(name, exit_code, targets)`. Return the sorted list of names whose verdict is not `"clean"`. An empty list means the gate passes. An empty `runs` list must not pass: return `["no scans ran"]`.

In real tools, check which exit code means findings; this exercise fixes it at `1`.

```python starter
def verdict(exit_code, targets):
    # this version treats every zero as clean
    return "clean" if exit_code == 0 else "findings"

def gate(runs):
    return [name for name, code, targets in runs if code == 1]
```

```python tests
def test_verdicts():
    """The four verdicts"""
    expect_call("verdict", [1, 3], "findings")
    expect_call("verdict", [0, 3], "clean")
    expect_call("verdict", [0, 0], "nothing scanned")
    expect_call("verdict", [128, 0], "error")

def test_gate_passes_only_when_all_are_clean():
    """All clean passes"""
    expect_call("gate", [[("secrets", 0, 4), ("deps", 0, 1)]], [])

def test_gate_lists_every_problem():
    """Findings, errors and empty scans all block"""
    expect_call("gate", [[("secrets", 1, 4), ("deps", 128, 0), ("image", 0, 0), ("code", 0, 6)]], ["deps", "image", "secrets"])

def test_no_scans():
    """No scans is not a pass"""
    expect_call("gate", [[]], ["no scans ran"])
```

```python solution
def verdict(exit_code, targets):
    if exit_code == 1:
        return "findings"
    if exit_code != 0:
        return "error"
    return "clean" if targets > 0 else "nothing scanned"

def gate(runs):
    if not runs:
        return ["no scans ran"]
    return sorted(name for name, code, targets in runs if verdict(code, targets) != "clean")
```

```python wrong
# expect: nothing scanned
def verdict(exit_code, targets):
    if exit_code == 0:
        return "clean"
    return "findings" if exit_code == 1 else "error"

def gate(runs):
    if not runs:
        return ["no scans ran"]
    return sorted(name for name, code, targets in runs if verdict(code, targets) != "clean")
```

```python wrong
# expect: no scans ran
def verdict(exit_code, targets):
    if exit_code == 1:
        return "findings"
    if exit_code != 0:
        return "error"
    return "clean" if targets > 0 else "nothing scanned"

def gate(runs):
    return sorted(name for name, code, targets in runs if verdict(code, targets) != "clean")
```
