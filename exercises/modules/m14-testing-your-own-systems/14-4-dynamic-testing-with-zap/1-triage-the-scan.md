---
title: "Exercise: triage a scan report"
after: "A warning is a lead, not a verdict."
---
Write `to_fix(alerts, accepted, today)`. Each alert is a dictionary with `rule` (a number), `risk` (`"High"`, `"Medium"`, `"Low"` or `"Info"`) and `count`. `accepted` maps a rule number to the last day its exception is valid, as text such as `"2027-03-31"`. `today` is text in the same form.

Return the rule numbers that need work: every alert without a valid exception, ordered by risk (High first), then by count (larger first). `"Info"` alerts are left out. An exception is still valid on its last day.

The data below is made up: the rule numbers and risks are samples.

```python starter
def to_fix(alerts, accepted, today):
    # this version ignores the expiry date and the order: fix it
    return [a["rule"] for a in alerts if a["rule"] not in accepted]
```

```python tests
ALERTS = [
    {"rule": 10, "risk": "Low", "count": 4},
    {"rule": 20, "risk": "Medium", "count": 1},
    {"rule": 30, "risk": "Info", "count": 9},
    {"rule": 40, "risk": "Low", "count": 7},
    {"rule": 50, "risk": "High", "count": 1},
]

def test_order():
    """High first, then by count; Info left out"""
    expect(to_fix(ALERTS, {}, "2026-12-22"), [50, 20, 40, 10], "Order by risk, then count, and leave out Info.")

def test_exception():
    """A valid exception hides the rule, also on its last day"""
    expect(to_fix(ALERTS, {20: "2026-12-22", 40: "2027-01-31"}, "2026-12-22"), [50, 10], "An exception is valid up to and including its last day.")

def test_expired():
    """An expired exception comes back"""
    expect(to_fix(ALERTS, {50: "2026-12-21"}, "2026-12-22"), [50, 20, 40, 10], "An expired exception no longer hides the finding.")
```

```python solution
RANK = {"High": 0, "Medium": 1, "Low": 2}

def to_fix(alerts, accepted, today):
    open_ = [a for a in alerts if a["risk"] in RANK and accepted.get(a["rule"], "") < today]
    return [a["rule"] for a in sorted(open_, key=lambda a: (RANK[a["risk"]], -a["count"]))]
```

```python wrong
# expect: An expired exception no longer hides
RANK = {"High": 0, "Medium": 1, "Low": 2}

def to_fix(alerts, accepted, today):
    open_ = [a for a in alerts if a["risk"] in RANK and a["rule"] not in accepted]
    return [a["rule"] for a in sorted(open_, key=lambda a: (RANK[a["risk"]], -a["count"]))]
```
