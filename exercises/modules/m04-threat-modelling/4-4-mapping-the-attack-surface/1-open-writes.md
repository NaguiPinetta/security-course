---
title: "Exercise: find the open writes"
after: "Each row on that short list needs a reason in writing."
---
You have a list of routes. Each one is a dictionary such as `{"method": "POST", "path": "/login", "auth": None}`. `auth` is `"session"`, `"token"` or `None` (no sign-in).

Write `open_writes(routes, explained)`. Return a sorted list of strings `"METHOD path"` for every route that changes state without sign-in and is not already in `explained` (a set of the same kind of string). A route changes state when its method is `POST`, `PUT`, `PATCH` or `DELETE`. Method names may arrive in lower case; return them in upper case.

```python starter
def open_writes(routes, explained):
    # this version reports every route without sign-in, reads included
    return [f"{r['method']} {r['path']}" for r in routes if r["auth"] is None]
```

```python tests
ROUTES = [
    {"method": "GET", "path": "/health", "auth": None},
    {"method": "POST", "path": "/reset/confirm", "auth": None},
    {"method": "POST", "path": "/login", "auth": None},
    {"method": "POST", "path": "/attachments", "auth": "session"},
    {"method": "delete", "path": "/tickets/7", "auth": None},
    {"method": "PATCH", "path": "/api/tickets/7", "auth": "token"},
]

def test_reads_are_left_out():
    """A read without sign-in is not an open write"""
    expect("GET /health" in open_writes(ROUTES, set()), False, "GET /health changes nothing, so it does not belong in the list.")

def test_open_writes_sorted():
    """Every unexplained open write, sorted, method in upper case"""
    expect(open_writes(ROUTES, set()), ["DELETE /tickets/7", "POST /login", "POST /reset/confirm"], "Expected every unexplained open write, sorted, with the method in upper case (also when it arrives in lower case).")

def test_explained_routes_drop_out():
    """A route with a written reason is left out"""
    expect_call("open_writes", [ROUTES, {"POST /login", "POST /reset/confirm"}], ["DELETE /tickets/7"])

def test_nothing_open():
    """An empty list when every write needs sign-in"""
    expect_call("open_writes", [[ROUTES[3], ROUTES[5]], set()], [])
```

```python solution
WRITES = {"POST", "PUT", "PATCH", "DELETE"}

def open_writes(routes, explained):
    found = []
    for r in routes:
        method = r["method"].upper()
        name = f"{method} {r['path']}"
        if method in WRITES and r["auth"] is None and name not in explained:
            found.append(name)
    return sorted(found)
```

```python wrong
# expect: method in upper case
def open_writes(routes, explained):
    return sorted(f"{r['method']} {r['path']}" for r in routes
                  if r["method"] in ("POST", "PUT", "PATCH", "DELETE") and r["auth"] is None and f"{r['method']} {r['path']}" not in explained)
```

```python wrong
# expect: changes nothing
def open_writes(routes, explained):
    return sorted(f"{r['method'].upper()} {r['path']}" for r in routes
                  if r["auth"] is None and f"{r['method'].upper()} {r['path']}" not in explained)
```
