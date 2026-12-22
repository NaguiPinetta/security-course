---
title: "Exercise: find layers that fail together"
after: "If the first layer breaks, an attacker reads tickets."
---
Write `fail_together(controls)`. `controls` is a dictionary from the name of a control to the reason it fails. Return a dictionary from each reason that is shared by **two or more** controls to the sorted list of those controls. These controls count as one layer.

For example, `{"page check": "forgotten check", "API check": "forgotten check", "backup": "never restored"}` gives `{"forgotten check": ["API check", "page check"]}`.

```python starter
def fail_together(controls):
    groups = {}
    for name, reason in controls.items():
        groups[reason] = [name]
    return groups
```

```python tests
def test_example():
    """The example from the task"""
    expect_call("fail_together", [{"page check": "forgotten check", "API check": "forgotten check", "backup": "never restored"}], {"forgotten check": ["API check", "page check"]})

def test_independent():
    """Independent layers: nothing to report"""
    expect_call("fail_together", [{"sign-in": "stolen password", "alert": "nobody reads it"}], {})

def test_two_groups():
    """Two shared reasons"""
    expect_call("fail_together", [{"a": "x", "b": "y", "c": "x", "d": "y", "e": "z"}], {"x": ["a", "c"], "y": ["b", "d"]})
```

```python solution
def fail_together(controls):
    groups = {}
    for name, reason in controls.items():
        groups.setdefault(reason, []).append(name)
    return {reason: sorted(names) for reason, names in groups.items() if len(names) > 1}
```

```python wrong
# expect: expected {}
def fail_together(controls):
    groups = {}
    for name, reason in controls.items():
        groups.setdefault(reason, []).append(name)
    return {reason: sorted(names) for reason, names in groups.items()}
```
