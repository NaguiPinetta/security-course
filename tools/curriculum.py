#!/usr/bin/env python3
"""The course outline in one place. Writes course/SUMMARY.md and docs/outline.md.

Run from the repo root:  python3 tools/curriculum.py
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

PARTS = [
    ("Part 1 · Foundations", [0, 1, 2, 3, 4]),
    ("Part 2 · Building it secure", [5, 6, 7, 8, 9]),
    ("Part 3 · Shipping it secure", [10, 11, 12]),
    ("Part 4 · Running it secure", [13, 14, 15]),
    ("Part 5 · Beyond the service", [16, 17]),
]

# (module, title, lessons, kit tool title, kit file stem, where it lands at work)
MODULES = [
    (0, "Orientation and the lab", [
        "Security for people who build software",
        "Rules of engagement: test only what you own",
        "Your service and the Security record",
        "Setting up the lab and the scanners",
        "How this course links to the others",
    ], "Rules of engagement", "rules-of-engagement", "docs/security/rules-of-engagement.md"),
    (1, "Security concepts", [
        "The CIA triad: what you are protecting",
        "Risk: likelihood, impact and what to do about it",
        "Defence in depth and zero trust",
        "Authentication, authorisation and least privilege",
        "Threats and attackers: kill chain, ATT&CK and the Diamond Model",
        "Teams and signals: blue, red and purple; true and false positives",
    ], "Risk register", "risk-register", "docs/security/risk-register.md"),
    (2, "Networks and protocols for builders", [
        "Ports, protocols and the layers that matter",
        "DNS: how names are found and how they are attacked",
        "TLS: what it guarantees and what it does not",
        "Secure and insecure protocols",
        "Segmentation, firewalls and the DMZ",
        "Network attacks: spoofing, man in the middle, replay and DoS",
    ], "Exposure map", "exposure-map", "Security record section 2"),
    (3, "Cryptography for builders", [
        "Encoding, hashing, encryption and obfuscation",
        "Storing passwords: salts, bcrypt and Argon2",
        "Symmetric and asymmetric encryption",
        "Key exchange and signatures",
        "PKI and the certificate lifecycle",
        "Randomness and choosing a crypto library",
    ], "Crypto choices card", "crypto-choices", "Security record section 3"),
    (4, "Threat modelling", [
        "What a threat model is and when to make one",
        "Drawing the system: data flows and trust boundaries",
        "STRIDE, one boundary at a time",
        "Mapping the attack surface",
        "Ranking threats and choosing controls",
        "PASTA and other methods, in brief",
    ], "Threat model template", "threat-model", "docs/security/threat-model.yaml"),
    (5, "Identity and access", [
        "Proving who you are: passwords, MFA and passkeys",
        "Single sign-on and directories: SSO, LDAP, Kerberos and RADIUS",
        "Sessions and tokens: keeping someone signed in",
        "Credential attacks: stuffing, spraying, pass-the-hash and replay",
        "Privilege escalation and access reviews",
    ], "Identity and session baseline", "identity-baseline", "Security record section 5"),
    (6, "API security", [
        "The API security checklist",
        "Authentication and JWT validation",
        "Access control: object, function and field level",
        "Input, processing and output",
        "Security headers and CORS",
        "Abuse: rate limits, resource limits and monitoring",
    ], "API security checklist", "api-security-checklist", "docs/security/api-checklist.md"),
    (7, "Secure coding: injection and the browser", [
        "Untrusted input and the OWASP Top 10",
        "SQL injection",
        "Command injection and other interpreters",
        "Cross-site scripting (XSS)",
        "Cross-site request forgery (CSRF)",
        "Output encoding and Content Security Policy",
    ], "Input and output handling standard", "input-output-standard", "docs/security/input-output.md"),
    (8, "Secure coding: the server side", [
        "Server-side request forgery (SSRF)",
        "Insecure deserialisation",
        "Path traversal and file uploads",
        "Broken access control in code",
        "Errors, logs and information leaks",
        "Memory safety and buffer overflows",
        "Reviewing code for security",
    ], "Security review checklist for PRs", "pr-security-review", ".github/pull_request_template.md"),
    (9, "Secrets", [
        "What counts as a secret, and where secrets leak",
        "Finding secrets with gitleaks",
        "Storing secrets: stores, vaults and environment variables",
        "Rotation and revocation",
        "A leaked-secret drill",
    ], "Secrets and key rotation policy", "secrets-rotation-policy", "docs/security/secrets.yaml"),
    (10, "Dependencies and the supply chain", [
        "Dependency risk",
        "Typosquatting and dependency confusion",
        "Lockfiles, pinning and updates",
        "Scanning dependencies with OSV-Scanner",
        "SBOMs: CycloneDX and SPDX",
        "Provenance and signing: SLSA and Sigstore",
    ], "Dependency and SBOM policy", "dependency-sbom-policy", "docs/security/dependencies.md"),
    (11, "CI security gates", [
        "Threats to the build pipeline",
        "Hardening GitHub Actions workflows",
        "Static analysis (SAST) in CI",
        "Dependency, secret and image scanning in CI",
        "Scanning infrastructure as code",
        "Gates, exceptions and keeping the noise down",
    ], "Secure-by-default CI pipeline", "secure-ci-pipeline", ".github/workflows/security.yml"),
    (12, "The platform map", [
        "Shared responsibility across IaaS, PaaS, SaaS and serverless",
        "Containers and images",
        "Kubernetes",
        "Cloud accounts, storage and posture management",
        "Hardening the operating system",
    ], "Platform controls map", "platform-controls-map", "Security record section 12"),
    (13, "Logging and detection", [
        "What to log for security",
        "Log sources: event logs, syslog, netflow and packet captures",
        "SIEM, alerts and triage",
        "Writing detection rules",
        "Canaries, honeypots, IDS and IPS",
        "Threat hunting basics",
    ], "Logging and detection plan", "logging-detection-plan", "docs/security/detection.md"),
    (14, "Testing your own systems", [
        "Vulnerability management: CVSS, EPSS and KEV",
        "Planning a test: scope and rules of engagement",
        "Scanning your lab with Nmap",
        "Dynamic testing with ZAP",
        "Proxies and packet capture: Burp and Wireshark basics",
        "Practising legally: CTFs and practice platforms",
    ], "Vulnerability management and test plan", "vuln-management-plan", "docs/security/testing.md"),
    (15, "Incident response", [
        "The incident response lifecycle",
        "Preparation and runbooks",
        "Identification and classification",
        "Containment, eradication and recovery",
        "Evidence and forensics basics",
        "Lessons learned and a tabletop exercise",
    ], "Incident response runbook", "incident-runbook", "docs/security/incident-runbook.md"),
    (16, "Securing AI features", [
        "What changes when your service calls a model",
        "Prompt injection and the lethal trifecta",
        "Agents, tools and identity",
    ], "AI feature threat addendum", "ai-threat-addendum", "docs/security/threat-model.yaml (AI section)"),
    (17, "Governance for small teams", [
        "Frameworks: NIST CSF, ISO 27001, CIS Controls and RMF",
        "Compliance: SOC 2 and mapping controls",
        "Putting numbers on risk",
        "A security programme on one page",
        "Careers, certifications and where to go next",
    ], "Control map", "control-map", "docs/security/control-map.md"),
]


def slug(s):
    s = s.lower().replace("'", "").replace("&", "and")
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def mod_dir(n, title):
    return f"modules/m{n:02d}-{slug(title)}"


def lesson_path(n, i, title):
    return f"{mod_dir(n, MODULES[n][1])}/{n}-{i}-{slug(title)}.md"


def main():
    out = ["# Table of contents", "", "* [Security for builders](README.md)", ""]
    for part, mods in PARTS:
        out += [f"## {part}", ""]
        for n in mods:
            _, title, lessons, *_ = MODULES[n]
            out.append(f"* [Module {n} · {title}]({mod_dir(n, title)}/README.md)")
            for i, l in enumerate(lessons, 1):
                out.append(f"  * [Lesson {n}.{i} · {l}]({lesson_path(n, i, l)})")
        out.append("")
    out += ["## Capstone", "", "* [Capstone · Secure your service end to end](capstone/README.md)", "",
            "## Security kit", "", "* [How the kit works](kit/README.md)", "* [Security record](kit/security-record.md)"]
    for n, title, lessons, tool, stem, lands in MODULES:
        out.append(f"* [{tool}](kit/{stem}.md)")
    (ROOT / "course/SUMMARY.md").write_text("\n".join(out) + "\n")

    o = ["# Outline (generated by tools/curriculum.py; do not edit by hand)", "",
         "| Module | Lessons | Kit tool | Lands at work as |", "|---|---|---|---|"]
    for n, title, lessons, tool, stem, lands in MODULES:
        o.append(f"| M{n} {title} | {len(lessons)} | [{tool}](../course/kit/{stem}.md) | {lands} |")
    o += ["", f"Total: {sum(len(m[2]) for m in MODULES)} lessons.", ""]
    for n, title, lessons, *_ in MODULES:
        o += [f"## Module {n} · {title}", f"Folder: `course/{mod_dir(n, title)}/`", ""]
        o += [f"- {n}.{i} {l} · `{lesson_path(n, i, l).split('/')[-1]}`" for i, l in enumerate(lessons, 1)]
        o.append("")
    (ROOT / "docs/outline.md").write_text("\n".join(o))
    print(f"{len(MODULES)} modules, {sum(len(m[2]) for m in MODULES)} lessons")


if __name__ == "__main__":
    main()
