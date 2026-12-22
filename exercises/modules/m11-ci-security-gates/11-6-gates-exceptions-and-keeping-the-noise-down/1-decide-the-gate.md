---
title: "Exercise: decide the gate"
after: "The date is what separates an exception from forgetting."
---
Write `decide(findings, exceptions, today)`.

- A finding is a dict: `{"id": "AWS-0107", "path": "main.tf", "severity": "HIGH"}`.
- An exception is a dict: `{"id": ..., "path": ..., "owner": "alice", "expires": "2027-02-01"}`.
- `today` is a date as text in the same `YYYY-MM-DD` form, which sorts correctly as text.

Return a dict with three lists of finding ids, in the order of the findings: `"block"`, `"warn"` and `"excepted"`.

A finding is excepted only when an exception has the same id **and** path, has an owner that is not empty, and `expires` is today or later. Otherwise `MEDIUM` and `LOW` go to `warn`, and everything else goes to `block`, including a severity you do not recognise.

```python starter
def decide(findings, exceptions, today):
    ignored = {e["id"] for e in exceptions}
    result = {"block": [], "warn": [], "excepted": []}
    for f in findings:
        if f["id"] in ignored:
            result["excepted"].append(f["id"])
        elif f["severity"] in ("HIGH", "CRITICAL"):
            result["block"].append(f["id"])
        else:
            result["warn"].append(f["id"])
    return result
```

```python tests
def f(i, severity, path="main.tf"):
    return {"id": i, "path": path, "severity": severity}

def e(i, expires, owner="alice", path="main.tf"):
    return {"id": i, "path": path, "owner": owner, "expires": expires}

def out(block=(), warn=(), excepted=()):
    return {"block": list(block), "warn": list(warn), "excepted": list(excepted)}

def test_severity():
    """HIGH and CRITICAL block, MEDIUM and LOW warn"""
    expect(decide([f("a", "CRITICAL"), f("b", "HIGH"), f("c", "MEDIUM"), f("d", "LOW")], [], "2027-01-01"), out(["a", "b"], ["c", "d"]))

def test_unknown_severity_blocks():
    """An unknown severity blocks"""
    expect(decide([f("a", "UNKNOWN")], [], "2027-01-01"), out(["a"]), "An unrecognised severity must block, not slip through.")

def test_valid_exception():
    """A current exception applies, also on its last day"""
    expect(decide([f("a", "HIGH")], [e("a", "2027-01-01")], "2027-01-01"), out(excepted=["a"]))

def test_expired_exception():
    """An expired exception no longer applies"""
    expect(decide([f("a", "HIGH")], [e("a", "2026-12-31")], "2027-01-01"), out(["a"]), "An expired exception must not hide the finding.")

def test_other_place():
    """An exception is for one path"""
    expect(decide([f("a", "HIGH", "other.tf")], [e("a", "2027-06-01")], "2027-01-01"), out(["a"]), "The exception names another path.")

def test_no_owner():
    """An exception without an owner does not count"""
    expect(decide([f("a", "HIGH")], [e("a", "2027-06-01", owner="")], "2027-01-01"), out(["a"]), "An exception with no owner must not count.")
```

```python solution
def decide(findings, exceptions, today):
    result = {"block": [], "warn": [], "excepted": []}
    for f in findings:
        covered = any(
            e["id"] == f["id"] and e["path"] == f["path"] and e.get("owner") and e["expires"] >= today
            for e in exceptions
        )
        if covered:
            result["excepted"].append(f["id"])
        elif f["severity"] in ("MEDIUM", "LOW"):
            result["warn"].append(f["id"])
        else:
            result["block"].append(f["id"])
    return result
```

```python wrong
# expect: An expired exception must not hide the finding
def decide(findings, exceptions, today):
    result = {"block": [], "warn": [], "excepted": []}
    for f in findings:
        if any(e["id"] == f["id"] and e["path"] == f["path"] and e["owner"] for e in exceptions):
            result["excepted"].append(f["id"])
        elif f["severity"] in ("MEDIUM", "LOW"):
            result["warn"].append(f["id"])
        else:
            result["block"].append(f["id"])
    return result
```

```python wrong
# expect: An unrecognised severity must block
def decide(findings, exceptions, today):
    result = {"block": [], "warn": [], "excepted": []}
    for f in findings:
        if any(e["id"] == f["id"] and e["path"] == f["path"] and e["owner"] and e["expires"] >= today for e in exceptions):
            result["excepted"].append(f["id"])
        elif f["severity"] in ("HIGH", "CRITICAL"):
            result["block"].append(f["id"])
        else:
            result["warn"].append(f["id"])
    return result
```
