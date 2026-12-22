---
title: "Exercise: a password policy that follows the guidance"
after: "Each rule you drop or add changes what people type."
---
Write `check_password(password, username, service, blocklist, mfa)`. It returns a list of problems, empty when the password is accepted.

- `"too short"`: fewer than 15 characters when the password is the only factor (`mfa` is `False`), fewer than 8 when it is one of two factors (`mfa` is `True`).
- `"too long"`: more than 128 characters (this policy's maximum; the guidance asks you to allow at least 64).
- `"blocked"`: the whole password equals an entry of `blocklist`, the `username` or the `service` name, ignoring upper and lower case. `blocklist` entries are lower case.

No composition rules. Don't trim or cut the password. Spaces and non-English characters count like any other.

For example, `check_password("correct horse battery", "alice", "helpdesk", ["password"], False)` returns `[]`.

```python starter
def check_password(password, username, service, blocklist, mfa):
    # this is the old style of rule: rewrite it
    problems = []
    password = password.strip()[:20]
    if len(password) < 8:
        problems.append("too short")
    if not any(c.isdigit() for c in password) or not any(c.isupper() for c in password):
        problems.append("needs a digit and a capital")
    return problems
```

```python tests
BLOCK = ["password", "passwordpassword", "123456789012345"]

def test_passphrase():
    """A long passphrase with no digits or capitals is accepted"""
    expect_call("check_password", ["correct horse battery", "alice", "helpdesk", BLOCK, False], [])

def test_length_depends_on_mfa():
    """15 characters alone, 8 with a second factor"""
    expect(check_password("tulip-harbor", "alice", "helpdesk", BLOCK, False), ["too short"])
    expect(check_password("tulip-harbor", "alice", "helpdesk", BLOCK, True), [])
    expect(check_password("tulip-h", "alice", "helpdesk", BLOCK, True), ["too short"])

def test_blocklist():
    """A listed password is blocked, in any case"""
    expect(check_password("PasswordPassword", "alice", "helpdesk", BLOCK, False), ["blocked"])

def test_context_words():
    """The user name and the service name are blocked too"""
    expect(check_password("Helpdesk", "alice", "helpdesk", BLOCK, True), ["blocked"])
    expect(check_password("alice.example", "alice.example", "helpdesk", BLOCK, True), ["blocked"])

def test_whole_password_only():
    """Only the whole password is compared, not pieces of it"""
    expect(check_password("my password is a green kettle", "alice", "helpdesk", BLOCK, False), [],
           "Compare the whole password with the blocklist, not substrings of it.")

def test_long_passwords():
    """64 characters are fine, 129 are not, and nothing is cut off"""
    expect(check_password("k" * 64, "alice", "helpdesk", BLOCK, False), [])
    expect(check_password("k" * 129, "alice", "helpdesk", BLOCK, False), ["too long"], "Don't cut the password: refuse it when it is over 128 characters.")
```

```python solution
def check_password(password, username, service, blocklist, mfa):
    problems = []
    if len(password) < (8 if mfa else 15):
        problems.append("too short")
    if len(password) > 128:
        problems.append("too long")
    if password.lower() in set(blocklist) | {username.lower(), service.lower()}:
        problems.append("blocked")
    return problems
```

```python wrong
# expect: not substrings
def check_password(password, username, service, blocklist, mfa):
    problems = []
    if len(password) < (8 if mfa else 15):
        problems.append("too short")
    if len(password) > 128:
        problems.append("too long")
    low = password.lower()
    if any(word in low for word in list(blocklist) + [username.lower(), service.lower()]):
        problems.append("blocked")
    return problems
```

```python wrong
# expect: Don't cut the password
def check_password(password, username, service, blocklist, mfa):
    password = password[:64]
    problems = []
    if len(password) < (8 if mfa else 15):
        problems.append("too short")
    if password.lower() in set(blocklist) | {username.lower(), service.lower()}:
        problems.append("blocked")
    return problems
```
