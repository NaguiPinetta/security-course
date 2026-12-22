---
title: "Exercise: find the first uncovered step"
after: "Look at the story as a defender."
---
Write `first_gap(story, controls)`. `story` is the list of an attack's steps in order. `controls` is a dictionary from a step to a list of what would stop it or show it. Return the **first** step that has nothing, or `None` when every step is covered.

An empty list counts as nothing.

```python starter
def first_gap(story, controls):
    for step in controls:
        if not controls[step]:
            return step
```

```python tests
STORY = ["password tried", "sign-in", "reading tickets", "download"]

def test_missing_step():
    """A step nobody thought about"""
    expect_call("first_gap", [STORY, {"password tried": ["attempt limit"], "sign-in": ["second factor"], "download": ["download log"]}], "reading tickets")

def test_first_in_story_order():
    """Two gaps: the earlier one in the story wins"""
    expect_call("first_gap", [STORY, {"download": [], "sign-in": [], "password tried": ["attempt limit"], "reading tickets": ["alert"]}], "sign-in")

def test_covered():
    """Every step is covered"""
    expect_call("first_gap", [["sign-in"], {"sign-in": ["second factor"]}], None)
```

```python solution
def first_gap(story, controls):
    for step in story:
        if not controls.get(step):
            return step
    return None
```

```python wrong
# expect: reading tickets
def first_gap(story, controls):
    for step in story:
        if step in controls and not controls[step]:
            return step
    return None
```
