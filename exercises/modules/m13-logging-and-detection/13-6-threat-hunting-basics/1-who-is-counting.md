---
title: "Exercise: who is counting through tickets?"
after: "Count, group and compare with what is usual"
---
Write `hunt(events, limit=3)`. Each event is a dictionary with `who`, `ticket` (a number) and `status` (the HTTP status of the request).

Return one tuple `(who, distinct, refused)` for each account that asked for **more than** `limit` different tickets. `distinct` is how many different ticket numbers it asked for. `refused` is how many of its requests ended with a status of 400 or more. Put the largest `distinct` first; on a tie, sort by name.

```python starter
def hunt(events, limit=3):
    # this version counts requests, not different tickets
    counts = {}
    for e in events:
        counts[e["who"]] = counts.get(e["who"], 0) + 1
    return [(who, n, 0) for who, n in counts.items() if n > limit]
```

```python tests
def _reads(who, *tickets, status=200):
    return [{"who": who, "ticket": t, "status": status} for t in tickets]

def test_counting():
    """One account walks through the numbers"""
    events = _reads("alice", 1, 2) + _reads("alice", 3, 4, 5, 6, status=404) + _reads("bob", 3)
    expect(hunt(events), [("alice", 6, 4)])

def test_same_ticket():
    """Reloading one ticket many times is not counting"""
    expect(hunt(_reads("bob", 3, 3, 3, 3, 3, 3)), [], "Count different ticket numbers, not requests.")

def test_allowed_reads_count():
    """Successful reads count too"""
    expect(hunt(_reads("carol", 1, 2, 3, 4)), [("carol", 4, 0)], "Do not look only at refused requests.")

def test_at_limit():
    """Exactly the limit is not reported"""
    expect(hunt(_reads("dan", 1, 2, 3)), [], "Report only more than the limit.")
    expect(hunt(_reads("dan", 1, 2, 3), limit=2), [("dan", 3, 0)])

def test_order():
    """Largest first, then by name"""
    events = _reads("zoe", 1, 2, 3, 4) + _reads("amy", 1, 2, 3, 4) + _reads("max", 1, 2, 3, 4, 5)
    expect(hunt(events), [("max", 5, 0), ("amy", 4, 0), ("zoe", 4, 0)], "Sort by distinct tickets, largest first, then by name.")
```

```python solution
def hunt(events, limit=3):
    seen, refused = {}, {}
    for e in events:
        seen.setdefault(e["who"], set()).add(e["ticket"])
        refused[e["who"]] = refused.get(e["who"], 0) + (e["status"] >= 400)
    found = [(who, len(tickets), refused[who]) for who, tickets in seen.items() if len(tickets) > limit]
    return sorted(found, key=lambda row: (-row[1], row[0]))
```

```python wrong
# expect: Do not look only at refused requests.
def hunt(events, limit=3):
    seen = {}
    for e in events:
        if e["status"] >= 400:
            seen.setdefault(e["who"], []).append(e["ticket"])
    return sorted(((who, len(set(t)), len(t)) for who, t in seen.items() if len(set(t)) > limit), key=lambda r: (-r[1], r[0]))
```
