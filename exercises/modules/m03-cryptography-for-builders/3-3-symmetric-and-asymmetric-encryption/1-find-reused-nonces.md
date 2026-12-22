---
title: "Exercise: find reused nonces"
after: "never encrypt two messages with the same key and the same nonce."
---
A service stores, for each encrypted record, its `id`, the `key_id` of the key used and the `nonce` (as hex text). Write `reused(records)`: return the sorted list of ids of **every** record whose pair of key and nonce also appears on another record.

The same nonce under a different key is fine.

```python starter
def reused(records):
    # reports nothing yet
    return []
```

```python tests
def rec(i, key, nonce):
    return {"id": i, "key_id": key, "nonce": nonce}

def test_clean():
    """Different nonces are fine"""
    expect_call("reused", [[rec(1, "k1", "00"), rec(2, "k1", "01")]], [])

def test_reuse():
    """Every record in a reused pair is reported"""
    data = [rec(3, "k1", "0a"), rec(1, "k1", "0b"), rec(2, "k1", "0a")]
    expect_call("reused", [data], [2, 3], "Report all records that share a key and nonce, the first one too.")

def test_other_key():
    """The same nonce under different keys is allowed"""
    expect_call("reused", [[rec(1, "k1", "00"), rec(2, "k2", "00")]], [], "A nonce only clashes under the same key: different keys are fine.")

def test_three():
    """Three of a kind"""
    expect_call("reused", [[rec(i, "k", "ff") for i in (5, 4, 6)]], [4, 5, 6])
```

```python solution
def reused(records):
    groups = {}
    for r in records:
        groups.setdefault((r["key_id"], r["nonce"]), []).append(r["id"])
    return sorted(i for ids in groups.values() if len(ids) > 1 for i in ids)
```

```python wrong
# expect: different keys are fine
def reused(records):
    groups = {}
    for r in records:
        groups.setdefault(r["nonce"], []).append(r["id"])
    return sorted(i for ids in groups.values() if len(ids) > 1 for i in ids)
```

```python wrong
# expect: the first one too
def reused(records):
    seen, out = set(), []
    for r in records:
        pair = (r["key_id"], r["nonce"])
        if pair in seen:
            out.append(r["id"])
        seen.add(pair)
    return sorted(out)
```
