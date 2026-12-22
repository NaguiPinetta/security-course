---
title: "Exercise: put the story in order and into phases"
after: "The steps overlap. You may find a second account during recovery and go back to containment."
---
Eight things happened, listed in no order:

- **A.** The service is restored to normal use and watched for a week.
- **B.** The team writes down who is called and who may take the service offline, and tests a restore.
- **C.** An alert shows many failed sign-ins for the admin, then one success.
- **D.** All of the admin's sessions are ended and the password is changed.
- **E.** A review ends with a sign-in limit as a task with an owner and a date.
- **F.** The second account the intruder created is removed.
- **G.** The on-call person reads the logs and declares a security incident.
- **H.** The weak, reused password that let the intruder in is banned and replaced everywhere it was used.

Fill `ORDER` with the eight letters in the order they happened. Fill `PHASE` with one of `"preparation"`, `"detection"`, `"containment"`, `"eradication"`, `"recovery"` or `"lessons learned"` for each letter.

```python starter
ORDER = []  # for example ["A", "B", ...]

PHASE = {
    "A": "",
    "B": "",
    "C": "",
    "D": "",
    "E": "",
    "F": "",
    "G": "",
    "H": "",
}
```

```python tests
RIGHT = {"A": "recovery", "B": "preparation", "C": "detection", "D": "containment",
         "E": "lessons learned", "F": "eradication", "G": "detection", "H": "eradication"}
RANK = ["preparation", "detection", "containment", "eradication", "recovery", "lessons learned"]

def test_phases():
    """Each event is in the right phase"""
    for letter, phase in RIGHT.items():
        got = str(PHASE.get(letter, "")).strip().lower()
        if got != phase:
            raise Fail(f"{letter} is in the wrong phase. Read it again: what is the team doing at that moment?")

def test_all_letters():
    """ORDER holds each letter once"""
    if sorted(ORDER) != sorted(RIGHT):
        raise Fail("ORDER needs the eight letters A to H, each once.")

def test_order():
    """The order follows the phases, and the alert comes before the declaration"""
    if sorted(ORDER) != sorted(RIGHT):
        raise Fail("ORDER needs the eight letters A to H, each once.")
    ranks = [RANK.index(RIGHT[x]) for x in ORDER]
    if ranks != sorted(ranks):
        raise Fail("The order jumps back to an earlier phase. In this story, each phase finishes before the next starts.")
    if ORDER.index("C") > ORDER.index("G"):
        raise Fail("The alert has to arrive before anyone can read the logs and declare an incident.")
```

```python solution
ORDER = ["B", "C", "G", "D", "F", "H", "A", "E"]

PHASE = {
    "A": "recovery",
    "B": "preparation",
    "C": "detection",
    "D": "containment",
    "E": "lessons learned",
    "F": "eradication",
    "G": "detection",
    "H": "eradication",
}
```

```python wrong
# expect: D is in the wrong phase
ORDER = ["B", "C", "G", "D", "F", "H", "A", "E"]
PHASE = {"A": "recovery", "B": "preparation", "C": "detection", "D": "eradication",
         "E": "lessons learned", "F": "eradication", "G": "detection", "H": "eradication"}
```

```python wrong
# expect: jumps back to an earlier phase
ORDER = ["B", "C", "G", "F", "D", "H", "A", "E"]
PHASE = {"A": "recovery", "B": "preparation", "C": "detection", "D": "containment",
         "E": "lessons learned", "F": "eradication", "G": "detection", "H": "eradication"}
```
