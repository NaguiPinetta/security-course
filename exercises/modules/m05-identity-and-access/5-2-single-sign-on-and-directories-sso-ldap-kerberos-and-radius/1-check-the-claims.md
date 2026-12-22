---
title: "Exercise: check who a sign-in statement is for"
after: "A valid signature only says who wrote the statement."
---
Your sign-in library has already checked the signature. Write `check_claims(claims, issuer, audience, now, leeway=60)`. It returns a list of problems, in this order, empty when the claims are good:

- `"issuer"`: `claims["iss"]` is not exactly `issuer`.
- `"audience"`: `audience` is not the value of `claims["aud"]`, which is a string or a list of strings.
- `"expired"`: there is no `exp`, or `now` is at or after `exp` plus `leeway`.
- `"not yet valid"`: there is an `nbf` and `now` plus `leeway` is before it.

Times are seconds since 1970. `leeway` allows for clocks that differ a little. A missing `iss` or `aud` is a problem, not a crash.

```python starter
def check_claims(claims, issuer, audience, now, leeway=60):
    # this version trusts too much
    problems = []
    if issuer not in claims.get("iss", ""):
        problems.append("issuer")
    if "exp" in claims and now > claims["exp"]:
        problems.append("expired")
    return problems
```

```python tests
ISS = "https://id.example.com"
GOOD = {"iss": ISS, "aud": "helpdesk", "exp": 2000, "nbf": 1000}

def test_good():
    """Good claims pass"""
    expect_call("check_claims", [GOOD, ISS, "helpdesk", 1500], [])

def test_audience_list():
    """The audience may be a list"""
    expect(check_claims(dict(GOOD, aud=["wiki", "helpdesk"]), ISS, "helpdesk", 1500), [])

def test_other_app():
    """A statement made for another app is refused"""
    expect(check_claims(dict(GOOD, aud="wiki"), ISS, "helpdesk", 1500), ["audience"], "A statement for another application must be refused: check aud.")
    expect(check_claims(dict(GOOD, aud="helpdesk-admin"), ISS, "helpdesk", 1500), ["audience"], "A statement for another application must be refused: check aud.")

def test_issuer_exact():
    """The issuer must match exactly"""
    expect(check_claims(dict(GOOD, iss=ISS + ".example.net"), ISS, "helpdesk", 1500), ["issuer"], "Compare the issuer exactly, not by containment.")

def test_expiry():
    """Expired, within leeway, and missing exp"""
    expect(check_claims(GOOD, ISS, "helpdesk", 2030), [])
    expect(check_claims(GOOD, ISS, "helpdesk", 2060), ["expired"])
    expect(check_claims({"iss": ISS, "aud": "helpdesk"}, ISS, "helpdesk", 1500), ["expired"], "A statement with no exp never ends: refuse it.")

def test_not_before():
    """Not yet valid"""
    expect(check_claims(GOOD, ISS, "helpdesk", 900), ["not yet valid"])
    expect(check_claims(GOOD, ISS, "helpdesk", 960), [])

def test_empty():
    """Missing claims are problems, not crashes"""
    expect(check_claims({}, ISS, "helpdesk", 1500), ["issuer", "audience", "expired"])
```

```python solution
def check_claims(claims, issuer, audience, now, leeway=60):
    problems = []
    if claims.get("iss") != issuer:
        problems.append("issuer")
    aud = claims.get("aud", [])
    if isinstance(aud, str):
        aud = [aud]
    if audience not in aud:
        problems.append("audience")
    if "exp" not in claims or now >= claims["exp"] + leeway:
        problems.append("expired")
    if "nbf" in claims and now + leeway < claims["nbf"]:
        problems.append("not yet valid")
    return problems
```

```python wrong
# expect: A statement for another application must be refused
def check_claims(claims, issuer, audience, now, leeway=60):
    problems = []
    if claims.get("iss") != issuer:
        problems.append("issuer")
    if audience not in claims.get("aud", ""):
        problems.append("audience")
    if "exp" not in claims or now >= claims["exp"] + leeway:
        problems.append("expired")
    if "nbf" in claims and now + leeway < claims["nbf"]:
        problems.append("not yet valid")
    return problems
```
