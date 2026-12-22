---
title: "Exercise: write inside the slot"
after: "Safe languages also do not fix the other bugs in this module."
---
Write `write_field(memory, start, size, data)`. `memory` is a `bytearray`, and the slot is the `size` bytes beginning at position `start`. Copy `data` into the beginning of the slot, in place, and return nothing.

Raise `ValueError`, and change nothing, when `data` is longer than the slot, or when the slot does not lie fully inside `memory` (negative `start` or `size` included). The length of `memory` must never change.

Watch out: Python's slices do not raise for positions out of range, and `memory[2:4] = b"abcd"` makes the array grow.

```python starter
def write_field(memory, start, size, data):
    # no checks yet
    memory[start:start + len(data)] = data
```

```python tests
def test_fits():
    """Data that fits is written, the rest is untouched"""
    m = bytearray(b"--------user")
    write_field(m, 0, 8, b"alice")
    expect(bytes(m), b"alice---user")

def test_exact_fit():
    """Data exactly as long as the slot fits"""
    m = bytearray(b"--------user")
    write_field(m, 8, 4, b"boss")
    expect(bytes(m), b"--------boss")

def test_too_long():
    """Data longer than the slot is refused"""
    m = bytearray(b"--------user")
    expect_raises("write_field", [m, 0, 8, b"AAAAAAAAboss"], ValueError)
    expect(bytes(m), b"--------user", "A refused write must change nothing.")

def test_negative_start():
    """A negative start is refused"""
    m = bytearray(b"--------user")
    expect_raises("write_field", [m, -4, 4, b"boss"], ValueError, "Negative positions count from the end in Python.")

def test_slot_past_the_end():
    """A slot that sticks out of the memory is refused"""
    m = bytearray(b"--------user")
    expect_raises("write_field", [m, 10, 4, b"boss"], ValueError, "The memory must not grow.")
    expect(len(m), 12, "The memory must not grow.")
```

```python solution
def write_field(memory, start, size, data):
    if start < 0 or size < 0 or start + size > len(memory):
        raise ValueError("the slot is outside the memory")
    if len(data) > size:
        raise ValueError("the data is longer than the slot")
    memory[start:start + len(data)] = data
```

```python wrong
# expect: Negative positions
def write_field(memory, start, size, data):
    if len(data) > size or start + size > len(memory):
        raise ValueError("too long")
    memory[start:start + len(data)] = data
```

```python wrong
# expect: must not grow
def write_field(memory, start, size, data):
    if start < 0 or len(data) > size:
        raise ValueError("too long")
    memory[start:start + len(data)] = data
```
