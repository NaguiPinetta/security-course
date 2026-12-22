---
title: "Exercise: who pulls this package in?"
after: "A lockfile or a tool can print this graph; reading it tells you which line of yours to change."
---
`graph` maps a name to the list of packages it needs directly. Write `paths_to(graph, root, target)`. It returns every path from `root` down to `target`, each as a list of names, with the list of paths sorted. A name missing from `graph` needs nothing. If nothing leads to `target`, return `[]`. Real graphs can contain a cycle (A needs B, B needs A), so never visit a name twice in the same path.

For example, with `{"app": ["web", "cli"], "web": ["text"], "cli": []}`, `paths_to(graph, "app", "text")` returns `[["app", "web", "text"]]`.

```python starter
def paths_to(graph, root, target):
    # this version only looks at direct dependencies: follow the chain all the way down
    if target in graph.get(root, []):
        return [[root, target]]
    return []
```

```python tests
LAB = {
    "helpdesk-lab": ["flask"],
    "flask": ["blinker", "click", "itsdangerous", "jinja2", "markupsafe", "werkzeug"],
    "jinja2": ["markupsafe"],
    "werkzeug": ["markupsafe"],
}

def test_direct():
    """A direct dependency has a path of two names"""
    expect_call("paths_to", [LAB, "helpdesk-lab", "flask"], [["helpdesk-lab", "flask"]])

def test_transitive():
    """markupsafe arrives by three routes"""
    expect_call("paths_to", [LAB, "helpdesk-lab", "markupsafe"], [
        ["helpdesk-lab", "flask", "jinja2", "markupsafe"],
        ["helpdesk-lab", "flask", "markupsafe"],
        ["helpdesk-lab", "flask", "werkzeug", "markupsafe"],
    ])

def test_absent():
    """A package nothing needs gives an empty list"""
    expect_call("paths_to", [LAB, "helpdesk-lab", "requests"], [])

def test_cycle():
    """A cycle does not loop for ever"""
    expect_call("paths_to", [{"a": ["b"], "b": ["a", "c"]}, "a", "c"], [["a", "b", "c"]])
```

```python solution
def paths_to(graph, root, target):
    found = []

    def walk(name, path):
        for child in graph.get(name, []):
            if child in path:
                continue
            if child == target:
                found.append(path + [child])
            else:
                walk(child, path + [child])

    walk(root, [root])
    return sorted(found)
```

```python wrong
# expect: markupsafe
def paths_to(graph, root, target):
    seen = set()

    def walk(name, path):
        if name == target:
            return [path]
        for child in graph.get(name, []):
            if child in seen:
                continue
            seen.add(child)
            found = walk(child, path + [child])
            if found:
                return found
        return []

    return walk(root, [root])
```
