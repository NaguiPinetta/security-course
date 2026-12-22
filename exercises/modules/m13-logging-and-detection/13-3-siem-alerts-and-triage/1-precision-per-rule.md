---
title: "Exercise: precision per rule"
after: "Your verdicts give you that number per rule."
---
Write `rule_report(alerts)`. Each alert is a dictionary with `rule` (a name) and `verdict`: `"true"` (real), `"false"` (false positive) or `None` (nobody looked yet).

Return a dictionary with one entry per rule: `{"fired": n, "reviewed": n, "precision": p}`. `precision` is real alerts divided by reviewed alerts. When nothing was reviewed it is `None`, not 0: an unread alert is not a false positive.

```python starter
def rule_report(alerts):
    report = {}
    for alert in alerts:
        row = report.setdefault(alert["rule"], {"fired": 0, "real": 0})
        row["fired"] += 1
        row["real"] += alert["verdict"] == "true"
    return {rule: {"fired": r["fired"], "reviewed": r["fired"], "precision": r["real"] / r["fired"]}
            for rule, r in report.items()}
```

```python tests
def _alerts(rule, *verdicts):
    return [{"rule": rule, "verdict": v} for v in verdicts]

def test_all_reviewed():
    """Four alerts, one real"""
    expect(rule_report(_alerts("guessing", "true", "false", "false", "false")), {"guessing": {"fired": 4, "reviewed": 4, "precision": 0.25}})

def test_unreviewed():
    """Unread alerts do not count against precision"""
    expect(rule_report(_alerts("canary", "true", None, None)), {"canary": {"fired": 3, "reviewed": 1, "precision": 1.0}}, "Divide by the reviewed alerts, not by all that fired.")

def test_nobody_looked():
    """No verdicts means no precision"""
    expect(rule_report(_alerts("odd-hours", None, None)), {"odd-hours": {"fired": 2, "reviewed": 0, "precision": None}}, "With nothing reviewed, precision is None.")

def test_two_rules_and_empty():
    """Rules are counted apart; no alerts gives an empty report"""
    got = rule_report(_alerts("a", "true") + _alerts("b", "false") + _alerts("a", "false"))
    expect(got, {"a": {"fired": 2, "reviewed": 2, "precision": 0.5}, "b": {"fired": 1, "reviewed": 1, "precision": 0.0}})
    expect(rule_report([]), {})
```

```python solution
def rule_report(alerts):
    report = {}
    for alert in alerts:
        row = report.setdefault(alert["rule"], {"fired": 0, "reviewed": 0, "real": 0})
        row["fired"] += 1
        if alert["verdict"] is not None:
            row["reviewed"] += 1
            row["real"] += alert["verdict"] == "true"
    return {rule: {"fired": r["fired"], "reviewed": r["reviewed"],
                   "precision": r["real"] / r["reviewed"] if r["reviewed"] else None}
            for rule, r in report.items()}
```

```python wrong
# expect: With nothing reviewed, precision is None.
def rule_report(alerts):
    report = {}
    for alert in alerts:
        row = report.setdefault(alert["rule"], {"fired": 0, "reviewed": 0, "real": 0})
        row["fired"] += 1
        if alert["verdict"] is not None:
            row["reviewed"] += 1
            row["real"] += alert["verdict"] == "true"
    return {rule: {"fired": r["fired"], "reviewed": r["reviewed"],
                   "precision": r["real"] / r["reviewed"] if r["reviewed"] else 0.0}
            for rule, r in report.items()}
```
