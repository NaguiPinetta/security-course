---
title: "Exercise: redact a log line"
after: "a redactor only knows the shapes you taught it."
---
Write `redact(line)`. It returns the log line with every secret value replaced by `[REDACTED]`, and everything else unchanged.

Handle three shapes:

- `password=...`, `token=...`, `api_key=...` and `secret=...`, in any mix of capitals. The value ends at a space or at `&`.
- `Authorization: Bearer <value>`. The value ends at a space.
- A password inside a URL, as in `postgres://app:<value>@example.com/helpdesk`.

For example, `redact("login name=alice password=not-a-real-one ok")` returns `"login name=alice password=[REDACTED] ok"`.

```python starter
import re

def redact(line):
    # this only handles one shape, and it throws away the rest of the line
    return re.sub(r"password=.*", "password=[REDACTED]", line)
```

```python tests
def test_example():
    """The example from the task"""
    expect_call("redact", ["login name=alice password=not-a-real-one ok"], "login name=alice password=[REDACTED] ok")

def test_other_keys_and_capitals():
    """token, api_key and secret, in any case, and more than one in a line"""
    expect(redact("GET /x?Token=abc&page=2 api_key=def SECRET=ghi"), "GET /x?Token=[REDACTED]&page=2 api_key=[REDACTED] SECRET=[REDACTED]")

def test_bearer():
    """The bearer token in a header"""
    expect(redact("headers Authorization: Bearer aaa.bbb.ccc status=200"), "headers Authorization: Bearer [REDACTED] status=200")

def test_url_password():
    """The password inside a connection string"""
    expect(redact("db=postgres://app:not-a-real-one@example.com/helpdesk retry=1"), "db=postgres://app:[REDACTED]@example.com/helpdesk retry=1")

def test_leaves_the_rest():
    """Names, IDs and ordinary URLs stay readable"""
    line = "user=alice ticket=7 token_count=3 url=http://127.0.0.1:5050/health"
    expect(redact(line), line, "Lines without a secret must not change: you need them in an incident.")
```

```python solution
import re

KEY_VALUE = re.compile(r"\b(password|token|api_key|secret)=[^ &]+", re.IGNORECASE)
BEARER = re.compile(r"(Authorization: Bearer )\S+", re.IGNORECASE)
URL_PASSWORD = re.compile(r"(://[^/\s:@]+:)[^/\s@]+(@)")

def redact(line):
    line = KEY_VALUE.sub(r"\1=[REDACTED]", line)
    line = BEARER.sub(r"\1[REDACTED]", line)
    return URL_PASSWORD.sub(r"\1[REDACTED]\2", line)
```

```python wrong
# expect: Lines without a secret must not change
import re

def redact(line):
    line = re.sub(r"(password|token\w*|api_key|secret)=[^ &]+", r"\1=[REDACTED]", line, flags=re.IGNORECASE)
    line = re.sub(r"(Authorization: Bearer )\S+", r"\1[REDACTED]", line)
    return re.sub(r"(://[^/\s:@]+:)[^/\s@]+(@)", r"\1[REDACTED]\2", line)
```
