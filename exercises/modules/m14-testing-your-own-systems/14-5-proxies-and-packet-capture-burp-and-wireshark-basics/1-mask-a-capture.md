---
title: "Exercise: mask a captured request"
after: "Treat the file like a copy of the database"
---
Write `mask(text)`. `text` is a captured request: a request line, header lines, an empty line, then a form body such as `name=alice&password=secret`. Return the same text with:

- the value of the `Cookie` and `Authorization` headers replaced by `<hidden>`, whatever the capital letters of the header name;
- the value of the body fields `password`, `token` and `csrf_token` replaced by `<hidden>`.

Everything else stays as it was.

```python starter
def mask(text):
    # this version only hides a header written exactly "Cookie": finish it
    lines = text.split("\n")
    return "\n".join("Cookie: <hidden>" if line.startswith("Cookie:") else line for line in lines)
```

```python tests
REQUEST = """POST /login HTTP/1.1
Host: 127.0.0.1:5050
cookie: session=sample-value
AUTHORIZATION: Bearer sample-value
Content-Type: application/x-www-form-urlencoded

name=alice&password=sample-value&csrf_token=sample-value&token=sample-value"""

def test_headers():
    """Secret headers are hidden, whatever their capitals"""
    out = mask(REQUEST)
    expect("cookie: <hidden>" in out and "AUTHORIZATION: <hidden>" in out, True, "Compare header names without caring about capitals, and keep the name.")

def test_body():
    """Secret body fields are hidden"""
    expect(mask(REQUEST).split("\n")[-1], "name=alice&password=<hidden>&csrf_token=<hidden>&token=<hidden>", "Hide password, token and csrf_token in the body, and keep the other fields.")

def test_nothing_else_changes():
    """A request with no secrets stays the same"""
    text = "GET /health HTTP/1.1\nHost: 127.0.0.1:5050\n"
    expect(mask(text), text, "Only secrets change.")
```

```python solution
def mask(text):
    head, sep, body = text.partition("\n\n")
    lines = []
    for line in head.split("\n"):
        name, colon, _ = line.partition(":")
        lines.append(f"{name}: <hidden>" if colon and name.lower() in ("cookie", "authorization") else line)
    fields = []
    for field in body.split("&"):
        name, eq, _ = field.partition("=")
        fields.append(f"{name}=<hidden>" if eq and name in ("password", "token", "csrf_token") else field)
    return "\n".join(lines) + sep + "&".join(fields)
```

```python wrong
# expect: Hide password, token and csrf_token in the body
def mask(text):
    lines = []
    for line in text.split("\n"):
        name, colon, _ = line.partition(":")
        lines.append(f"{name}: <hidden>" if colon and name.lower() in ("cookie", "authorization") else line)
    return "\n".join(lines)
```
