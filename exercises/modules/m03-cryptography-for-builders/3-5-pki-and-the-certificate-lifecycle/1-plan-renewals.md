---
title: "Exercise: plan certificate renewals"
after: "The message is plain: renewing by hand is ending."
---
Write two functions. Dates are text like `"2026-12-22"`; `datetime.date.fromisoformat` reads them.

`max_days(issued)` returns the maximum lifetime in days for a public TLS certificate issued on that date, using the table above.

`action(not_before, not_after, today)` returns `"expired"` if `today` is after `not_after`, `"renew"` if no more than one third of the certificate's lifetime remains, and `"ok"` otherwise. (One third is a common rule of thumb, not a standard.)

```python starter
from datetime import date

def max_days(issued):
    return 398

def action(not_before, not_after, today):
    return "ok"
```

```python tests
def test_limits():
    """The lifetime limit depends on the issue date"""
    for issued, days in [("2026-03-14", 398), ("2026-03-15", 200), ("2027-03-14", 200), ("2027-03-15", 100), ("2029-03-14", 100), ("2029-03-15", 47)]:
        expect_call("max_days", [issued], days)

def test_ok():
    """A fresh certificate needs nothing"""
    expect_call("action", ["2026-12-01", "2027-03-01", "2026-12-22"], "ok")

def test_renew():
    """One third or less remaining means renew"""
    expect_call("action", ["2026-01-01", "2026-04-01", "2026-03-02"], "renew")
    expect_call("action", ["2026-01-01", "2026-01-31", "2026-01-21"], "renew", "Exactly one third left counts as renew.")

def test_expired():
    """A past certificate is expired, the last day is not"""
    expect_call("action", ["2026-01-01", "2026-04-01", "2026-04-02"], "expired")
    expect_call("action", ["2026-01-01", "2026-04-01", "2026-04-01"], "renew", "On the last day it has not expired yet.")

def test_long_lived():
    """The rule follows the lifetime, not a fixed number of days"""
    expect_call("action", ["2026-01-01", "2026-07-01", "2026-05-15"], "renew", "Compare the remaining days with a third of the whole lifetime.")
```

```python solution
from datetime import date

def max_days(issued):
    d = date.fromisoformat(issued)
    if d >= date(2029, 3, 15):
        return 47
    if d >= date(2027, 3, 15):
        return 100
    if d >= date(2026, 3, 15):
        return 200
    return 398

def action(not_before, not_after, today):
    start, end, now = (date.fromisoformat(x) for x in (not_before, not_after, today))
    if now > end:
        return "expired"
    return "renew" if (end - now).days * 3 <= (end - start).days else "ok"
```

```python wrong
# expect: a third of the whole lifetime
from datetime import date

def max_days(issued):
    d = date.fromisoformat(issued)
    return 47 if d >= date(2029, 3, 15) else 100 if d >= date(2027, 3, 15) else 200 if d >= date(2026, 3, 15) else 398

def action(not_before, not_after, today):
    end, now = date.fromisoformat(not_after), date.fromisoformat(today)
    if now > end:
        return "expired"
    return "renew" if (end - now).days <= 30 else "ok"
```
