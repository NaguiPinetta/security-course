---
title: "Exercise: one shape from two logs"
after: "To search them together, you **normalise**"
---
Write `normalise(line, utc_offset)`. It turns one log line into a dictionary with the keys `time`, `address`, `who`, `action` and `outcome`, or returns `None` for any other line.

There are two formats.

- A **request log** line: `127.0.0.1 - - [22/Dec/2026 23:15:11] "POST /login HTTP/1.1" 401 -`. The time is local, `utc_offset` hours ahead of UTC (1 means 23:15 local is 22:15 UTC). There is no name, so `who` is `None`. `action` is the method and path, such as `"POST /login"`. `outcome` is `"success"` for a status below 400, else `"failure"`.
- An **application event** line: any text, then `security ` and a JSON object. Take `time`, `who`, `what` (as `action`) and `source` (as `address`) from it. `outcome` is `"success"` when `result` is `"success"`, else `"failure"`.

`time` in your answer always looks like `"2026-12-22T22:15:11Z"`. The request log may wrap the quoted text in colour codes (they start with the escape character), so remove those first.

```python starter
import json
import re
from datetime import datetime, timedelta

COLOUR = re.compile(r"\x1b\[[0-9;]*m")
REQUEST = re.compile(r'^(\S+) - - \[([^\]]+)\] "(\S+) (\S+) [^"]*" (\d{3})')

def normalise(line, utc_offset):
    # this version handles only the application event
    if " security {" in line:
        event = json.loads(line.split(" security ", 1)[1])
        return {"time": event["time"], "address": event["source"], "who": event["who"],
                "action": event["what"], "outcome": event["result"]}
    return None
```

```python tests
EVENT = '2026-12-22 23:15:11,636 INFO security {"time": "2026-12-22T22:15:11Z", "event": "login.failure", "who": "bob", "what": "POST /login", "result": "failure", "source": "127.0.0.1", "request_id": "a235"}'
ACCESS = '127.0.0.1 - - [22/Dec/2026 23:15:11] "POST /login HTTP/1.1" 401 -'
ESC = chr(27)

def _want(**change):
    base = {"time": "2026-12-22T22:15:11Z", "address": "127.0.0.1", "who": "bob", "action": "POST /login", "outcome": "failure"}
    base.update(change)
    return base

def test_event():
    """An application event"""
    expect(normalise(EVENT, 1), _want())

def test_request_line():
    """A request log line, with its local time converted to UTC"""
    expect(normalise(ACCESS, 1), _want(who=None), "Convert the local time to UTC and set who to None.")

def test_other_offset():
    """The offset can cross midnight"""
    line = '10.0.0.5 - - [01/Jan/2027 01:30:00] "GET /api/tickets/1 HTTP/1.1" 200 -'
    expect(normalise(line, 2), {"time": "2026-12-31T23:30:00Z", "address": "10.0.0.5", "who": None, "action": "GET /api/tickets/1", "outcome": "success"}, "Subtract the offset from the local time.")

def test_colour():
    """Colour codes around the request are removed"""
    line = '127.0.0.1 - - [22/Dec/2026 23:15:11] "' + ESC + '[31m' + ESC + '[1mPOST /login HTTP/1.1' + ESC + '[0m" 401 -'
    expect(normalise(line, 1), _want(who=None), "Remove the colour codes before matching the line.")

def test_refused_result():
    """Blocked and refused count as failure"""
    expect(normalise(EVENT.replace('"result": "failure"', '"result": "refused"'), 1)["outcome"], "failure", "Only success is a success.")

def test_other_lines():
    """Other lines give None"""
    expect(normalise(" * Running on http://127.0.0.1:5050", 1), None)
    expect(normalise("2026-12-22 23:15:11,636 INFO login attempt name='bob'", 1), None)
```

```python solution
import json
import re
from datetime import datetime, timedelta

COLOUR = re.compile(r"\x1b\[[0-9;]*m")
REQUEST = re.compile(r'^(\S+) - - \[([^\]]+)\] "(\S+) (\S+) [^"]*" (\d{3})')

def normalise(line, utc_offset):
    line = COLOUR.sub("", line)
    if " security {" in line:
        event = json.loads(line.split(" security ", 1)[1])
        return {"time": event["time"], "address": event["source"], "who": event["who"],
                "action": event["what"], "outcome": "success" if event["result"] == "success" else "failure"}
    m = REQUEST.match(line)
    if not m:
        return None
    address, local, method, path, status = m.groups()
    utc = datetime.strptime(local, "%d/%b/%Y %H:%M:%S") - timedelta(hours=utc_offset)
    return {"time": utc.strftime("%Y-%m-%dT%H:%M:%SZ"), "address": address, "who": None,
            "action": f"{method} {path}", "outcome": "success" if int(status) < 400 else "failure"}
```

```python wrong
# expect: Convert the local time to UTC
import json
import re
from datetime import datetime

REQUEST = re.compile(r'^(\S+) - - \[([^\]]+)\] "(\S+) (\S+) [^"]*" (\d{3})')

def normalise(line, utc_offset):
    if " security {" in line:
        event = json.loads(line.split(" security ", 1)[1])
        return {"time": event["time"], "address": event["source"], "who": event["who"],
                "action": event["what"], "outcome": "success" if event["result"] == "success" else "failure"}
    m = REQUEST.match(line)
    if not m:
        return None
    address, local, method, path, status = m.groups()
    when = datetime.strptime(local, "%d/%b/%Y %H:%M:%S")
    return {"time": when.strftime("%Y-%m-%dT%H:%M:%SZ"), "address": address, "who": None,
            "action": f"{method} {path}", "outcome": "success" if int(status) < 400 else "failure"}
```
