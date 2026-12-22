---
title: "Exercise: judge a certificate"
after: "that a CA your client trusts was satisfied"
---
A client has already parsed a certificate into a dictionary:

`{"names": ["example.com", "*.example.com"], "issuer": "Sample CA", "not_before": "2026-11-01", "not_after": "2027-01-30"}`

Write `problems(cert, host, today, trusted)` that returns a list, in this order, of those that apply: `"untrusted issuer"`, `"name mismatch"`, `"not yet valid"`, `"expired"`. An empty list means accept.

Dates are `YYYY-MM-DD` strings, so comparing them as text works, and both end dates are still valid. A name starting with `*.` matches exactly **one** label: `*.example.com` covers `api.example.com`, but not `example.com` and not `a.b.example.com`. (Real code leaves this to the TLS library. Writing it once shows what the library checks.)

```python starter
def problems(cert, host, today, trusted):
    # this only checks expiry
    found = []
    if today > cert["not_after"]:
        found.append("expired")
    return found
```

```python tests
CERT = {"names": ["example.com", "*.example.com"], "issuer": "Sample CA", "not_before": "2026-11-01", "not_after": "2027-01-30"}
CAS = {"Sample CA"}

def test_good():
    """A good certificate has no problems, also on its last day"""
    expect_call("problems", [CERT, "example.com", "2027-01-30", CAS], [])
    expect_call("problems", [CERT, "api.example.com", "2026-12-22", CAS], [])

def test_wildcard_one_label():
    """A wildcard covers exactly one label"""
    expect_call("problems", [CERT, "a.b.example.com", "2026-12-22", CAS], ["name mismatch"])
    expect_call("problems", [CERT, "badexample.com", "2026-12-22", CAS], ["name mismatch"])

def test_dates():
    """Too early and too late"""
    expect_call("problems", [CERT, "example.com", "2026-10-31", CAS], ["not yet valid"])
    expect_call("problems", [CERT, "example.com", "2027-01-31", CAS], ["expired"])

def test_self_signed():
    """An issuer you do not trust, with every other problem, in order"""
    cert = dict(CERT, issuer="example.com")
    expect_call("problems", [cert, "other.test", "2028-01-01", CAS], ["untrusted issuer", "name mismatch", "expired"])
```

```python solution
def matches(name, host):
    if name.startswith("*."):
        label, _, rest = host.partition(".")
        return bool(label) and rest == name[2:]
    return name == host

def problems(cert, host, today, trusted):
    found = []
    if cert["issuer"] not in trusted:
        found.append("untrusted issuer")
    if not any(matches(n, host) for n in cert["names"]):
        found.append("name mismatch")
    if today < cert["not_before"]:
        found.append("not yet valid")
    if today > cert["not_after"]:
        found.append("expired")
    return found
```

```python wrong
# expect: a.b.example.com
def problems(cert, host, today, trusted):
    found = []
    if cert["issuer"] not in trusted:
        found.append("untrusted issuer")
    if not any(host == n or (n.startswith("*.") and host.endswith(n[2:])) for n in cert["names"]):
        found.append("name mismatch")
    if today < cert["not_before"]:
        found.append("not yet valid")
    if today > cert["not_after"]:
        found.append("expired")
    return found
```
