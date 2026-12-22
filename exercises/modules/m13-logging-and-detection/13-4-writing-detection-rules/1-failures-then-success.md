---
title: "Exercise: failures, then a success"
after: "A **sliding window** looks back from each new event"
---
Write `detect(events, threshold=5, window=600, allow=())`.

Each event is a dictionary with `time` (like `"2026-12-22T22:15:11Z"`), `event`, `who` and `source`. Go through the events in time order. When an account has a `login.success` and at least `threshold` `login.failure` events in the `window` seconds before it, add an alert: `{"who": ..., "source": ..., "failures": n, "time": ...}`, using the success's source and time.

- Count each account on its own.
- A success ends the run: failures before it are not counted again.
- No alert if the success comes from a source in `allow`.
- Events may arrive out of order. Other event types are ignored.

```python starter
from datetime import datetime

def detect(events, threshold=5, window=600, allow=()):
    # this version counts every failure ever seen: add the window, the reset and the exceptions
    alerts, failures = [], {}
    for e in events:
        if e["event"] == "login.failure":
            failures[e["who"]] = failures.get(e["who"], 0) + 1
        elif e["event"] == "login.success" and failures.get(e["who"], 0) >= threshold:
            alerts.append({"who": e["who"], "source": e["source"], "failures": failures[e["who"]], "time": e["time"]})
    return alerts
```

```python tests
def _e(minute, event, who="bob", source="203.0.113.7", second=0):
    return {"time": f"2026-12-22T22:{minute:02d}:{second:02d}Z", "event": "login." + event, "who": who, "source": source}

def _fails(*minutes, **kw):
    return [_e(m, "failure", **kw) for m in minutes]

def test_bad_sample():
    """Five failures then a success raise one alert"""
    events = _fails(0, 1, 2, 3, 4) + [_e(5, "success")]
    expect(detect(events), [{"who": "bob", "source": "203.0.113.7", "failures": 5, "time": "2026-12-22T22:05:00Z"}])

def test_good_sample():
    """A person who mistypes twice is not flagged"""
    expect(detect(_fails(0, 1) + [_e(2, "success")]), [])

def test_window():
    """Old failures fall out of the window"""
    events = _fails(0, 1, 2, 3) + _fails(20) + [_e(21, "success")]
    expect(detect(events), [], "Count only the failures in the window before the success.")

def test_accounts_apart():
    """Failures on other accounts do not add up"""
    events = _fails(0, 1, 2) + _fails(0, 1, 2, who="alice") + [_e(3, "success")]
    expect(detect(events), [], "Count each account on its own.")

def test_reset():
    """A success ends the run"""
    events = _fails(0, 1, 2) + [_e(3, "success"), _e(4, "success")]
    expect(len(detect(events, threshold=3)), 1, "After a success, start counting again.")

def test_order_and_allow():
    """Out of order events, and an allowed source"""
    events = [_e(5, "success")] + _fails(4, 2, 0, 1, 3)
    expect(len(detect(events)), 1, "Sort the events by time first.")
    expect(detect(events, allow=("203.0.113.7",)), [], "A source in allow raises no alert.")
```

```python solution
from datetime import datetime

def detect(events, threshold=5, window=600, allow=()):
    alerts, failures = [], {}
    for e in sorted(events, key=lambda e: e["time"]):
        now = datetime.fromisoformat(e["time"])
        if e["event"] == "login.failure":
            failures.setdefault(e["who"], []).append(now)
        elif e["event"] == "login.success":
            recent = [t for t in failures.pop(e["who"], []) if (now - t).total_seconds() <= window]
            if len(recent) >= threshold and e["source"] not in allow:
                alerts.append({"who": e["who"], "source": e["source"], "failures": len(recent), "time": e["time"]})
    return alerts
```

```python wrong
# expect: After a success, start counting again.
from datetime import datetime

def detect(events, threshold=5, window=600, allow=()):
    alerts, failures = [], {}
    for e in sorted(events, key=lambda e: e["time"]):
        now = datetime.fromisoformat(e["time"])
        if e["event"] == "login.failure":
            failures.setdefault(e["who"], []).append(now)
        elif e["event"] == "login.success":
            recent = [t for t in failures.get(e["who"], []) if (now - t).total_seconds() <= window]
            if len(recent) >= threshold and e["source"] not in allow:
                alerts.append({"who": e["who"], "source": e["source"], "failures": len(recent), "time": e["time"]})
    return alerts
```

```python wrong
# expect: Count only the failures in the window
def detect(events, threshold=5, window=600, allow=()):
    alerts, failures = [], {}
    for e in sorted(events, key=lambda e: e["time"]):
        if e["event"] == "login.failure":
            failures[e["who"]] = failures.get(e["who"], 0) + 1
        elif e["event"] == "login.success":
            n = failures.pop(e["who"], 0)
            if n >= threshold and e["source"] not in allow:
                alerts.append({"who": e["who"], "source": e["source"], "failures": n, "time": e["time"]})
    return alerts
```
