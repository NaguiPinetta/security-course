---
title: "Exercise: is this session still good?"
after: "Pick both numbers from how much harm a stolen session could do."
---
Write `session_status(sess, current_version, now)`. `sess` is a dictionary with `version`, `signed_in` and `last_seen` (times in seconds). It returns one of four words, checked in this order:

- `"revoked"`: the session's `version` is not `current_version`.
- `"expired"`: 24 hours or more have passed since `signed_in` (the absolute lifetime).
- `"idle"`: 1 hour or more has passed since `last_seen` (the idle lifetime).
- `"ok"`: otherwise.

```python starter
HOUR = 3600

def session_status(sess, current_version, now):
    # activity keeps this one alive for ever: fix it
    if now - sess["last_seen"] > HOUR:
        return "idle"
    return "ok"
```

```python tests
def s(version=3, signed_in=0, last_seen=0):
    return {"version": version, "signed_in": signed_in, "last_seen": last_seen}

def test_ok():
    """A fresh session is fine"""
    expect_call("session_status", [s(last_seen=100), 3, 200], "ok")

def test_revoked():
    """Signed out elsewhere"""
    expect(session_status(s(version=2), 3, 10), "revoked", "A session with an old version was signed out: it is revoked.")

def test_idle():
    """One hour without a request"""
    expect(session_status(s(last_seen=0), 3, 3599), "ok")
    expect(session_status(s(last_seen=0), 3, 3600), "idle")

def test_absolute():
    """Busy sessions end too"""
    expect(session_status(s(signed_in=0, last_seen=86390), 3, 86400), "expired", "Activity must not extend the absolute lifetime.")
```

```python solution
HOUR = 3600

def session_status(sess, current_version, now):
    if sess["version"] != current_version:
        return "revoked"
    if now - sess["signed_in"] >= 24 * HOUR:
        return "expired"
    if now - sess["last_seen"] >= HOUR:
        return "idle"
    return "ok"
```

```python wrong
# expect: Activity must not extend the absolute lifetime
HOUR = 3600

def session_status(sess, current_version, now):
    if sess["version"] != current_version:
        return "revoked"
    if now - sess["last_seen"] >= HOUR:
        return "idle"
    return "ok"
```
