---
title: "Exercise: compare settings with a baseline"
after: "A careless check that keeps the last value reports the wrong thing."
---
Write `drift(settings_text, baseline)`.

- `settings_text` is the text of an SSH settings file: one `Keyword value` per line. Blank lines and lines starting with `#` are ignored.
- `baseline` is a dictionary of required values, for example `{"PermitRootLogin": "no"}`.
- Keywords and values ignore capital letters. For each keyword, the **first** line wins.
- Return a list with one string per keyword that does not match, in the baseline's order: `"PermitRootLogin: want no, found yes"`. A keyword that is not in the file is reported as `found not set`. In the message, use the keyword and wanted value as written in the baseline, and the found value in lower case.

This sample handles one file only. It does not follow `Include`.

```python starter
def drift(settings_text, baseline):
    found = {}
    for line in settings_text.splitlines():
        parts = line.split()
        if len(parts) == 2:
            found[parts[0]] = parts[1]
    return [f"{k}: want {v}, found {found.get(k)}" for k, v in baseline.items() if found.get(k) != v]
```

```python tests
BASE = {"PermitRootLogin": "no", "PasswordAuthentication": "no"}
SAMPLE = """# sample sshd settings
PermitRootLogin yes
PasswordAuthentication no
PasswordAuthentication yes
"""

def test_example():
    """The sample from the lesson"""
    expect(drift(SAMPLE, BASE), ["PermitRootLogin: want no, found yes"], "The first value of a keyword wins.")

def test_not_set():
    """A missing keyword is reported"""
    expect(drift("", {"X11Forwarding": "no"}), ["X11Forwarding: want no, found not set"])

def test_case_and_spaces():
    """Capitals and extra spaces do not matter"""
    expect(drift("  permitrootlogin    NO\n\n#PasswordAuthentication no\n", BASE), ["PasswordAuthentication: want no, found not set"], "Ignore capitals, extra spaces and commented lines.")

def test_all_good():
    """A matching file gives an empty list"""
    expect(drift("PermitRootLogin no\nPasswordAuthentication no\n", BASE), [])
```

```python solution
def drift(settings_text, baseline):
    found = {}
    for line in settings_text.splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        parts = line.split(None, 1)
        if len(parts) == 2:
            found.setdefault(parts[0].lower(), parts[1].strip().lower())
    out = []
    for key, want in baseline.items():
        got = found.get(key.lower(), "not set")
        if got != want.lower():
            out.append(f"{key}: want {want}, found {got}")
    return out
```

```python wrong
# expect: The first value of a keyword wins.
def drift(settings_text, baseline):
    found = {}
    for line in settings_text.splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        parts = line.split(None, 1)
        if len(parts) == 2:
            found[parts[0].lower()] = parts[1].strip().lower()
    return [f"{k}: want {v}, found {found.get(k.lower(), 'not set')}" for k, v in baseline.items() if found.get(k.lower(), 'not set') != v.lower()]
```
