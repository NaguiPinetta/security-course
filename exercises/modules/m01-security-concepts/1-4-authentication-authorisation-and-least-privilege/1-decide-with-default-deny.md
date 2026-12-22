---
title: "Exercise: decide with default deny"
after: "is the habit that makes least privilege work."
---
Write `decide(user, action, allowed)`. It returns an HTTP status code:

- `401` when `user` is `None`: the service doesn't know who is asking.
- `200` when the user's role may do the action.
- `403` in every other case.

`user` is a dictionary with a `"role"`. `allowed` is a dictionary from role to a set of actions, for example `{"user": {"read"}, "admin": {"read", "report"}}`. A role or an action that isn't in there must be refused without any special case: that is default deny.

```python starter
def decide(user, action, allowed):
    if user is None:
        return 401
    if user["role"] == "user" and action == "report":
        return 403
    return 200
```

```python tests
ALLOWED = {"user": {"read"}, "admin": {"read", "report"}}

def test_unknown_visitor():
    """No user: 401, also for an action everyone may do"""
    expect_call("decide", [None, "read", ALLOWED], 401)

def test_allowed():
    """An allowed action"""
    expect_call("decide", [{"role": "admin"}, "report", ALLOWED], 200)

def test_forbidden():
    """A known user, not allowed: 403"""
    expect_call("decide", [{"role": "user"}, "report", ALLOWED], 403)

def test_new_action():
    """Nobody decided about this action yet: refuse it"""
    expect_call("decide", [{"role": "admin"}, "delete", ALLOWED], 403)

def test_new_role():
    """Nobody decided about this role yet: refuse it"""
    expect_call("decide", [{"role": "guest"}, "read", ALLOWED], 403)
```

```python solution
def decide(user, action, allowed):
    if user is None:
        return 401
    if action in allowed.get(user["role"], set()):
        return 200
    return 403
```

```python wrong
# expect: KeyError
def decide(user, action, allowed):
    if user is None:
        return 401
    return 200 if action in allowed[user["role"]] else 403
```
