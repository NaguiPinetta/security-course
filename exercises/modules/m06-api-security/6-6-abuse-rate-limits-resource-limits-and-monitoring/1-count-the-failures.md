---
title: "Exercise: count the failures"
after: "count the failures, not the attempts"
---
Write two functions for a sign-in limiter. `failures` is a dictionary that maps a key, such as `("127.0.0.1", "bob")`, to a list of times in seconds.

- `allowed(failures, key, now)` returns `False` when the key has 5 or more failures in the last 300 seconds, else `True`. A failure exactly 300 seconds old no longer counts.
- `record(failures, key, ok, now)` notes one sign-in. A failure adds `now` to the key's list. A success removes the key.

The time comes in as `now`, so the tests do not have to wait.

```python starter
def allowed(failures, key, now):
    # this version never forgets old failures
    return len(failures.get(key, [])) < 5

def record(failures, key, ok, now):
    # this version counts every attempt
    failures.setdefault(key, []).append(now)
```

```python tests
KEY = ("127.0.0.1", "bob")

def test_successes_never_block():
    """Twenty correct sign-ins do not block anyone"""
    f = {}
    for t in range(20):
        record(f, KEY, True, t)
    expect(allowed(f, KEY, 20), True, "Successful sign-ins must not count.")

def test_five_failures_block():
    """Four failures are allowed, the fifth blocks"""
    f = {}
    for t in range(4):
        record(f, KEY, False, t)
    expect(allowed(f, KEY, 4), True)
    record(f, KEY, False, 4)
    expect(allowed(f, KEY, 5), False, "Five recent failures must block.")

def test_old_failures_expire():
    """The block ends when the failures are old"""
    f = {}
    for t in range(5):
        record(f, KEY, False, t)
    expect(allowed(f, KEY, 299), False)
    expect(allowed(f, KEY, 300), True, "A failure 300 seconds old no longer counts.")

def test_keys_are_separate():
    """One name's failures do not block another"""
    f = {}
    for t in range(5):
        record(f, KEY, False, t)
    expect(allowed(f, ("127.0.0.1", "alice"), 5), True, "Count each key on its own.")

def test_success_clears():
    """A success starts the count again"""
    f = {}
    for t in range(4):
        record(f, KEY, False, t)
    record(f, KEY, True, 4)
    record(f, KEY, False, 5)
    expect(allowed(f, KEY, 6), True, "A success removes the key's failures.")
```

```python solution
def allowed(failures, key, now):
    return len([t for t in failures.get(key, []) if now - t < 300]) < 5

def record(failures, key, ok, now):
    if ok:
        failures.pop(key, None)
    else:
        failures.setdefault(key, []).append(now)
```

```python wrong
# expect: Successful sign-ins must not count
def allowed(failures, key, now):
    return len([t for t in failures.get(key, []) if now - t < 300]) < 5

def record(failures, key, ok, now):
    failures.setdefault(key, []).append(now)
```

```python wrong
# expect: 300 seconds old no longer counts
def allowed(failures, key, now):
    return len(failures.get(key, [])) < 5

def record(failures, key, ok, now):
    if ok:
        failures.pop(key, None)
    else:
        failures.setdefault(key, []).append(now)
```
