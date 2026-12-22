---
title: "Exercise: a secret loader that fails closed"
after: "raises an error that names the setting and never shows the value."
---
Write `load_secret(env, name)`. `env` is a dictionary such as `os.environ`.

1. If `env` has `<name>_FILE`, read that file and strip the whitespace around the value. A file wins over a variable.
2. Otherwise take `env[name]`.
3. If there is no value, or it is shorter than 32 characters, raise `RuntimeError`. The message contains `name` and never the value.

No defaults and no generated values.

```python starter
import secrets

def load_secret(env, name):
    # fails open: a missing setting gets a fresh random value and nobody is told
    return env.get(name) or secrets.token_hex(32)
```

```python tests
from pathlib import Path

LONG = "x" * 40

def test_variable():
    """A good value from the variable"""
    expect_call("load_secret", [{"APP_KEY": LONG}, "APP_KEY"], LONG)

def test_file_wins():
    """A file wins over the variable, and the newline is stripped"""
    Path("app.key").write_text("y" * 40 + "\n", encoding="utf-8")
    expect_call("load_secret", [{"APP_KEY": LONG, "APP_KEY_FILE": "app.key"}, "APP_KEY"], "y" * 40)

def test_missing():
    """A missing setting stops the program"""
    expect_raises("load_secret", [{}, "APP_KEY"], RuntimeError)

def test_short_and_quiet():
    """A short value is refused, and the message names the setting without the value"""
    try:
        load_secret({"APP_KEY": "too-short-value"}, "APP_KEY")
    except RuntimeError as e:
        if "too-short-value" in str(e):
            raise Fail("The error message contains the secret value.")
        if "APP_KEY" not in str(e):
            raise Fail("The error message should name the setting, APP_KEY.")
        return
    raise Fail("A value under 32 characters must raise RuntimeError.")
```

```python solution
from pathlib import Path

def load_secret(env, name):
    path = env.get(name + "_FILE")
    value = Path(path).read_text(encoding="utf-8").strip() if path else env.get(name)
    if not value or len(value) < 32:
        raise RuntimeError(f"{name} is missing or shorter than 32 characters")
    return value
```

```python wrong
# expect: The error message contains the secret value
from pathlib import Path

def load_secret(env, name):
    path = env.get(name + "_FILE")
    value = Path(path).read_text(encoding="utf-8").strip() if path else env.get(name)
    if not value or len(value) < 32:
        raise RuntimeError(f"bad {name}: {value}")
    return value
```
