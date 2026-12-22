---
title: "Exercise: build the search query safely"
after: "Unknown keys fail, and the SQL text only ever contains strings you wrote."
---
Write `build_search(owner, q, sort)`. It returns a pair `(sql, params)` for `sqlite3`: the SQL text with `?` placeholders, and a tuple with the values in order. The search matches titles that contain `q`. `sort` picks the order, and only two choices exist: `"newest"` (`ORDER BY id DESC`) and `"title"` (`ORDER BY title ASC`). Any other `sort` raises `ValueError`.

For example, `build_search("alice", "printer", "newest")` returns
`("SELECT id, title, status FROM tickets WHERE owner = ? AND title LIKE ? ORDER BY id DESC", ("alice", "%printer%"))`.

The hidden tests also send the probe from the lesson, so the SQL text must not change with the user's input.

```python starter
SORTS = {"newest": "id DESC", "title": "title ASC"}

def build_search(owner, q, sort):
    # this version pastes the input into the SQL: rewrite it with ? placeholders
    sql = f"SELECT id, title, status FROM tickets WHERE owner = '{owner}' AND title LIKE '%{q}%' ORDER BY {SORTS.get(sort, sort)}"
    return sql, ()
```

```python tests
PROBE = "%' OR owner='bob' --"
BASE = "SELECT id, title, status FROM tickets WHERE owner = ? AND title LIKE ? ORDER BY "

def test_example():
    """The example from the task"""
    expect_call("build_search", ["alice", "printer", "newest"], (BASE + "id DESC", ("alice", "%printer%")))

def test_probe_is_a_value():
    """The probe from the lesson stays a value: the SQL text does not change"""
    sql, params = build_search("alice", PROBE, "title")
    expect(sql, BASE + "title ASC", "The SQL text must be the same for every search; the user's text goes in params.")
    expect(params, ("alice", "%" + PROBE + "%"))

def test_placeholders_match_params():
    """One ? for each value"""
    sql, params = build_search("bob", "vpn", "title")
    if sql.count("?") != len(params):
        raise Fail(f"The SQL has {sql.count('?')} placeholders but params has {len(params)} values.")

def test_unknown_sort():
    """An unknown sort is refused"""
    expect_raises("build_search", ["alice", "x", "owner; DROP TABLE tickets"], ValueError)
```

```python solution
SORTS = {"newest": "id DESC", "title": "title ASC"}

def build_search(owner, q, sort):
    if sort not in SORTS:
        raise ValueError(f"unknown sort: {sort}")
    sql = "SELECT id, title, status FROM tickets WHERE owner = ? AND title LIKE ? ORDER BY " + SORTS[sort]
    return sql, (owner, f"%{q}%")
```

```python wrong
# expect: The SQL text must be the same for every search
SORTS = {"newest": "id DESC", "title": "title ASC"}

def build_search(owner, q, sort):
    if sort not in SORTS:
        raise ValueError(sort)
    q = q.replace("'", "''")
    sql = f"SELECT id, title, status FROM tickets WHERE owner = ? AND title LIKE '%{q}%' ORDER BY " + SORTS[sort]
    return sql, (owner,)
```

```python wrong
# expect: ValueError
SORTS = {"newest": "id DESC", "title": "title ASC"}

def build_search(owner, q, sort):
    sql = "SELECT id, title, status FROM tickets WHERE owner = ? AND title LIKE ? ORDER BY " + SORTS.get(sort, sort)
    return sql, (owner, f"%{q}%")
```
