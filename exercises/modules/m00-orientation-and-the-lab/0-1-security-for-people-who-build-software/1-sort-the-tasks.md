---
title: "Exercise: which question does it answer?"
after: "People often start with the second question and buy a tool."
---
A team has a list of security tasks. File each one under the question it answers: `"foresee"` (what can go wrong here?), `"prevent"` (how do we stop it, or make it hurt less?) or `"notice"` (how will we know, and what then?).

Complete the dictionary `FILED`. The keys are already there. Replace each `"?"`.

```python starter
FILED = {
    "draw the service and mark where outside data comes in": "foresee",
    "require a second factor for administrators": "?",
    "alert when one account fails to sign in 50 times": "?",
    "practise the incident runbook with the team": "?",
    "list what an attacker could do with a stolen cookie": "?",
    "give the app a database account that cannot drop tables": "?",
}
```

```python tests
ANSWERS = {
    "draw the service and mark where outside data comes in": "foresee",
    "require a second factor for administrators": "prevent",
    "alert when one account fails to sign in 50 times": "notice",
    "practise the incident runbook with the team": "notice",
    "list what an attacker could do with a stolen cookie": "foresee",
    "give the app a database account that cannot drop tables": "prevent",
}

def test_words():
    """Only the three words are used"""
    for task, word in FILED.items():
        if word not in ("foresee", "prevent", "notice"):
            raise Fail(f"'{task}' is filed under '{word}'. Use foresee, prevent or notice.")

def test_foresee():
    """What can go wrong here?"""
    for task, word in ANSWERS.items():
        if word == "foresee" and FILED.get(task) != word:
            raise Fail(f"'{task}' looks for trouble before anything is built or changed. That is the first question.")

def test_prevent():
    """How do we stop it, or make it hurt less?"""
    for task, word in ANSWERS.items():
        if word == "prevent" and FILED.get(task) != word:
            raise Fail(f"'{task}' stops an attack or limits its damage. That is the second question.")

def test_notice():
    """How will we know, and what then?"""
    for task, word in ANSWERS.items():
        if word == "notice" and FILED.get(task) != word:
            raise Fail(f"'{task}' is about finding out, or about what happens next. That is the third question.")
```

```python solution
FILED = {
    "draw the service and mark where outside data comes in": "foresee",
    "require a second factor for administrators": "prevent",
    "alert when one account fails to sign in 50 times": "notice",
    "practise the incident runbook with the team": "notice",
    "list what an attacker could do with a stolen cookie": "foresee",
    "give the app a database account that cannot drop tables": "prevent",
}
```

```python wrong
# expect: That is the third question.
FILED = {
    "draw the service and mark where outside data comes in": "foresee",
    "require a second factor for administrators": "prevent",
    "alert when one account fails to sign in 50 times": "prevent",
    "practise the incident runbook with the team": "notice",
    "list what an attacker could do with a stolen cookie": "foresee",
    "give the app a database account that cannot drop tables": "prevent",
}
```
