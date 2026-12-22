---
title: "Exercise: flag the insecure endpoints"
after: "Plain traffic on loopback is a narrower case"
---
Write `findings(urls)` for the addresses found in a configuration. Return a list of `(url, replacement)` pairs, in order, for every address that uses a plain protocol **and** leaves the machine.

| Scheme | Replacement |
|---|---|
| `http` | `https` |
| `ws` | `wss` |
| `ftp` | `sftp` |
| `telnet` | `ssh` |
| `ldap` | `ldaps` |

An address whose host is `127.0.0.1`, `localhost` or `::1` is not reported. `urllib.parse.urlsplit(url)` gives you `.scheme` and `.hostname`.

```python starter
def findings(urls):
    # only catches lower-case http, and even loopback
    return [(u, "https") for u in urls if u.startswith("http:")]
```

```python tests
def test_each_scheme():
    """Every plain scheme gets its replacement"""
    urls = ["http://api.example.com/", "ws://chat.example.com/", "ftp://files.example.com/", "telnet://switch.example.com", "ldap://dir.example.com:389"]
    expect_call("findings", [urls], list(zip(urls, ["https", "wss", "sftp", "ssh", "ldaps"])))

def test_secure_ones():
    """Addresses that already use the replacement are not reported"""
    expect_call("findings", [["https://example.com", "ldaps://dir.example.com", "sftp://files.example.com", "wss://example.com"]], [])

def test_loopback():
    """Loopback does not leave the machine"""
    expect_call("findings", [["http://127.0.0.1:5050/", "http://localhost/x", "http://[::1]:8000/"]], [])

def test_tricky():
    """Capitals count, and a name that only starts like localhost is outside"""
    urls = ["HTTP://API.example.com", "http://localhost.example.com/", "http://127.0.0.1.example.com/"]
    expect_call("findings", [urls], [(u, "https") for u in urls])
```

```python solution
from urllib.parse import urlsplit

BETTER = {"http": "https", "ws": "wss", "ftp": "sftp", "telnet": "ssh", "ldap": "ldaps"}

def findings(urls):
    found = []
    for url in urls:
        parts = urlsplit(url)
        if parts.scheme in BETTER and parts.hostname not in ("127.0.0.1", "localhost", "::1"):
            found.append((url, BETTER[parts.scheme]))
    return found
```

```python wrong
# expect: findings(['HTTP://API.example.com'
BETTER = {"http": "https", "ws": "wss", "ftp": "sftp", "telnet": "ssh", "ldap": "ldaps"}

def findings(urls):
    found = []
    for url in urls:
        scheme, _, rest = url.partition("://")
        if scheme.lower() in BETTER and not rest.startswith(("127.0.0.1", "localhost", "[::1]")):
            found.append((url, BETTER[scheme.lower()]))
    return found
```
