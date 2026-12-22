---
title: "Exercise: first match wins, default deny"
after: "fails for everything you did not think of."
---
Write `decide(rules, source, destination, port)`, returning `"allow"` or `"deny"`.

Each rule is a tuple `(action, source_cidr, destination_cidr, port)`. `port` is a number or `"any"`. Read the rules in order. The **first** rule whose source, destination and port all match decides. If none matches, the answer is `"deny"`.

The `ipaddress` module does the CIDR work: `ip_address(source) in ip_network(cidr)`.

```python starter
import ipaddress

def decide(rules, source, destination, port):
    # this ignores the destination and allows when nothing matches
    for action, src, dst, p in rules:
        if ipaddress.ip_address(source) in ipaddress.ip_network(src) and p == port:
            return action
    return "allow"
```

```python tests
RULES = [
    ("deny", "203.0.113.0/24", "0.0.0.0/0", "any"),
    ("allow", "0.0.0.0/0", "10.0.1.10/32", 443),
    ("allow", "10.0.1.0/24", "10.0.2.0/24", 8000),
    ("allow", "10.0.2.0/24", "10.0.3.5/32", 5432),
]

def test_allowed_path():
    """Each step of the three zones is allowed"""
    expect_call("decide", [RULES, "198.51.100.7", "10.0.1.10", 443], "allow")
    expect_call("decide", [RULES, "10.0.1.10", "10.0.2.20", 8000], "allow")
    expect_call("decide", [RULES, "10.0.2.20", "10.0.3.5", 5432], "allow")

def test_default_deny():
    """What no rule allows is refused"""
    expect_call("decide", [RULES, "198.51.100.7", "10.0.3.5", 5432], "deny")
    expect_call("decide", [[], "10.0.1.10", "10.0.2.20", 8000], "deny")

def test_destination_and_egress():
    """The destination counts: the database may not call out"""
    expect_call("decide", [RULES, "10.0.3.5", "198.51.100.7", 443], "deny")
    expect_call("decide", [RULES, "198.51.100.7", "10.0.3.5", 443], "deny")

def test_order():
    """The first match wins, in both directions"""
    expect_call("decide", [RULES, "203.0.113.9", "10.0.1.10", 443], "deny")
    expect_call("decide", [list(reversed(RULES)), "203.0.113.9", "10.0.1.10", 443], "allow")
```

```python solution
import ipaddress

def decide(rules, source, destination, port):
    src_ip = ipaddress.ip_address(source)
    dst_ip = ipaddress.ip_address(destination)
    for action, src, dst, p in rules:
        if src_ip in ipaddress.ip_network(src) and dst_ip in ipaddress.ip_network(dst) and p in (port, "any"):
            return action
    return "deny"
```

```python wrong
# expect: '203.0.113.9'
import ipaddress

def decide(rules, source, destination, port):
    matched = [a for a, src, dst, p in rules
               if ipaddress.ip_address(source) in ipaddress.ip_network(src)
               and ipaddress.ip_address(destination) in ipaddress.ip_network(dst) and p in (port, "any")]
    return "deny" if "deny" in matched or not matched else "allow"
```
