---
title: "Exercise: find the dangling records"
after: "When you add one, claim it at the provider first, then add the record."
---
You have your zone and a list of the outside names you still hold. Write `dangling(records, held)`:

- `records` is a list of `(name, type, value)` tuples.
- `held` is a set of target names that you still hold at a provider.

A `CNAME` is **dangling** when its target is neither in `held` nor a name that has a record in your zone. A `CNAME` that points to another `CNAME` in your zone is dangling if the end of the chain is. Return the dangling names, sorted. Other record types are never reported.

```python starter
def dangling(records, held):
    # this looks only one step: it misses chains and flags aliases inside your own zone
    return sorted(name for name, kind, value in records if kind == "CNAME" and value not in held)
```

```python tests
ZONE = [
    ("www.example.com", "CNAME", "example-web.hosting.example.net"),
    ("status.example.com", "CNAME", "old-status.hosting.example.net"),
    ("docs.example.com", "CNAME", "www.example.com"),
    ("help.example.com", "CNAME", "status.example.com"),
    ("example.com", "A", "192.0.2.10"),
    ("shop.example.com", "CNAME", "example.com"),
]
HELD = {"example-web.hosting.example.net"}

def test_direct():
    """A target you no longer hold is dangling"""
    expect("status.example.com" in dangling(ZONE, HELD), True, "status.example.com points at a name you gave up.")

def test_chain():
    """A chain ending at a lost target is dangling; a chain ending at a held one is not"""
    expect_call("dangling", [ZONE, HELD], ["help.example.com", "status.example.com"])

def test_nothing_held():
    """Without the hosting account, everything pointing at it dangles"""
    expect_call("dangling", [ZONE, set()], ["docs.example.com", "help.example.com", "status.example.com", "www.example.com"])

def test_loop():
    """Two aliases pointing at each other lead nowhere, and your code must finish"""
    loop = [("a.example.com", "CNAME", "b.example.com"), ("b.example.com", "CNAME", "a.example.com")]
    expect_call("dangling", [loop, set()], ["a.example.com", "b.example.com"])
```

```python solution
def dangling(records, held):
    aliases = {name: value for name, kind, value in records if kind == "CNAME"}
    addresses = {name for name, kind, value in records if kind in ("A", "AAAA")}

    def leads_somewhere(target):
        seen = set()
        while target in aliases and target not in seen:
            seen.add(target)
            target = aliases[target]
        return target in held or target in addresses

    return sorted(name for name, target in aliases.items() if not leads_somewhere(target))
```

```python wrong
# expect: help.example.com
def dangling(records, held):
    names = {name for name, kind, value in records}
    return sorted(name for name, kind, value in records if kind == "CNAME" and value not in held and value not in names)
```
