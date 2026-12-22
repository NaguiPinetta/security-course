# The security kit

Each module adds one tool. Together they are what a small team needs to run security for one service: the
policies, templates and ready files go into your service's repository (most under `docs/security/` and
`.github/`), and the [Security record](security-record.md) holds what you found and decided.

Mark every answer **decided**, **guess (?)** or **open**, and put a name next to each open item.

| Module | Tool | Lands at work as | Security record |
|---|---|---|---|
| 0 | [Rules of engagement](rules-of-engagement.md) | `docs/security/rules-of-engagement.md` | 0 |
| 1 | [Risk register](risk-register.md) | `docs/security/risk-register.md` | 1 |
| 2 | [Exposure map](exposure-map.md) | record section 2 | 2 |
| 3 | [Crypto choices card](crypto-choices.md) | record section 3 | 3 |
| 4 | [Threat model template](threat-model.md) | `docs/security/threat-model.yaml` | 4 |
| 5 | [Identity and session baseline](identity-baseline.md) | record section 5 | 5 |
| 6 | [API security checklist](api-security-checklist.md) | `docs/security/api-checklist.md` | 6 |
| 7 | [Input and output handling standard](input-output-standard.md) | `docs/security/input-output.md` | 7 |
| 8 | [Security review checklist for PRs](pr-security-review.md) | `.github/pull_request_template.md` | 8 |
| 9 | [Secrets and key rotation policy](secrets-rotation-policy.md) | `docs/security/secrets.yaml` | 9 |
| 10 | [Dependency and SBOM policy](dependency-sbom-policy.md) | `docs/security/dependencies.md` | 10 |
| 11 | [Secure-by-default CI pipeline](secure-ci-pipeline.md) | `.github/workflows/security.yml` | 11 |
| 12 | [Platform controls map](platform-controls-map.md) | record section 12 | 12 |
| 13 | [Logging and detection plan](logging-detection-plan.md) | `docs/security/detection.md` | 13 |
| 14 | [Vulnerability management and test plan](vuln-management-plan.md) | `docs/security/testing.md` | 14 |
| 15 | [Incident response runbook](incident-runbook.md) | `docs/security/incident-runbook.md` | 15 |
| 16 | [AI feature threat addendum](ai-threat-addendum.md) | AI section of the threat model | 16 |
| 17 | [Control map](control-map.md) | `docs/security/control-map.md` | 17 |

The [capstone](../capstone/README.md) puts all of them to work on one service.
