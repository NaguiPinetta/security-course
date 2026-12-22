---
title: "Exercise: read a token without a key"
after: "So never put a secret, or data the user must not see, into either."
---
Write `read_part(part)`. `part` is one dot-separated piece of a cookie or token: JSON encoded as **URL-safe base64 with the `=` padding removed**. Return the decoded dictionary.

For example, `read_part("eyJ1c2VyIjoiYWxpY2UifQ")` returns `{"user": "alice"}`.

You need no key, which is the point. Base64 text must have a length that is a multiple of 4, so add back the `=` signs first.

```python starter
import base64
import json

def read_part(part):
    # fails for many inputs: the padding is missing
    return json.loads(base64.b64decode(part))
```

```python tests
import base64
import json

def enc(value):
    return base64.urlsafe_b64encode(json.dumps(value).encode()).decode().rstrip("=")

def test_example():
    """The lab's session data"""
    expect_call("read_part", ["eyJ1c2VyIjoiYWxpY2UifQ"], {"user": "alice"})

def test_any_length():
    """Works whatever padding was removed"""
    for name in ("a", "ab", "abc", "abcd"):
        expect_call("read_part", [enc({"sub": name})], {"sub": name})

def test_url_safe_alphabet():
    """Understands the URL-safe characters - and _"""
    value = {"q": "~~~>>>???"}
    expect_call("read_part", [enc(value)], value, "Use the URL-safe variant: base64.urlsafe_b64decode.")
```

```python solution
import base64
import json

def read_part(part):
    padded = part + "=" * (-len(part) % 4)
    return json.loads(base64.urlsafe_b64decode(padded))
```

```python wrong
# expect: Invalid base64
import base64
import json

def read_part(part):
    return json.loads(base64.b64decode(part + "=" * (-len(part) % 4)))
```

```python wrong
# expect: padding
import base64
import json

def read_part(part):
    return json.loads(base64.urlsafe_b64decode(part))
```
