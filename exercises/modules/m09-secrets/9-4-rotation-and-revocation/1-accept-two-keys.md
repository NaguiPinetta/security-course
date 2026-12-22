---
title: "Exercise: accept two keys, then retire one"
after: "so the acceptor picks the right one."
---
Write `verify(message, key_id, signature, keys, today)`. `keys` maps a key ID to a pair `(key, retire_on)`: the key as bytes, and either `None` or a date as `"YYYY-MM-DD"`. A signature is the hex HMAC-SHA256 of the message.

Return `True` only if the key ID is known, the key is not retired (from `retire_on` onwards it is retired) and the signature matches. Compare signatures with `hmac.compare_digest`.

```python starter
import hashlib
import hmac

def verify(message, key_id, signature, keys, today):
    # tries every key, and never retires one
    return any(hmac.new(key, message, hashlib.sha256).hexdigest() == signature for key, retire_on in keys.values())
```

```python tests
import hashlib
import hmac

OLD, NEW = b"o" * 32, b"n" * 32
KEYS = {"k1": (OLD, "2027-01-15"), "k2": (NEW, None)}

def s(key):
    return hmac.new(key, b"hello", hashlib.sha256).hexdigest()

def test_both_during_overlap():
    """Old and new both work during the overlap"""
    expect(verify(b"hello", "k1", s(OLD), KEYS, "2027-01-10"), True)
    expect(verify(b"hello", "k2", s(NEW), KEYS, "2027-01-10"), True)

def test_retired():
    """From the retire date the old key is refused"""
    expect(verify(b"hello", "k1", s(OLD), KEYS, "2027-01-15"), False, "The old key must be refused from its retire date.")
    expect(verify(b"hello", "k2", s(NEW), KEYS, "2027-02-01"), True)

def test_wrong_key_id():
    """The named key is the one that is checked"""
    expect(verify(b"hello", "k2", s(OLD), KEYS, "2027-01-10"), False, "Check the signature with the key that key_id names, not with any key.")

def test_unknown():
    """An unknown key ID or a bad signature is refused"""
    expect(verify(b"hello", "k9", s(NEW), KEYS, "2027-01-10"), False)
    expect(verify(b"hello", "k2", "00", KEYS, "2027-01-10"), False)
```

```python solution
import hashlib
import hmac

def verify(message, key_id, signature, keys, today):
    if key_id not in keys:
        return False
    key, retire_on = keys[key_id]
    if retire_on is not None and today >= retire_on:
        return False
    return hmac.compare_digest(hmac.new(key, message, hashlib.sha256).hexdigest(), signature)
```

```python wrong
# expect: The old key must be refused from its retire date
import hashlib
import hmac

def verify(message, key_id, signature, keys, today):
    if key_id not in keys:
        return False
    key, retire_on = keys[key_id]
    return hmac.compare_digest(hmac.new(key, message, hashlib.sha256).hexdigest(), signature)
```
