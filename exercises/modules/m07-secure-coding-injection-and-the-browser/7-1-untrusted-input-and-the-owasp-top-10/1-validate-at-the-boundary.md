---
title: "Exercise: validate at the boundary"
after: "Accept what the field means, and encode for where it goes."
---
Write `read_search(args)`. `args` is a dictionary of strings, as a query string arrives. Return a new dictionary with exactly three keys:

- `q`: the search text, `""` if absent. At most 80 characters. Keep it exactly as typed, quotes and all.
- `status`: `"open"`, `"closed"` or `"all"`. `"all"` if absent.
- `limit`: an `int` from 1 to 50, 20 if absent. It arrives as text made of the digits 0 to 9.

Raise `ValueError` for anything else: a longer `q`, another status, or a `limit` that is not a whole number in range.

```python starter
def read_search(args):
    # this version trusts the input and "cleans" it by deleting characters
    q = args.get("q", "").replace("'", "")
    return {"q": q, "status": args.get("status", "all"), "limit": int(args.get("limit", 20))}
```

```python tests
def test_defaults():
    """Defaults when nothing is sent"""
    expect_call("read_search", [{}], {"q": "", "status": "all", "limit": 20})

def test_quote_is_kept():
    """A surname with a quote stays as typed"""
    result = read_search({"q": "O'Brien can't print"})
    expect(result["q"], "O'Brien can't print", "Do not delete characters: a quote is valid text. Parameters handle it at the sink.")

def test_valid_values():
    """Valid values come back with the right types"""
    expect_call("read_search", [{"q": "vpn", "status": "closed", "limit": "50"}], {"q": "vpn", "status": "closed", "limit": 50})

def test_extra_keys_are_dropped():
    """Fields nobody asked for do not pass through"""
    expect_call("read_search", [{"owner": "bob"}], {"q": "", "status": "all", "limit": 20})

def test_long_q():
    """A search longer than 80 characters is refused"""
    expect_raises("read_search", [{"q": "a" * 81}], ValueError)

def test_unknown_status():
    """An unknown status is refused"""
    expect_raises("read_search", [{"status": "open' OR '1'='1"}], ValueError)

def test_limit_range():
    """A page size outside 1 to 50 is refused"""
    for bad in ["0", "51", "-1", "100000", "ten", ""]:
        expect_raises("read_search", [{"limit": bad}], ValueError)
```

```python solution
def read_search(args):
    q = args.get("q", "")
    status = args.get("status", "all")
    limit = args.get("limit", "20")
    if len(q) > 80:
        raise ValueError("q is too long")
    if status not in ("open", "closed", "all"):
        raise ValueError("unknown status")
    if not (limit.isascii() and limit.isdigit()) or not 1 <= int(limit) <= 50:
        raise ValueError("limit must be 1 to 50")
    return {"q": q, "status": status, "limit": int(limit)}
```

```python wrong
# expect: Do not delete characters
def read_search(args):
    q = args.get("q", "").replace("'", "")
    status = args.get("status", "all")
    limit = int(args.get("limit", "20"))
    if len(q) > 80 or status not in ("open", "closed", "all") or not 1 <= limit <= 50:
        raise ValueError("bad input")
    return {"q": q, "status": status, "limit": limit}
```

```python wrong
# expect: ValueError
def read_search(args):
    q = args.get("q", "")
    status = args.get("status", "all")
    if len(q) > 80 or status not in ("open", "closed", "all"):
        raise ValueError("bad input")
    return {"q": q, "status": status, "limit": int(args.get("limit", "20"))}
```
