# Control map: <your service>

Kit file from "Security for builders", Module 17. Replace every line marked SAMPLE. Check the identifiers
against your own copy of each framework: this mapping is a starting point, not an official crosswalk, and it
does not say that you comply with anything.

## Frameworks we use

| Framework | Why we use it | Who asked for it |
|---|---|---|
| SAMPLE NIST CSF 2.0 | headings for talking about gaps | nobody, our choice |

## Controls

Status: decided (works and has evidence), guess (we believe it, no evidence) or open (missing or broken).

| Control | Owner | Evidence | How often | CSF 2.0 | CIS v8.1 | ISO/IEC 27001:2022 Annex A | SOC 2 | Status |
|---|---|---|---|---|---|---|---|---|
| Each request checks who may see the record | SAMPLE name | test run that shows another user is refused | every pull request | PR.AA-05 | 6 | A.5.15, A.8.3 | CC6.1 | open |
| No secrets in the repository | SAMPLE name | gitleaks output with date and commit | every pull request | PR.AA-01 | 16 | A.8.28 | CC6.1 | open |
| Code is scanned and reviewed before merge | SAMPLE name | scan output and the merged pull request | every pull request | PR.PS-06 | 16 | A.8.25, A.8.28 | CC8.1 | open |
| Known weak dependencies are found and fixed | SAMPLE name | scan output and the ticket that fixed it | weekly | ID.RA-01 | 7 | A.8.8 | CC7.1 | open |
| Security events are logged and looked at | SAMPLE name | sample log lines and the last alert reviewed | weekly | PR.PS-04 | 8 | A.8.15 | CC7.2 | open |
| Backups are made and a restore is tested | SAMPLE name | date and result of the last restore test | quarterly | PR.DS-11 | 11 | A.8.13 | A1.3 | open |
| There is an incident plan and it was practised | SAMPLE name | the runbook and notes of the last tabletop | yearly | ID.IM-04 | 17 | A.5.24 | CC7.4 | open |

## Gaps

| Gap | What we will do | Owner | Date |
|---|---|---|---|
| SAMPLE nobody has tested a restore | SAMPLE restore into a test system | SAMPLE name | SAMPLE date |
