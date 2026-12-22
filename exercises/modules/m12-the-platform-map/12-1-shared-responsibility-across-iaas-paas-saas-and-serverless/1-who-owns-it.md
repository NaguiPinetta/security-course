---
title: "Exercise: who owns it?"
after: "The last three rows never move to the provider."
---
Write `owner(model, job)`. It returns `"provider"` or `"you"`, following the table in this lesson.

- `model` is `"iaas"`, `"paas"`, `"serverless"` or `"saas"`.
- `job` is `"hardware"`, `"os"` (patch the operating system), `"runtime"` (patch the language runtime), `"code"` (patch your code and its libraries), `"access"` (configure who can get in) or `"data"` (decide what data goes in and who sees it).

Capital letters must not matter: `owner("IaaS", "os")` is `"you"`. An unknown model or job raises `ValueError`.

```python starter
def owner(model, job):
    # "managed" means the provider does everything... or does it?
    if model == "iaas":
        return "you"
    return "provider"
```

```python tests
TABLE = {
    "hardware": "provider provider provider provider",
    "os": "you provider provider provider",
    "runtime": "you provider provider provider",
    "code": "you you you provider",
    "access": "you you you you",
    "data": "you you you you",
}
MODELS = ["iaas", "paas", "serverless", "saas"]

def _row(job):
    for model, want in zip(MODELS, TABLE[job].split()):
        expect(owner(model, job), want, f"Wrong owner for job '{job}' in {model}.")

def test_hardware():
    """The provider looks after the hardware in every model"""
    _row("hardware")

def test_patching():
    """Patching moves to the provider as the model gets more managed"""
    _row("os")
    _row("runtime")

def test_code():
    """Your own code and libraries stay yours until SaaS"""
    _row("code")

def test_access_and_data():
    """Access and data stay with you in every model"""
    _row("access")
    _row("data")

def test_capitals():
    """Capital letters do not matter"""
    expect(owner("IaaS", "OS"), "you")

def test_unknown():
    """Unknown names are refused"""
    expect_raises("owner", ["faas-ish", "os"], ValueError)
    expect_raises("owner", ["paas", "coffee"], ValueError)
```

```python solution
YOURS = {
    "hardware": [],
    "os": ["iaas"],
    "runtime": ["iaas"],
    "code": ["iaas", "paas", "serverless"],
    "access": ["iaas", "paas", "serverless", "saas"],
    "data": ["iaas", "paas", "serverless", "saas"],
}

def owner(model, job):
    model, job = model.lower(), job.lower()
    if model not in ("iaas", "paas", "serverless", "saas") or job not in YOURS:
        raise ValueError(f"unknown model or job: {model}, {job}")
    return "you" if model in YOURS[job] else "provider"
```

```python wrong
# expect: Wrong owner for job 'access'
def owner(model, job):
    model, job = model.lower(), job.lower()
    if model not in ("iaas", "paas", "serverless", "saas") or job not in ("hardware", "os", "runtime", "code", "access", "data"):
        raise ValueError(model)
    if job == "hardware" or model == "saas":
        return "provider"
    if job in ("os", "runtime") and model != "iaas":
        return "provider"
    return "you"
```
