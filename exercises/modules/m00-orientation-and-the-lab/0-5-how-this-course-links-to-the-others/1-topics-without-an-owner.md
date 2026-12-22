---
title: "Exercise: find the topics nobody owns"
after: "Those are the walls between the trades."
---
Write `unowned(topics, owners)`. `topics` is a list of topic names. `owners` is a dictionary from topic to a person's name. Return the topics that have no owner, in the order they were listed.

A topic has no owner when it is missing from `owners`, when the name is empty, or when the "owner" is `"the team"` (in any mix of capitals): a topic owned by everybody has nobody to ask.

For example, `unowned(["secrets", "logs"], {"secrets": "Ada"})` returns `["logs"]`.

```python starter
def unowned(topics, owners):
    return [t for t in topics if t not in owners]
```

```python tests
def test_example():
    """The example from the task"""
    expect_call("unowned", [["secrets", "logs"], {"secrets": "Ada"}], ["logs"])

def test_empty_name():
    """An empty name is not an owner"""
    expect_call("unowned", [["secrets", "logs"], {"secrets": "Ada", "logs": "  "}], ["logs"])

def test_the_team():
    """'The team' is not an owner"""
    expect_call("unowned", [["sign-in", "database", "incidents"], {"sign-in": "Ada", "database": "The Team", "incidents": "Sam"}], ["database"])

def test_all_owned():
    """Every topic has a person: the list is empty"""
    expect_call("unowned", [["secrets"], {"secrets": "Ada"}], [])
```

```python solution
def unowned(topics, owners):
    gaps = []
    for topic in topics:
        name = owners.get(topic, "").strip().lower()
        if name in ("", "the team"):
            gaps.append(topic)
    return gaps
```

```python wrong
# expect: database
def unowned(topics, owners):
    return [t for t in topics if not owners.get(t, "").strip()]
```
