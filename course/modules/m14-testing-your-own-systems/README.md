# Module 14 · Testing your own systems

Deciding what to fix first, planning a test, and testing only your own helpdesk-lab on 127.0.0.1: ports, a passive
ZAP scan and a small proxy, under the rules of engagement of [Lesson 0.2](../m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md).

| | Page | Time |
|---|---|---|
| 14.1 | [Vulnerability management: CVSS, EPSS and KEV](14-1-vulnerability-management-cvss-epss-and-kev.md) | 25 min |
| 14.2 | [Planning a test: scope and rules of engagement](14-2-planning-a-test-scope-and-rules-of-engagement.md) | 30 min |
| 14.3 | [Scanning your lab with Nmap](14-3-scanning-your-lab-with-nmap.md) | 25 min |
| 14.4 | [Dynamic testing with ZAP](14-4-dynamic-testing-with-zap.md) | 35 min |
| 14.5 | [Proxies and packet capture: Burp and Wireshark basics](14-5-proxies-and-packet-capture-burp-and-wireshark-basics.md) | 25 min |
| 14.6 | [Practising legally: CTFs and practice platforms](14-6-practising-legally-ctfs-and-practice-platforms.md) | 20 min |

**By the end of this module** you can order findings by risk and give each a date, write a one-page test plan, and
read the results of a port check, a passive scan and a proxy log without over-reading them.

**Adds to the security kit:** the [vulnerability management and test plan](../../kit/vuln-management-plan.md), with a
ready file at [files/docs/security/testing.md](../../kit/files/docs/security/testing.md).

## Milestone: use it at work

- **At work you can now:** say which finding comes first and why, and plan a test that nobody mistakes for an attack.
- **Tool:** [Vulnerability management and test plan](../../kit/vuln-management-plan.md), saved in your service's
  repo as `docs/security/testing.md`.
- **Security record:** section 14 holds the due dates, the exceptions, the last test and the next one.
- **Done when:**
  - [ ] Every open finding has a band, a due date and an owner, or an exception with an expiry date.
  - [ ] The next test has a written plan with exact scope and stop conditions, approved by the owner.
  - [ ] The open ports of the service match section 2, or each difference has a name next to it.
  - [ ] The result of the last scan says which pages it reached.

**Team session (optional, about an hour):** take ten open findings, band them together, and write the test plan
for the next quarter.
