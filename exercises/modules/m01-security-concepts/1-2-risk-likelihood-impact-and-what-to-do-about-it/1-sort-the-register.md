---
title: "Exercise: sort a risk register"
after: "The number is only for sorting."
---
Write `sort_register(risks)`. Each risk is a dictionary with `"name"`, `"likelihood"` and `"impact"` (1 to 3). Return the list of **names**, highest score first. The score is likelihood times impact. When two scores are equal, the risk with the higher impact comes first.

For example, a risk with likelihood 3 and impact 1 comes after one with likelihood 1 and impact 3: both score 3, and the second one has the higher impact.

```python starter
def sort_register(risks):
    ordered = sorted(risks, key=lambda r: r["likelihood"])
    return [r["name"] for r in ordered]
```

```python tests
def risk(name, likelihood, impact):
    return {"name": name, "likelihood": likelihood, "impact": impact}

def test_score():
    """Highest score first"""
    expect_call("sort_register", [[risk("typo", 2, 1), risk("open tickets", 3, 3), risk("weak code", 2, 3)]], ["open tickets", "weak code", "typo"])

def test_tie():
    """Equal scores: the higher impact comes first"""
    expect_call("sort_register", [[risk("daily nuisance", 3, 1), risk("rare disaster", 1, 3)]], ["rare disaster", "daily nuisance"])

def test_empty():
    """An empty register stays empty"""
    expect_call("sort_register", [[]], [])
```

```python solution
def sort_register(risks):
    ordered = sorted(risks, key=lambda r: (r["likelihood"] * r["impact"], r["impact"]), reverse=True)
    return [r["name"] for r in ordered]
```

```python wrong
# expect: rare disaster
def sort_register(risks):
    ordered = sorted(risks, key=lambda r: r["likelihood"] * r["impact"], reverse=True)
    return [r["name"] for r in ordered]
```
