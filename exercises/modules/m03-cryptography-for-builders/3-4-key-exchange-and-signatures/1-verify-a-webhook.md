---
title: "Exercise: verify a webhook signature"
after: "A real service also records delivery IDs it has seen"
---
A sender signs each webhook like this: HMAC-SHA256 with the shared `secret` over the timestamp, a dot, and the raw body, written as `sha256=<hex>`.

Write `verify(secret, body, timestamp, signature, now, max_age=300)`. `secret` and `body` are bytes, `timestamp` is text (seconds), `signature` is the header text, `now` is the current time in seconds. Return `True` only if the signature is right and the timestamp is no more than `max_age` seconds from `now`. Bad input returns `False`; it must not crash.

```python starter
import hashlib

def verify(secret, body, timestamp, signature, now, max_age=300):
    # wrong: no key, no timestamp, ordinary comparison
    return signature == "sha256=" + hashlib.sha256(body).hexdigest()
```

```python tests
import hashlib
import hmac

KEY = b"demo" * 8
BODY = b'{"event": "ticket.closed", "id": 1}'
NOW = 1_800_000_000

def sign(body, ts, key=KEY):
    return "sha256=" + hmac.new(key, str(ts).encode() + b"." + body, hashlib.sha256).hexdigest()

def test_good():
    """A genuine, fresh request is accepted"""
    expect(verify(KEY, BODY, str(NOW), sign(BODY, NOW), NOW), True, "A correctly signed, fresh request should pass.")

def test_changed_body():
    """A changed body is refused"""
    expect(verify(KEY, BODY + b" ", str(NOW), sign(BODY, NOW), NOW), False, "The body changed, so the signature no longer matches.")

def test_wrong_key():
    """A signature made with another secret is refused"""
    expect(verify(KEY, BODY, str(NOW), sign(BODY, NOW, b"x" * 32), NOW), False, "Use HMAC with the shared secret.")

def test_old():
    """An old request is refused"""
    old = NOW - 3600
    expect(verify(KEY, BODY, str(old), sign(BODY, old), NOW), False, "An hour-old request is a possible replay: check the timestamp age.")

def test_timestamp_is_signed():
    """A new timestamp on an old signature is refused"""
    expect(verify(KEY, BODY, str(NOW), sign(BODY, NOW - 3600), NOW), False, "The timestamp must be part of the signed data.")

def test_bad_input():
    """Junk returns False"""
    expect(verify(KEY, BODY, "yesterday", sign(BODY, NOW), NOW), False, "A timestamp that is not a number should return False.")
    expect(verify(KEY, BODY, str(NOW), "sha256=é", NOW), False, "A strange signature should return False.")

def test_constant_time():
    """The signature is compared in constant time"""
    calls("compare_digest", "Compare with hmac.compare_digest, not ==.")
```

```python solution
import hashlib
import hmac

def verify(secret, body, timestamp, signature, now, max_age=300):
    try:
        ts = int(timestamp)
    except ValueError:
        return False
    if abs(now - ts) > max_age:
        return False
    want = "sha256=" + hmac.new(secret, timestamp.encode() + b"." + body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(want.encode(), signature.encode())
```

```python wrong
# expect: check the timestamp age
import hashlib
import hmac

def verify(secret, body, timestamp, signature, now, max_age=300):
    want = "sha256=" + hmac.new(secret, timestamp.encode() + b"." + body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(want.encode(), signature.encode())
```

```python wrong
# expect: compare_digest
import hashlib
import hmac

def verify(secret, body, timestamp, signature, now, max_age=300):
    if not timestamp.isdigit() or abs(now - int(timestamp)) > max_age:
        return False
    return signature == "sha256=" + hmac.new(secret, timestamp.encode() + b"." + body, hashlib.sha256).hexdigest()
```
