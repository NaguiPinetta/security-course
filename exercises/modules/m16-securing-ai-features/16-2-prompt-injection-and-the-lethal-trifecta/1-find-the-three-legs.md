---
title: "Exercise: does this feature have all three legs?"
after: "You write the function that says which legs a feature has."
---
A feature is a dictionary with `sources` (what the model reads) and `outputs` (where its reply goes):

```
{"sources": [{"name": "ticket body", "private": False, "outsider_writes": True}],
 "outputs": [{"name": "ticket page", "reaches": "escaped_text"}]}
```

Write `legs(feature)`. It returns a sorted list with the legs that are present, from `"private"`, `"untrusted"` and `"way_out"`.

- `"private"`: any source is private.
- `"untrusted"`: an outsider can write any source.
- `"way_out"`: any output can reach outside. Only `"escaped_text"` and `"own_hosts_only"` keep the reply inside. Anything else counts, including a value you have never seen.

```python starter
def legs(feature):
    found = []
    for source in feature["sources"]:
        if source["private"]:
            found.append("private")
    # add the other two legs, each at most once
    return found
```

```python tests
def S(private, outsider):
    return {"name": "s", "private": private, "outsider_writes": outsider}

def F(sources, *reaches):
    return {"sources": sources, "outputs": [{"name": "o", "reaches": r} for r in reaches]}

def test_all_three():
    """Staff note, customer text and remote images: all three"""
    f = F([S(True, False), S(False, True)], "remote_images")
    expect(legs(f), ["private", "untrusted", "way_out"])

def test_escaped_text_is_not_a_way_out():
    """Escaped text and your own hosts keep the reply inside"""
    f = F([S(True, False), S(False, True)], "escaped_text", "own_hosts_only")
    expect(legs(f), ["private", "untrusted"], "escaped_text and own_hosts_only are not a way out.")

def test_unknown_output_counts():
    """An output you don't know counts as a way out"""
    expect(legs(F([S(False, False)], "new_webhook")), ["way_out"], "An unknown output must count as a way out.")

def test_each_leg_once():
    """Each leg is listed once"""
    f = F([S(True, True), S(True, True)], "any_url", "email_anyone")
    expect(legs(f), ["private", "untrusted", "way_out"], "List each leg once, in sorted order.")

def test_nothing():
    """No legs at all"""
    expect(legs(F([S(False, False)], "escaped_text")), [])
```

```python solution
INSIDE = {"escaped_text", "own_hosts_only"}

def legs(feature):
    found = set()
    if any(s["private"] for s in feature["sources"]):
        found.add("private")
    if any(s["outsider_writes"] for s in feature["sources"]):
        found.add("untrusted")
    if any(o["reaches"] not in INSIDE for o in feature["outputs"]):
        found.add("way_out")
    return sorted(found)
```

```python wrong
# expect: An unknown output must count as a way out
def legs(feature):
    found = set()
    if any(s["private"] for s in feature["sources"]):
        found.add("private")
    if any(s["outsider_writes"] for s in feature["sources"]):
        found.add("untrusted")
    if any(o["reaches"] in {"any_url", "email_anyone", "remote_images"} for o in feature["outputs"]):
        found.add("way_out")
    return sorted(found)
```
