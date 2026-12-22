---
title: "Exercise: precision and recall"
after: "No setting is right for everything."
---
Write two functions. Both take two **sets** of event numbers: `flagged` (the alarm sounded) and `real` (there really was a problem).

- `precision(flagged, real)`: of the flagged events, the share that were real.
- `recall(flagged, real)`: of the real problems, the share that was flagged.

Return a number from 0 to 1. When there is nothing to divide by, return `None`: "no alarms" is not a perfect score, it is no information.

```python starter
def precision(flagged, real):
    return len(flagged & real) / len(real)

def recall(flagged, real):
    return len(flagged & real) / len(flagged)
```

```python tests
def test_precision():
    """5 of 20 alarms were real"""
    expect(precision(set(range(20)), set(range(5))), 0.25, "Divide by the number of alarms.")

def test_recall():
    """2 of 4 real problems were flagged"""
    expect(recall({1, 2, 3}, {2, 3, 8, 9}), 0.5, "Divide by the number of real problems.")

def test_rare_events():
    """The example of the lesson: 9 real alarms and 100 false ones"""
    p = precision(set(range(109)), set(range(9)) | {500})
    if not 0.08 < p < 0.09:
        raise Fail(f"Precision should be a little over 8 percent, you got {p}.")

def test_no_alarms():
    """No alarms: precision is unknown"""
    expect(precision(set(), {1, 2}), None, "Nothing was flagged, so there is nothing to judge.")

def test_no_problems():
    """No real problems: recall is unknown"""
    expect(recall({1}, set()), None, "There was nothing to catch.")
```

```python solution
def precision(flagged, real):
    return len(flagged & real) / len(flagged) if flagged else None

def recall(flagged, real):
    return len(flagged & real) / len(real) if real else None
```

```python wrong
# expect: Nothing was flagged
def precision(flagged, real):
    return len(flagged & real) / len(flagged) if flagged else 1.0

def recall(flagged, real):
    return len(flagged & real) / len(real) if real else None
```
