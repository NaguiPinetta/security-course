---
title: "Exercise: which listeners are exposed?"
after: "To know what listens, ask the machine, not the documentation."
---
Write `classify(listener)`. A listener is text such as `"127.0.0.1:5050"`, `"[::1]:631"`, `"*:7000"` or `"192.168.1.20:3000"`: an address, a colon and a port. Return:

- `"local"` for a loopback address,
- `"all"` for every address (`*`, `0.0.0.0` or `[::]`),
- `"one"` for any other single address.

Then write `exposed(listeners)`: the listeners that are not `"local"`, in the order given. The `ipaddress` module can tell you whether an address is loopback.

```python starter
def classify(listener):
    # this only knows one loopback address: finish it
    if listener.startswith("127.0.0.1:"):
        return "local"
    return "one"

def exposed(listeners):
    return []
```

```python tests
def test_loopback():
    """Loopback addresses are local, IPv4 and IPv6"""
    for text in ["127.0.0.1:5050", "127.0.0.53:53", "[::1]:631"]:
        expect_call("classify", [text], "local")

def test_every_address():
    """*, 0.0.0.0 and [::] mean every address"""
    for text in ["*:7000", "0.0.0.0:22", "[::]:80"]:
        expect_call("classify", [text], "all")

def test_one_address():
    """A specific network address"""
    expect_call("classify", ["192.168.1.20:3000"], "one")
    expect_call("classify", ["[2001:db8::7]:443"], "one")

def test_exposed():
    """exposed() keeps everything that is not local"""
    expect_call("exposed", [["127.0.0.1:5432", "*:6379", "[::1]:25", "10.0.0.5:8000"]], ["*:6379", "10.0.0.5:8000"])
```

```python solution
import ipaddress

def classify(listener):
    address = listener.rsplit(":", 1)[0].strip("[]")
    if address == "*":
        return "all"
    ip = ipaddress.ip_address(address)
    if ip.is_loopback:
        return "local"
    return "all" if ip.is_unspecified else "one"

def exposed(listeners):
    return [x for x in listeners if classify(x) != "local"]
```

```python wrong
# expect: classify('127.0.0.53:53') returned
def classify(listener):
    address = listener.rsplit(":", 1)[0]
    if address == "127.0.0.1":
        return "local"
    return "all" if address in ("*", "0.0.0.0", "[::]") else "one"

def exposed(listeners):
    return [x for x in listeners if classify(x) != "local"]
```

```python wrong
# expect: exposed(
import ipaddress

def classify(listener):
    address = listener.rsplit(":", 1)[0].strip("[]")
    if address == "*":
        return "all"
    ip = ipaddress.ip_address(address)
    if ip.is_loopback:
        return "local"
    return "all" if ip.is_unspecified else "one"

def exposed(listeners):
    return [x for x in listeners if classify(x) == "all"]
```
