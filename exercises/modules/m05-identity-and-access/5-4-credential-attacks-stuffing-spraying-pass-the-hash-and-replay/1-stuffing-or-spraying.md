---
title: "Exercise: tell stuffing from spraying"
after: "Treat the label as a first guess that a person confirms."
---
`events` is a list of sign-in attempts from **one source** in a short window. Each is a dictionary: `account` (the name typed), `ok` (did it succeed), `exists` (is there such an account). Write `classify(events)`, which returns a pair `(label, reset)`.

Count the **failed** attempts. The thresholds are sample numbers for this exercise:

- `"brute force"`: some account has 10 or more failures.
- otherwise, if 10 or more different accounts have failures and none has more than 3: `"stuffing"` when at least half of those accounts don't exist, else `"spraying"`.
- otherwise `"quiet"`.

`reset` is the sorted list of accounts that **succeeded** from this source, when the label is not `"quiet"`. Those are the ones to lock and reset. For a quiet source it is empty.

```python starter
def classify(events):
    failures = [e for e in events if not e["ok"]]
    if len(failures) >= 10:
        return ("brute force", [])
    return ("quiet", [])
```

```python tests
def fail(account, exists=True):
    return {"account": account, "ok": False, "exists": exists}

def win(account):
    return {"account": account, "ok": True, "exists": True}

def test_brute_force():
    """Many tries on one account"""
    expect(classify([fail("alice")] * 12), ("brute force", []))

def test_spraying():
    """A few tries on many real accounts"""
    expect(classify([fail(f"user{i}") for i in range(20)]), ("spraying", []), "Many real accounts with one try each is spraying.")

def test_stuffing():
    """Many names that don't exist here"""
    events = [fail(f"user{i}", exists=i < 5) for i in range(20)]
    expect(classify(events), ("stuffing", []), "Mostly unknown account names points to a list from somewhere else: stuffing.")

def test_success_is_the_alarm():
    """Accounts that got in are listed for reset"""
    events = [fail(f"user{i}") for i in range(15)] + [win("user7"), win("user2")]
    expect(classify(events), ("spraying", ["user2", "user7"]), "List the accounts that succeeded from an attacking source.")

def test_quiet():
    """One person mistyping is quiet"""
    expect(classify([fail("alice"), fail("alice"), win("alice")]), ("quiet", []))
```

```python solution
from collections import Counter

def classify(events):
    failed = Counter(e["account"] for e in events if not e["ok"])
    known = {e["account"] for e in events if e["exists"]}
    if failed and max(failed.values()) >= 10:
        label = "brute force"
    elif len(failed) >= 10 and max(failed.values()) <= 3:
        unknown = sum(1 for a in failed if a not in known)
        label = "stuffing" if unknown * 2 >= len(failed) else "spraying"
    else:
        label = "quiet"
    reset = sorted({e["account"] for e in events if e["ok"]}) if label != "quiet" else []
    return (label, reset)
```

```python wrong
# expect: List the accounts that succeeded
from collections import Counter

def classify(events):
    failed = Counter(e["account"] for e in events if not e["ok"])
    known = {e["account"] for e in events if e["exists"]}
    if failed and max(failed.values()) >= 10:
        label = "brute force"
    elif len(failed) >= 10 and max(failed.values()) <= 3:
        unknown = sum(1 for a in failed if a not in known)
        label = "stuffing" if unknown * 2 >= len(failed) else "spraying"
    else:
        label = "quiet"
    return (label, [])
```
