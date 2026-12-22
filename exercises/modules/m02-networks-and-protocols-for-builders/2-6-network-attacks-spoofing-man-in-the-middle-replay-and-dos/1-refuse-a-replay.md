---
title: "Exercise: refuse the replay"
after: "Two identical comments are harmless here. Two identical refunds would not be."
---
A sender signs `"timestamp.nonce.body"` with a shared key (HMAC-SHA256, hex). The helper `sign` is given. Write `accept(key, seen, message, now)`:

- `message` is a dictionary with `timestamp` (whole seconds), `nonce`, `body` and `signature`.
- `seen` is a dictionary from nonce to timestamp that you keep up to date.
- Return `"bad signature"`, `"stale"` (more than 300 seconds from `now`, older or newer), `"replay"` (nonce already seen) or `"ok"`, checked in that order.

Only remember the nonce of a message you accept. Compare signatures with `hmac.compare_digest`.

```python starter
import hashlib
import hmac

def sign(key, timestamp, nonce, body):
    return hmac.new(key, f"{timestamp}.{nonce}.{body}".encode(), hashlib.sha256).hexdigest()

def accept(key, seen, message, now):
    # checks the signature only, so a copy is accepted again and again
    good = sign(key, message["timestamp"], message["nonce"], message["body"])
    if not hmac.compare_digest(good, message["signature"]):
        return "bad signature"
    return "ok"
```

```python tests
KEY = b"sample-key-for-the-exercise"

def msg(timestamp=1000, nonce="n1", body="refund 17"):
    return {"timestamp": timestamp, "nonce": nonce, "body": body, "signature": sign(KEY, timestamp, nonce, body)}

def test_once():
    """A fresh message is accepted once, then refused as a replay"""
    seen = {}
    expect(accept(KEY, seen, msg(), 1005), "ok")
    expect(accept(KEY, seen, msg(), 1010), "replay", "The same message again must be refused.")

def test_window():
    """Too old and too far in the future are stale"""
    expect(accept(KEY, {}, msg(), 1301), "stale")
    expect(accept(KEY, {}, msg(), 699), "stale")
    expect(accept(KEY, {}, msg(), 1300), "ok")

def test_altered():
    """A changed body, nonce or timestamp breaks the signature"""
    for field, value in [("body", "refund 9999"), ("nonce", "n2"), ("timestamp", 1001)]:
        expect(accept(KEY, {}, dict(msg(), **{field: value}), 1005), "bad signature")

def test_forgery_is_not_remembered():
    """A forged message must not use up a nonce"""
    seen = {}
    accept(KEY, seen, dict(msg(), signature="0" * 64), 1005)
    expect(accept(KEY, seen, msg(), 1006), "ok", "Store the nonce only after every check has passed.")
```

```python solution
import hashlib
import hmac

def sign(key, timestamp, nonce, body):
    return hmac.new(key, f"{timestamp}.{nonce}.{body}".encode(), hashlib.sha256).hexdigest()

def accept(key, seen, message, now):
    good = sign(key, message["timestamp"], message["nonce"], message["body"])
    if not hmac.compare_digest(good, message["signature"]):
        return "bad signature"
    if abs(now - message["timestamp"]) > 300:
        return "stale"
    if message["nonce"] in seen:
        return "replay"
    for nonce, when in list(seen.items()):
        if now - when > 300:
            del seen[nonce]
    seen[message["nonce"]] = message["timestamp"]
    return "ok"
```

```python wrong
# expect: Store the nonce only after every check
import hashlib
import hmac

def sign(key, timestamp, nonce, body):
    return hmac.new(key, f"{timestamp}.{nonce}.{body}".encode(), hashlib.sha256).hexdigest()

def accept(key, seen, message, now):
    repeated = message["nonce"] in seen
    seen[message["nonce"]] = message["timestamp"]
    good = sign(key, message["timestamp"], message["nonce"], message["body"])
    if not hmac.compare_digest(good, message["signature"]):
        return "bad signature"
    if abs(now - message["timestamp"]) > 300:
        return "stale"
    return "replay" if repeated else "ok"
```
