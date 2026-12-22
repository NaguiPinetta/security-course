---
title: "Exercise: check downloads against pinned checksums"
after: "That file is in your repository, so changing a pin shows up in a diff that someone reviews."
---
Write `check_downloads(files, pinned)`. `files` maps a file name to its bytes. `pinned` is text with one `<sha256 in hex>  <file name>` per line; blank lines and lines starting with `#` are ignored. Return a dictionary with one entry for every name in either place: `"ok"`, `"changed"`, `"missing"` (pinned but not downloaded) or `"not listed"` (downloaded but not pinned).

```python starter
import hashlib

def check_downloads(files, pinned):
    # this version trusts any file that has a line in the list
    result = {}
    for name in files:
        result[name] = "ok" if name in pinned else "not listed"
    return result
```

```python tests
import hashlib

def line(data, name):
    return hashlib.sha256(data).hexdigest() + "  " + name

PINNED = "# tools\n\n" + line(b"scanner v1", "scan.tgz") + "\n" + line(b"linter v1", "lint.tgz") + "\n"

def test_ok_and_missing():
    """A matching file is ok, a file that is not there is missing"""
    expect_call("check_downloads", [{"scan.tgz": b"scanner v1"}, PINNED], {"scan.tgz": "ok", "lint.tgz": "missing"})

def test_changed():
    """One changed byte is noticed"""
    expect_call("check_downloads", [{"scan.tgz": b"scanner v1!", "lint.tgz": b"linter v1"}, PINNED], {"scan.tgz": "changed", "lint.tgz": "ok"})

def test_not_listed():
    """A file with no pin is not trusted"""
    expect_call("check_downloads", [{"extra.tgz": b"x"}, ""], {"extra.tgz": "not listed"})

def test_hash_belongs_to_a_name():
    """Another file's good hash does not count"""
    expect_call("check_downloads", [{"scan.tgz": b"linter v1", "lint.tgz": b"linter v1"}, PINNED], {"scan.tgz": "changed", "lint.tgz": "ok"})
```

```python solution
import hashlib

def check_downloads(files, pinned):
    wanted = {}
    for row in pinned.splitlines():
        if row.strip() and not row.startswith("#"):
            digest, name = row.split()
            wanted[name] = digest.lower()
    result = {}
    for name, data in files.items():
        if name not in wanted:
            result[name] = "not listed"
        else:
            result[name] = "ok" if hashlib.sha256(data).hexdigest() == wanted[name] else "changed"
    for name in wanted:
        result.setdefault(name, "missing")
    return result
```

```python wrong
# expect: expected {'scan.tgz': 'changed'
import hashlib

def check_downloads(files, pinned):
    rows = [r.split() for r in pinned.splitlines() if r.strip() and not r.startswith("#")]
    hashes = {d for d, _ in rows}
    names = {n for _, n in rows}
    result = {}
    for name, data in files.items():
        if name not in names:
            result[name] = "not listed"
        else:
            result[name] = "ok" if hashlib.sha256(data).hexdigest() in hashes else "changed"
    for name in names:
        result.setdefault(name, "missing")
    return result
```
