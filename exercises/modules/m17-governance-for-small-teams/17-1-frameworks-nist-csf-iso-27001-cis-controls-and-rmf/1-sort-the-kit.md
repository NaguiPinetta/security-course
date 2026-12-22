---
title: "Exercise: sort the kit under the CSF functions"
after: "You write the function that groups the tools by CSF function and shows the empty ones."
---
`MAP` lists the course's kit tools. Give each one a CSF 2.0 function: `Govern`, `Identify`, `Protect`, `Detect`, `Respond` or `Recover`. Some fit more than one, and any sensible choice passes.

Then fix `by_function(mapping)`. It returns a dictionary with all six functions, each with its sorted list of tools, and an empty list where there is none.

```python starter
FUNCTIONS = ["Govern", "Identify", "Protect", "Detect", "Respond", "Recover"]

MAP = {
    "rules-of-engagement": "",
    "risk-register": "",
    "exposure-map": "",
    "crypto-choices": "",
    "threat-model": "",
    "identity-baseline": "",
    "api-security-checklist": "",
    "input-output-standard": "",
    "pr-security-review": "",
    "secrets-rotation-policy": "",
    "dependency-sbom-policy": "",
    "secure-ci-pipeline": "",
    "platform-controls-map": "",
    "logging-detection-plan": "",
    "vuln-management-plan": "",
    "incident-runbook": "",
    "ai-threat-addendum": "",
    "control-map": "",
}

def by_function(mapping):
    # return {function: sorted list of tools}, with all six functions, even empty ones
    result = {}
    for tool, function in mapping.items():
        result.setdefault(function, []).append(tool)
    return result
```

```python tests
ALLOWED = {
    "rules-of-engagement": {"Govern", "Identify"},
    "risk-register": {"Govern", "Identify"},
    "exposure-map": {"Identify"},
    "crypto-choices": {"Protect"},
    "threat-model": {"Identify"},
    "identity-baseline": {"Protect"},
    "api-security-checklist": {"Protect", "Identify"},
    "input-output-standard": {"Protect"},
    "pr-security-review": {"Protect"},
    "secrets-rotation-policy": {"Protect"},
    "dependency-sbom-policy": {"Identify", "Protect", "Govern"},
    "secure-ci-pipeline": {"Protect", "Detect"},
    "platform-controls-map": {"Govern", "Identify", "Protect"},
    "logging-detection-plan": {"Detect"},
    "vuln-management-plan": {"Identify", "Protect"},
    "incident-runbook": {"Respond", "Recover"},
    "ai-threat-addendum": {"Identify"},
    "control-map": {"Govern"},
}

def test_every_tool_sorted():
    """Every tool has a sensible function"""
    for tool, ok in ALLOWED.items():
        got = MAP.get(tool)
        if got not in ok:
            raise Fail(f"Look again at {tool}: you put it under {got!r}. Ask which plain question it answers.")

def test_all_six():
    """All six functions appear, even the empty ones"""
    got = by_function({"incident-runbook": "Respond"})
    expect(sorted(got), ["Detect", "Govern", "Identify", "Protect", "Recover", "Respond"], "Return all six functions, so an empty one shows.")
    expect(got["Recover"], [])

def test_grouping():
    """Tools are grouped and sorted"""
    got = by_function({"b": "Protect", "a": "Protect", "c": "Detect"})
    expect(got["Protect"], ["a", "b"])
    expect(got["Detect"], ["c"])
```

```python solution
FUNCTIONS = ["Govern", "Identify", "Protect", "Detect", "Respond", "Recover"]

MAP = {
    "rules-of-engagement": "Govern",
    "risk-register": "Govern",
    "exposure-map": "Identify",
    "crypto-choices": "Protect",
    "threat-model": "Identify",
    "identity-baseline": "Protect",
    "api-security-checklist": "Protect",
    "input-output-standard": "Protect",
    "pr-security-review": "Protect",
    "secrets-rotation-policy": "Protect",
    "dependency-sbom-policy": "Identify",
    "secure-ci-pipeline": "Protect",
    "platform-controls-map": "Govern",
    "logging-detection-plan": "Detect",
    "vuln-management-plan": "Identify",
    "incident-runbook": "Respond",
    "ai-threat-addendum": "Identify",
    "control-map": "Govern",
}

def by_function(mapping):
    return {f: sorted(t for t, got in mapping.items() if got == f) for f in FUNCTIONS}
```

```python wrong
# expect: Return all six functions
FUNCTIONS = ["Govern", "Identify", "Protect", "Detect", "Respond", "Recover"]

MAP = {
    "rules-of-engagement": "Govern",
    "risk-register": "Govern",
    "exposure-map": "Identify",
    "crypto-choices": "Protect",
    "threat-model": "Identify",
    "identity-baseline": "Protect",
    "api-security-checklist": "Protect",
    "input-output-standard": "Protect",
    "pr-security-review": "Protect",
    "secrets-rotation-policy": "Protect",
    "dependency-sbom-policy": "Identify",
    "secure-ci-pipeline": "Protect",
    "platform-controls-map": "Govern",
    "logging-detection-plan": "Detect",
    "vuln-management-plan": "Identify",
    "incident-runbook": "Respond",
    "ai-threat-addendum": "Identify",
    "control-map": "Govern",
}

def by_function(mapping):
    result = {}
    for tool, function in mapping.items():
        result.setdefault(function, []).append(tool)
    return {f: sorted(v) for f, v in result.items()}
```

```python wrong
# expect: Look again at logging-detection-plan
FUNCTIONS = ["Govern", "Identify", "Protect", "Detect", "Respond", "Recover"]

MAP = {
    "rules-of-engagement": "Govern",
    "risk-register": "Govern",
    "exposure-map": "Identify",
    "crypto-choices": "Protect",
    "threat-model": "Identify",
    "identity-baseline": "Protect",
    "api-security-checklist": "Protect",
    "input-output-standard": "Protect",
    "pr-security-review": "Protect",
    "secrets-rotation-policy": "Protect",
    "dependency-sbom-policy": "Identify",
    "secure-ci-pipeline": "Protect",
    "platform-controls-map": "Govern",
    "logging-detection-plan": "Recover",
    "vuln-management-plan": "Identify",
    "incident-runbook": "Respond",
    "ai-threat-addendum": "Identify",
    "control-map": "Govern",
}

def by_function(mapping):
    return {f: sorted(t for t, got in mapping.items() if got == f) for f in FUNCTIONS}
```
