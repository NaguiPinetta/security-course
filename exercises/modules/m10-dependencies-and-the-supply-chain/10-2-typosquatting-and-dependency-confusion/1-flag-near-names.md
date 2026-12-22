---
title: "Exercise: flag names one edit away"
after: "A check like this raises a question for a person; it cannot tell a trap from an honest package."
---
Write `near_misses(name, approved)`. It returns a sorted list of the approved names that are exactly one edit away from `name`. One edit is: one character added, one removed, one replaced, or two neighbouring characters swapped. Compare the names after `normalise`, which is given. If `name` is itself on the approved list, return `[]`.

For example, `near_misses("reqeusts", ["requests", "flask"])` returns `["requests"]`.

```python starter
import re

def normalise(name):
    # PyPI treats runs of - _ . as the same thing and ignores case
    return re.sub(r"[-_.]+", "-", name).lower()

def near_misses(name, approved):
    # this version only spots a replaced character: add the other three edits
    n = normalise(name)
    hits = []
    for good in approved:
        g = normalise(good)
        if len(g) == len(n) and sum(a != b for a, b in zip(n, g)) == 1:
            hits.append(good)
    return sorted(hits)
```

```python tests
OK = ["requests", "flask", "python-dateutil", "pyyaml", "attrs"]

def test_replaced():
    """One character replaced"""
    expect_call("near_misses", ["flasq", OK], ["flask"])

def test_swapped():
    """Two neighbouring characters swapped"""
    expect_call("near_misses", ["reqeusts", OK], ["requests"])

def test_added_and_removed():
    """One character added or removed"""
    expect_call("near_misses", ["requestss", OK], ["requests"])
    expect_call("near_misses", ["attr", OK], ["attrs"])

def test_same_name_is_fine():
    """An approved name, however it is written, is not flagged"""
    expect_call("near_misses", ["Python_Dateutil", OK], [])
    expect_call("near_misses", ["requests", OK], [])

def test_far_names():
    """A different name is not flagged"""
    expect_call("near_misses", ["numpy", OK], [])
```

```python solution
import re

def normalise(name):
    return re.sub(r"[-_.]+", "-", name).lower()

def one_edit(a, b):
    if a == b or abs(len(a) - len(b)) > 1:
        return False
    if len(a) == len(b):
        diff = [i for i in range(len(a)) if a[i] != b[i]]
        if len(diff) == 1:
            return True
        return len(diff) == 2 and diff[1] == diff[0] + 1 and a[diff[0]] == b[diff[1]] and a[diff[1]] == b[diff[0]]
    short, long = sorted([a, b], key=len)
    return any(long[:i] + long[i + 1:] == short for i in range(len(long)))

def near_misses(name, approved):
    n = normalise(name)
    if n in [normalise(g) for g in approved]:
        return []
    return sorted(g for g in approved if one_edit(n, normalise(g)))
```

```python wrong
# expect: reqeusts
import re

def normalise(name):
    return re.sub(r"[-_.]+", "-", name).lower()

def near_misses(name, approved):
    n = normalise(name)
    hits = []
    for good in approved:
        g = normalise(good)
        if n == g or abs(len(n) - len(g)) > 1:
            continue
        if len(n) == len(g):
            if sum(a != b for a, b in zip(n, g)) == 1:
                hits.append(good)
        else:
            short, long = sorted([n, g], key=len)
            if any(long[:i] + long[i + 1:] == short for i in range(len(long))):
                hits.append(good)
    return sorted(hits)
```
