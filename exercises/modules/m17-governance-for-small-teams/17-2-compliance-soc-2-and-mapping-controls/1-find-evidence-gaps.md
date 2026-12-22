---
title: "Exercise: does the evidence cover the period?"
after: "You write the function that says whether evidence covers a period."
---
Write `coverage(dates, start, end, max_gap)`. All dates are text like `"2026-03-31"`, and `max_gap` is a number of days.

- Return `"missing"` if no date falls between `start` and `end`, both included.
- Return `"gap"` if more than `max_gap` days pass without evidence: from `start` to the first date, between two dates, or from the last date to `end`.
- Otherwise return `"ok"`.

`date.fromisoformat(text)` turns text into a date, and `(b - a).days` counts the days between two dates. The dates may come in any order.

```python starter
from datetime import date

def coverage(dates, start, end, max_gap):
    # this only checks that something exists
    if dates:
        return "ok"
    return "missing"
```

```python tests
WEEKLY = ["2026-01-05", "2026-01-12", "2026-01-19", "2026-01-26"]

def test_ok():
    """Weekly evidence covers January"""
    expect(coverage(WEEKLY, "2026-01-01", "2026-01-31", 7), "ok")

def test_missing():
    """Evidence from another period does not count"""
    expect(coverage(["2025-12-30"], "2026-01-01", "2026-01-31", 7), "missing", "Only dates inside the period count.")

def test_middle():
    """A long silence in the middle"""
    expect(coverage(["2026-01-05", "2026-01-26"], "2026-01-01", "2026-01-31", 7), "gap", "Check the days between two dates.")

def test_ends():
    """A silence at the start or the end"""
    expect(coverage(WEEKLY[:2], "2026-01-01", "2026-01-31", 7), "gap", "Check from the last date to the end.")
    expect(coverage(WEEKLY[2:], "2026-01-01", "2026-01-31", 7), "gap", "Check from the start to the first date.")

def test_order():
    """The order of the dates does not matter"""
    expect(coverage(list(reversed(WEEKLY)), "2026-01-01", "2026-01-31", 7), "ok")
```

```python solution
from datetime import date

def coverage(dates, start, end, max_gap):
    first, last = date.fromisoformat(start), date.fromisoformat(end)
    inside = sorted(d for d in map(date.fromisoformat, dates) if first <= d <= last)
    if not inside:
        return "missing"
    points = [first, *inside, last]
    if any((b - a).days > max_gap for a, b in zip(points, points[1:])):
        return "gap"
    return "ok"
```

```python wrong
# expect: Check from the last date to the end
from datetime import date

def coverage(dates, start, end, max_gap):
    first, last = date.fromisoformat(start), date.fromisoformat(end)
    inside = sorted(d for d in map(date.fromisoformat, dates) if first <= d <= last)
    if not inside:
        return "missing"
    points = [first, *inside]
    if any((b - a).days > max_gap for a, b in zip(points, points[1:])):
        return "gap"
    return "ok"
```
