---
title: "Exercise: pick a version that has waited long enough"
after: "A waiting period delays good fixes too, so let security updates skip it."
---
Write `newest_allowed(releases, today, wait_days)`. `releases` is a list of dictionaries like `{"version": "4.18.1", "date": "2026-04-01", "bad": False}`. Return the highest version number that is not marked bad and was released at least `wait_days` days before `today`, or `None` if there is none. Compare versions as numbers, part by part: `10.0.0` is higher than `9.0.0`.

```python starter
from datetime import date

def newest_allowed(releases, today, wait_days):
    # this version ignores the waiting period and the bad flag, and compares text
    return max((r["version"] for r in releases), default=None)
```

```python tests
LODASH = [
    {"version": "4.17.21", "date": "2021-02-20", "bad": False},
    {"version": "4.17.23", "date": "2026-01-21", "bad": False},
    {"version": "4.18.0", "date": "2026-03-31", "bad": True},
    {"version": "4.18.1", "date": "2026-04-01", "bad": False},
]
PYYAML = [
    {"version": "6.0.3", "date": "2025-09-25", "bad": False},
    {"version": "6.0.5", "date": "2026-12-15", "bad": False},
]

def test_waiting():
    """A release one week old waits its turn"""
    expect_call("newest_allowed", [PYYAML, "2026-12-22", 14], "6.0.3")
    expect_call("newest_allowed", [PYYAML, "2026-12-22", 7], "6.0.5")

def test_bad_release():
    """A release marked bad is skipped"""
    expect_call("newest_allowed", [LODASH, "2026-04-20", 20], "4.17.23")

def test_numbers_not_text():
    """10.0.0 is higher than 9.0.0"""
    both = [{"version": "9.0.0", "date": "2026-01-01", "bad": False}, {"version": "10.0.0", "date": "2026-02-01", "bad": False}]
    expect_call("newest_allowed", [both, "2026-12-22", 14], "10.0.0")

def test_nothing_allowed():
    """Nothing old enough gives None"""
    expect_call("newest_allowed", [PYYAML, "2025-10-01", 14], None)
```

```python solution
from datetime import date

def newest_allowed(releases, today, wait_days):
    now = date.fromisoformat(today)
    ok = [r["version"] for r in releases
          if not r["bad"] and (now - date.fromisoformat(r["date"])).days >= wait_days]
    return max(ok, key=lambda v: [int(p) for p in v.split(".")], default=None)
```

```python wrong
# expect: 10.0.0
from datetime import date

def newest_allowed(releases, today, wait_days):
    now = date.fromisoformat(today)
    ok = [r["version"] for r in releases
          if not r["bad"] and (now - date.fromisoformat(r["date"])).days >= wait_days]
    return max(ok, default=None)
```

```python wrong
# expect: 4.18
from datetime import date

def newest_allowed(releases, today, wait_days):
    now = date.fromisoformat(today)
    ok = [r["version"] for r in releases if (now - date.fromisoformat(r["date"])).days >= wait_days]
    return max(ok, key=lambda v: [int(p) for p in v.split(".")], default=None)
```
