---
title: "Exercise: classify events by written rules"
after: "Writing the table as code is one way to find the holes in it"
---
Write `classify(e)`. It gets a dictionary of facts and returns `"SEV1"`, `"SEV2"`, `"SEV3"` or `"event"`. The keys are:

- `confirmed`: misuse is confirmed (`True` or `False`)
- `suspicious`: something looks wrong but is not confirmed
- `admin`: an admin account is involved
- `personal_data`: `True`, `False`, or `None` when nobody knows yet
- `service_down`: the service is down
- `secret_exposed`: a live secret is visible to people who should not see it

Apply the rules in this order:

1. `SEV1` if the service is down, or misuse is confirmed and an admin account is involved, or misuse is confirmed and personal data is involved **or unknown**.
2. `SEV2` if misuse is confirmed, or a secret is exposed.
3. `SEV3` if something is suspicious.
4. Otherwise `"event"`.

```python starter
def classify(e):
    if e["service_down"]:
        return "SEV1"
    if e["confirmed"] and e["personal_data"]:
        return "SEV1"
    return "event"
```

```python tests
def ev(**facts):
    base = {"confirmed": False, "suspicious": False, "admin": False, "personal_data": False,
            "service_down": False, "secret_exposed": False}
    base.update(facts)
    return base

def check(facts, want, why):
    expect(classify(ev(**facts)), want, why)

def test_nothing():
    """A normal sign-in is an event"""
    check({}, "event", "With nothing suspicious, the answer is event.")

def test_down():
    """The service is down"""
    check({"service_down": True}, "SEV1", "A service that is down is SEV1.")

def test_admin():
    """Confirmed misuse of an admin account"""
    check({"confirmed": True, "admin": True}, "SEV1", "Confirmed misuse of an admin account is SEV1.")

def test_unknown_data():
    """Nobody knows yet whether personal data was reached"""
    check({"confirmed": True, "personal_data": None}, "SEV1", "Unknown personal data counts as yes: take the higher level.")

def test_ordinary():
    """Confirmed misuse of an ordinary account"""
    check({"confirmed": True}, "SEV2", "Confirmed misuse with no admin and no personal data is SEV2.")

def test_secret():
    """A secret is visible but unused so far"""
    check({"secret_exposed": True, "admin": True}, "SEV2", "An exposed live secret with no confirmed misuse is SEV2.")

def test_suspicious():
    """Something looks odd"""
    check({"suspicious": True, "admin": True, "personal_data": None}, "SEV3", "Suspicious and unconfirmed is SEV3.")
```

```python solution
def classify(e):
    confirmed = e["confirmed"]
    if e["service_down"] or (confirmed and (e["admin"] or e["personal_data"] is not False)):
        return "SEV1"
    if confirmed or e["secret_exposed"]:
        return "SEV2"
    if e["suspicious"]:
        return "SEV3"
    return "event"
```

```python wrong
# expect: Unknown personal data counts as yes
def classify(e):
    if e["service_down"] or (e["confirmed"] and (e["admin"] or e["personal_data"])):
        return "SEV1"
    if e["confirmed"] or e["secret_exposed"]:
        return "SEV2"
    return "SEV3" if e["suspicious"] else "event"
```

```python wrong
# expect: Suspicious and unconfirmed is SEV3
def classify(e):
    if e["service_down"] or e["admin"] and (e["confirmed"] or e["suspicious"]):
        return "SEV1"
    if e["confirmed"] and e["personal_data"] is not False:
        return "SEV1"
    if e["confirmed"] or e["secret_exposed"]:
        return "SEV2"
    return "SEV3" if e["suspicious"] else "event"
```
