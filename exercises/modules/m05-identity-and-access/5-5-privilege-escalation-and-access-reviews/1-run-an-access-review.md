---
title: "Exercise: run an access review"
after: "A review that only says yes to everything has not happened."
---
`accounts` is a list of dictionaries: `name`, `role`, `idle_days` (days since last use) and `break_glass` (True for an emergency account). `staff` maps each current person to the set of roles the job needs; leavers are not in it. Write `review(accounts, staff)`, which returns a dictionary from account name to one action.

For an emergency account:

- `"investigate"` if it was used in the last 7 days (`idle_days` under 7), else `"keep"`.

For every other account, the first rule that fits:

- `"remove"`: the name is not in `staff`.
- `"reduce"`: the role is not one the job needs.
- `"ask"`: not used for 90 days or more.
- `"keep"`: otherwise.

```python starter
def review(accounts, staff):
    # rubber stamp: everything is kept
    return {a["name"]: "keep" for a in accounts}
```

```python tests
STAFF = {"alice": {"user"}, "bob": {"user"}, "carol": {"admin", "user"}}

def acc(name, role="user", idle_days=1, break_glass=False):
    return {"name": name, "role": role, "idle_days": idle_days, "break_glass": break_glass}

def test_leaver():
    """Someone who left"""
    expect(review([acc("dave")], STAFF), {"dave": "remove"}, "An account with no current person must be removed.")

def test_creep():
    """More than the job needs"""
    expect(review([acc("bob", "admin")], STAFF), {"bob": "reduce"}, "bob's job does not need admin.")

def test_unused():
    """Not used for a quarter"""
    expect(review([acc("alice", idle_days=90), acc("carol", "admin", 89)], STAFF), {"alice": "ask", "carol": "keep"})

def test_break_glass():
    """An emergency account is quiet, or it is news"""
    expect(review([acc("emergency", "admin", 300, True)], STAFF), {"emergency": "keep"}, "An unused emergency account is normal: don't remove it.")
    expect(review([acc("emergency", "admin", 2, True)], STAFF), {"emergency": "investigate"})
```

```python solution
def review(accounts, staff):
    out = {}
    for a in accounts:
        if a["break_glass"]:
            out[a["name"]] = "investigate" if a["idle_days"] < 7 else "keep"
        elif a["name"] not in staff:
            out[a["name"]] = "remove"
        elif a["role"] not in staff[a["name"]]:
            out[a["name"]] = "reduce"
        elif a["idle_days"] >= 90:
            out[a["name"]] = "ask"
        else:
            out[a["name"]] = "keep"
    return out
```

```python wrong
# expect: An unused emergency account is normal
def review(accounts, staff):
    out = {}
    for a in accounts:
        if a["name"] not in staff:
            out[a["name"]] = "remove"
        elif a["role"] not in staff[a["name"]]:
            out[a["name"]] = "reduce"
        elif a["idle_days"] >= 90:
            out[a["name"]] = "ask"
        else:
            out[a["name"]] = "keep"
    return out
```
