---
title: "Exercise: store and verify a password"
after: "leak a little through timing."
timeout: 60
files: {"kdf.py": "import hashlib\nimport hmac\n\n\ndef pbkdf2_hmac(name, password, salt, iterations):\n    \"\"\"PBKDF2 (RFC 8018), one 32-byte block. Uses hashlib where it exists.\n    The loop is a stand-in for the in-browser Python, which lacks it. TOY use only: in real code call hashlib.\"\"\"\n    if hasattr(hashlib, \"pbkdf2_hmac\"):\n        return pbkdf2_hmac(name, password, salt, iterations)\n    if name != \"sha256\":\n        raise ValueError(\"this stand-in only does sha256\")\n    keyed = hmac.new(password, digestmod=\"sha256\")\n\n    def prf(data):\n        h = keyed.copy()\n        h.update(data)\n        return h.digest()\n\n    block = prf(salt + (1).to_bytes(4, \"big\"))\n    total = int.from_bytes(block, \"big\")\n    for _ in range(iterations - 1):\n        block = prf(block)\n        total ^= int.from_bytes(block, \"big\")\n    return total.to_bytes(32, \"big\")\n"}
---
Write two functions with PBKDF2. Real Python has it as `hashlib.pbkdf2_hmac`. The in-browser Python does not, so this exercise provides `kdf.pbkdf2_hmac` with the same arguments. (In a real service, call your framework's or a library's password functions.)

`hash_password(password, iterations=600_000)` returns a string `pbkdf2_sha256$<iterations>$<salt hex>$<hash hex>`, using a new 16-byte salt from `secrets` each time and `pbkdf2_hmac("sha256", password_bytes, salt, iterations)`.

`verify_password(password, stored)` returns `True` or `False`. Take the iterations and salt from `stored`, and compare with `hmac.compare_digest`.

```python starter
import hashlib

def hash_password(password, iterations=600_000):
    # a single fast hash with no salt: replace it
    return hashlib.sha256(password.encode()).hexdigest()

def verify_password(password, stored):
    return hash_password(password) == stored
```

```python tests
from kdf import pbkdf2_hmac

def parts(stored):
    p = stored.split("$")
    if len(p) != 4 or p[0] != "pbkdf2_sha256":
        raise Fail("The stored value should be pbkdf2_sha256$<iterations>$<salt hex>$<hash hex>.")
    return p

def test_round_trip():
    """The right password verifies and a wrong one does not"""
    s = hash_password("correct horse", 1000)
    expect(verify_password("correct horse", s), True, "The right password should verify.")
    expect(verify_password("wrong horse", s), False, "A wrong password should not verify.")

def test_salt():
    """Each call uses a new salt"""
    a, b = hash_password("same", 1000), hash_password("same", 1000)
    if a == b:
        raise Fail("Two users with the same password got the same stored value. Use a new random salt each time.")
    if len(bytes.fromhex(parts(a)[2])) != 16:
        raise Fail("The salt should be 16 random bytes.")

def test_is_pbkdf2():
    """The hash is PBKDF2-HMAC-SHA256 with the stated salt and iterations"""
    _, n, salt, digest = parts(hash_password("pw", 1000))
    expect(digest, pbkdf2_hmac("sha256", b"pw", bytes.fromhex(salt), int(n)).hex(), "The hash does not match PBKDF2 with your salt and iteration count.")

def test_default_cost():
    """The default is at least 600,000 iterations"""
    if int(parts(hash_password("pw"))[1]) < 600_000:
        raise Fail("The default should be at least 600000 iterations.")

def test_stored_iterations():
    """Old values verify with their own iteration count"""
    salt = bytes(range(16))
    old = "pbkdf2_sha256$2000$" + salt.hex() + "$" + pbkdf2_hmac("sha256", b"old pw", salt, 2000).hex()
    expect(verify_password("old pw", old), True, "Read the iterations from the stored value, not from the default.")

def test_constant_time():
    """Digests are compared in constant time"""
    calls("compare_digest", "Compare with hmac.compare_digest, not ==.")
```

```python solution
import hmac
from kdf import pbkdf2_hmac
import secrets

def hash_password(password, iterations=600_000):
    salt = secrets.token_bytes(16)
    digest = pbkdf2_hmac("sha256", password.encode(), salt, iterations)
    return f"pbkdf2_sha256${iterations}${salt.hex()}${digest.hex()}"

def verify_password(password, stored):
    _, iterations, salt, digest = stored.split("$")
    got = pbkdf2_hmac("sha256", password.encode(), bytes.fromhex(salt), int(iterations))
    return hmac.compare_digest(got, bytes.fromhex(digest))
```

```python wrong
# expect: same stored value
import hmac
from kdf import pbkdf2_hmac

def hash_password(password, iterations=600_000):
    digest = pbkdf2_hmac("sha256", password.encode(), b"", iterations)
    return f"pbkdf2_sha256${iterations}$00000000000000000000000000000000${digest.hex()}"

def verify_password(password, stored):
    _, iterations, _, digest = stored.split("$")
    got = pbkdf2_hmac("sha256", password.encode(), b"", int(iterations))
    return hmac.compare_digest(got.hex(), digest)
```

```python wrong
# expect: compare_digest
from kdf import pbkdf2_hmac
import secrets

def hash_password(password, iterations=600_000):
    salt = secrets.token_bytes(16)
    digest = pbkdf2_hmac("sha256", password.encode(), salt, iterations)
    return f"pbkdf2_sha256${iterations}${salt.hex()}${digest.hex()}"

def verify_password(password, stored):
    _, iterations, salt, digest = stored.split("$")
    return pbkdf2_hmac("sha256", password.encode(), bytes.fromhex(salt), int(iterations)).hex() == digest
```
