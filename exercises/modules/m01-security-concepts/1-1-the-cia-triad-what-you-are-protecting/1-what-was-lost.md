---
title: "Exercise: which property was lost?"
after: "spends the same effort on the canteen menu"
---
Six things went wrong. For each one, say which property was lost: `"C"` for confidentiality, `"I"` for integrity or `"A"` for availability. The first one is done.

```python starter
LOST = {
    "a colleague reads salary files left on a shared drive": "C",
    "a script rounds every invoice up by one cent": "?",
    "the booking page is offline on the busiest day": "?",
    "someone edits a grade in the school database": "?",
    "a backup with customer names is lost on a train": "?",
    "staff are locked out because the sign-in service is down": "?",
}
```

```python tests
ANSWERS = {
    "a colleague reads salary files left on a shared drive": "C",
    "a script rounds every invoice up by one cent": "I",
    "the booking page is offline on the busiest day": "A",
    "someone edits a grade in the school database": "I",
    "a backup with customer names is lost on a train": "C",
    "staff are locked out because the sign-in service is down": "A",
}
WHY = {
    "C": "somebody can read what they should not",
    "I": "the data is no longer correct, or was changed by the wrong hand",
    "A": "nothing leaked or changed, but people cannot use it",
}

def check_letter(letter):
    for incident, want in ANSWERS.items():
        got = LOST.get(incident)
        if want == letter and got != want:
            raise Fail(f"'{incident}': you wrote {got!r}. Look again: {WHY[want]}.")

def test_confidentiality():
    """Confidentiality: who could read it?"""
    check_letter("C")

def test_integrity():
    """Integrity: is it still correct?"""
    check_letter("I")

def test_availability():
    """Availability: can people use it?"""
    check_letter("A")
```

```python solution
LOST = {
    "a colleague reads salary files left on a shared drive": "C",
    "a script rounds every invoice up by one cent": "I",
    "the booking page is offline on the busiest day": "A",
    "someone edits a grade in the school database": "I",
    "a backup with customer names is lost on a train": "C",
    "staff are locked out because the sign-in service is down": "A",
}
```

```python wrong
# expect: the data is no longer correct
LOST = {
    "a colleague reads salary files left on a shared drive": "C",
    "a script rounds every invoice up by one cent": "I",
    "the booking page is offline on the busiest day": "A",
    "someone edits a grade in the school database": "C",
    "a backup with customer names is lost on a train": "C",
    "staff are locked out because the sign-in service is down": "A",
}
```
