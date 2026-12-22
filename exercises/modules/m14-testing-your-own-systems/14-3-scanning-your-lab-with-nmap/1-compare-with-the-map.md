---
title: "Exercise: compare a port check with the exposure map"
after: "An open port is a question, not yet a problem"
---
Write `compare(lines, expected)`. `lines` is the output of the lesson's `portcheck.py`, one string per port, such as `"127.0.0.1 port 5050: open"`. `expected` is the set of port numbers that your exposure map says should be open.

Return a dictionary with three sorted lists of port numbers: `"unexpected"` (open but not expected), `"missing"` (expected but closed) and `"unknown"` (filtered: you cannot tell, whether expected or not).

```python starter
def compare(lines, expected):
    # this version treats every line that is not "open" as closed: fix it
    found = {int(line.split()[2].rstrip(":")) for line in lines if line.endswith("open")}
    return {"unexpected": sorted(found - expected), "missing": sorted(expected - found), "unknown": []}
```

```python tests
def L(port, state):
    return f"127.0.0.1 port {port}: {state}"

def test_match():
    """Everything matches"""
    expect(compare([L(5050, "open"), L(5051, "closed")], {5050}), {"unexpected": [], "missing": [], "unknown": []})

def test_unexpected_and_missing():
    """A new listener and a silent service"""
    got = compare([L(9000, "open"), L(5432, "open"), L(5050, "closed")], {5050})
    expect(got, {"unexpected": [5432, 9000], "missing": [5050], "unknown": []}, "List unexpected ports sorted, and the expected port that is closed.")

def test_filtered_is_not_closed():
    """Filtered means unknown, not closed"""
    got = compare([L(5050, "filtered"), L(22, "filtered")], {5050})
    expect(got, {"unexpected": [], "missing": [], "unknown": [22, 5050]}, "A filtered port goes under unknown, not under missing.")
```

```python solution
def compare(lines, expected):
    result = {"unexpected": [], "missing": [], "unknown": []}
    for line in lines:
        words = line.split()
        port, state = int(words[2].rstrip(":")), words[3]
        if state == "filtered":
            result["unknown"].append(port)
        elif state == "open" and port not in expected:
            result["unexpected"].append(port)
        elif state == "closed" and port in expected:
            result["missing"].append(port)
    return {k: sorted(v) for k, v in result.items()}
```

```python wrong
# expect: A filtered port goes under unknown
def compare(lines, expected):
    found = {int(line.split()[2].rstrip(":")) for line in lines if line.endswith("open")}
    checked = {int(line.split()[2].rstrip(":")) for line in lines}
    unknown = sorted(int(line.split()[2].rstrip(":")) for line in lines if line.endswith("filtered"))
    return {"unexpected": sorted(found - expected), "missing": sorted((expected & checked) - found), "unknown": unknown}
```
