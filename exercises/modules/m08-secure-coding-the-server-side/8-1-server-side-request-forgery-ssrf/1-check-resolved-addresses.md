---
title: "Exercise: check the resolved addresses"
after: "and connect to that same address."
---
A name has been resolved to a list of IP addresses (text). Write `may_connect(addresses)`. It returns `True` only if the list is not empty and **every** address is a public one. Loopback, private, link-local (where metadata services live), unspecified and multicast addresses are refused, in IPv4 and IPv6. Text that is not an IP address is refused too.

For example, `may_connect(["93.184.215.14"])` is `True`, and `may_connect(["93.184.215.14", "127.0.0.1"])` is `False`.

The `ipaddress` module is available. This is the address check only: a real fetcher must then connect to one of the checked addresses.

```python starter
def may_connect(addresses):
    # this version only looks for the obvious one: fix it
    return "127.0.0.1" not in addresses
```

```python tests
def test_public():
    """Public addresses are allowed"""
    expect_call("may_connect", [["93.184.215.14"]], True)
    expect_call("may_connect", [["93.184.215.14", "2606:4700::1111"]], True)

def test_one_bad_address_is_enough():
    """One private address among public ones refuses the lot"""
    expect_call("may_connect", [["93.184.215.14", "127.0.0.1"]], False, "Every address must be public.")

def test_inside_addresses():
    """Loopback, private and link-local addresses are refused"""
    for a in ["127.0.0.2", "10.0.0.5", "192.168.1.10", "172.16.0.1", "169.254.169.254", "0.0.0.0", "::1", "fd00::1", "fe80::1", "::ffff:127.0.0.1"]:
        expect_call("may_connect", [[a]], False, f"{a} is not a public address.")

def test_multicast():
    """Multicast is refused"""
    expect_call("may_connect", [["224.0.0.251"]], False, "Multicast is not a public web server.")

def test_empty_and_junk():
    """Nothing resolved, or not an address, is refused"""
    expect_call("may_connect", [[]], False, "An empty list must be refused: deny by default.")
    expect_call("may_connect", [["localhost"]], False)
```

```python solution
import ipaddress

def may_connect(addresses):
    if not addresses:
        return False
    for text in addresses:
        try:
            ip = ipaddress.ip_address(text)
        except ValueError:
            return False
        if not ip.is_global or ip.is_multicast:
            return False
    return True
```

```python wrong
# expect: Every address must be public
import ipaddress

def may_connect(addresses):
    try:
        return any(ipaddress.ip_address(a).is_global for a in addresses)
    except ValueError:
        return False
```

```python wrong
# expect: An empty list must be refused
import ipaddress

def may_connect(addresses):
    try:
        return all(ipaddress.ip_address(a).is_global and not ipaddress.ip_address(a).is_multicast for a in addresses)
    except ValueError:
        return False
```
