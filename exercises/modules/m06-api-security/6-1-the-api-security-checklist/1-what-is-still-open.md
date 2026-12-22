---
title: "Exercise: what is still open?"
after: "A pass without evidence counts as not checked."
---
Write `open_items(rows)`. Each row is a dictionary with `id`, `result` (`"pass"`, `"fail"` or `"not checked"`) and `evidence` (a string). Return a list of the ids that still need work: first every `fail`, then everything not checked, each group in the order the rows came.

A `pass` whose evidence is empty, or only spaces, counts as not checked.

```python starter
def open_items(rows):
    # this version trusts every "pass" and keeps the row order: improve it
    return [row["id"] for row in rows if row["result"] != "pass"]
```

```python tests
def row(i, result, evidence=""):
    return {"id": i, "result": result, "evidence": evidence}

def test_fails_first():
    """Fails come before lines that were not checked"""
    rows = [row("A1", "not checked"), row("B1", "fail", "read ticket 3"), row("C1", "pass", "curl gave 415")]
    expect(open_items(rows), ["B1", "A1"], "List every fail first, then everything not checked.")

def test_pass_needs_evidence():
    """A pass with no evidence is not a pass"""
    rows = [row("A1", "pass", ""), row("A2", "pass", "   "), row("A3", "pass", "curl gave 401")]
    expect(open_items(rows), ["A1", "A2"], "A pass without evidence counts as not checked.")

def test_all_done():
    """Nothing open gives an empty list"""
    expect(open_items([row("A1", "pass", "test_no_token")]), [])
```

```python solution
def open_items(rows):
    fails = [r["id"] for r in rows if r["result"] == "fail"]
    unchecked = [r["id"] for r in rows if r["result"] == "not checked" or (r["result"] == "pass" and not r["evidence"].strip())]
    return fails + unchecked
```

```python wrong
# expect: A pass without evidence
def open_items(rows):
    return [r["id"] for r in rows if r["result"] == "fail"] + [r["id"] for r in rows if r["result"] == "not checked"]
```

```python wrong
# expect: List every fail first
def open_items(rows):
    return [r["id"] for r in rows if r["result"] != "pass" or not r["evidence"].strip()]
```
