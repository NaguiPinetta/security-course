---
title: "Exercise: find what is overdue"
after: "You write the function that finds the overdue jobs, including the one that was never done."
---
Write `overdue(jobs, today)`. Each job is `(name, owner, every_days, last_done)`. Return `(name, owner, days_late)` for each job that is late. A job that was never done has `last_done` `None`: give it `None` days and put it first. Then the most overdue.

```python starter
from datetime import date

def overdue(jobs, today):
    """jobs: list of (name, owner, every_days, last_done), last_done is a date or None.
    Return a list of (name, owner, days_late). A job that was never done has days_late None
    and comes first. Then the most overdue. A job due today is not late yet."""
    late = []
    for name, owner, every, last in jobs:
        pass  # your code
    return late
```

```python tests
from datetime import date

TODAY = date(2026, 12, 22)
JOBS = [
    ("Look at new scan findings", "bob", 7, date(2026, 12, 18)),
    ("Review who has access", "alice", 90, date(2026, 8, 30)),
    ("Restore a backup", "carol", 90, None),
    ("Tabletop exercise", "alice", 365, date(2026, 12, 10)),
]

def test_never_done():
    """A job that was never done is on the list"""
    got = overdue(JOBS, TODAY)
    if "Restore a backup" not in [j[0] for j in got or []]:
        raise Fail("The restore was never done, so it is overdue. A missing date must not hide a job.")

def test_page():
    """The two overdue jobs of the page, the never-done one first"""
    expect(overdue(JOBS, TODAY), [("Restore a backup", "carol", None), ("Review who has access", "alice", 24)])

def test_due_today():
    """A job due exactly today is not late yet"""
    expect(overdue([("Scan", "bob", 7, date(2026, 12, 15))], TODAY), [], "Seven days ago with a limit of seven days is due today, not late.")

def test_order():
    """The most overdue job comes before the others"""
    jobs = [("a", "bob", 7, date(2026, 12, 10)), ("b", "bob", 7, date(2026, 11, 1))]
    expect([j[0] for j in overdue(jobs, TODAY)], ["b", "a"], "Sort by days late, largest first.")
```

```python solution
from datetime import date

def overdue(jobs, today):
    late = []
    for name, owner, every, last in jobs:
        if last is None:
            late.append((name, owner, None))
        else:
            days = (today - last).days - every
            if days > 0:
                late.append((name, owner, days))
    return sorted(late, key=lambda j: (j[2] is not None, -(j[2] or 0)))
```

```python wrong
# expect: A missing date must not hide a job
from datetime import date

def overdue(jobs, today):
    late = []
    for name, owner, every, last in jobs:
        if last is not None:
            days = (today - last).days - every
            if days > 0:
                late.append((name, owner, days))
    return sorted(late, key=lambda j: (j[2] is not None, -(j[2] or 0)))
```

```python wrong
# expect: is due today, not late
from datetime import date

def overdue(jobs, today):
    late = []
    for name, owner, every, last in jobs:
        if last is None:
            late.append((name, owner, None))
        else:
            days = (today - last).days - every
            if days >= 0:
                late.append((name, owner, days))
    return sorted(late, key=lambda j: (j[2] is not None, -(j[2] or 0)))
```
