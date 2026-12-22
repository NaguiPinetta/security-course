---
title: "Exercise: merge logs from different time zones"
after: "Put every entry in **UTC**, one global clock, keep the source and line number beside it, and sort."
---
Three systems write local time, each in its own zone. Write `merge(sources)`. `sources` is a list of `(name, offset, lines)`: `offset` is text such as `"+01:00"`, and each line looks like `"2026-12-22 14:02:11 sign-in succeeded"`.

Return a list of strings `"2026-12-22T13:02:11Z name sign-in succeeded"`, sorted by UTC time. Entries with the same time keep the order in which they were given. Skip lines that don't start with a date and time, such as the middle of a stack trace.

`datetime.fromisoformat("2026-12-22 14:02:11+01:00")` reads a time with its offset. `.astimezone(timezone.utc)` converts it.

```python starter
def merge(sources):
    out = []
    for name, offset, lines in sources:
        for line in lines:
            out.append(f"{line[:10]}T{line[11:19]}Z {name} {line[20:]}")
    return sorted(out)
```

```python tests
def test_offsets():
    """Offsets change the order"""
    got = merge([("app", "+01:00", ["2026-12-22 14:00:00 sign-in"]),
                 ("proxy", "+00:00", ["2026-12-22 13:30:00 request"])])
    expect(got, ["2026-12-22T13:00:00Z app sign-in", "2026-12-22T13:30:00Z proxy request"],
           "Convert each time to UTC with its source's offset, then sort.")

def test_midnight_and_half_hours():
    """The date changes too"""
    got = merge([("eu", "+01:00", ["2026-12-23 00:15:00 export"]),
                 ("in", "+05:30", ["2026-12-23 04:00:00 alert"])])
    expect(got, ["2026-12-22T22:30:00Z in alert", "2026-12-22T23:15:00Z eu export"],
           "The date can change when you convert, and some offsets have half hours.")

def test_stack_trace_skipped():
    """Lines without a time are skipped"""
    got = merge([("app", "+00:00", ["2026-12-22 10:00:00 error", "Traceback (most recent call last):", ""])])
    expect(got, ["2026-12-22T10:00:00Z app error"], "Skip lines that do not start with a date and time.")

def test_same_time_keeps_order():
    """Equal times keep the given order"""
    got = merge([("web", "+00:00", ["2026-12-22 10:00:00 b"]), ("app", "+00:00", ["2026-12-22 10:00:00 a"])])
    expect(got, ["2026-12-22T10:00:00Z web b", "2026-12-22T10:00:00Z app a"],
           "Entries with the same time keep the order they were given: sort by time only.")
```

```python solution
import re
from datetime import datetime, timezone

LINE = re.compile(r"(\d{4}-\d\d-\d\d \d\d:\d\d:\d\d) (.*)")

def merge(sources):
    found = []
    for name, offset, lines in sources:
        for line in lines:
            m = LINE.match(line)
            if not m:
                continue
            when = datetime.fromisoformat(m[1] + offset).astimezone(timezone.utc)
            found.append((when, f"{when:%Y-%m-%dT%H:%M:%SZ} {name} {m[2]}"))
    return [text for _, text in sorted(found, key=lambda item: item[0])]
```

```python wrong
# expect: Skip lines that do not start with a date and time
from datetime import datetime, timezone

def merge(sources):
    found = []
    for name, offset, lines in sources:
        for line in lines:
            try:
                when = datetime.fromisoformat(line[:19] + offset).astimezone(timezone.utc)
            except ValueError:
                when = datetime(1, 1, 1, tzinfo=timezone.utc)
            found.append((when, f"{when:%Y-%m-%dT%H:%M:%SZ} {name} {line[20:]}"))
    return [text for _, text in sorted(found, key=lambda item: item[0])]
```

```python wrong
# expect: keep the order they were given
from datetime import datetime, timezone

def merge(sources):
    found = []
    for name, offset, lines in sources:
        for line in lines:
            if line[:4].isdigit():
                when = datetime.fromisoformat(line[:19] + offset).astimezone(timezone.utc)
                found.append(f"{when:%Y-%m-%dT%H:%M:%SZ} {name} {line[20:]}")
    return sorted(found)
```
