# Lesson 14.4 · Dynamic testing with ZAP

**Covers:** what dynamic testing is; what ZAP's passive baseline scan does; running it from a pinned container against your own lab; reading its warnings and exit code; triaging findings; what it cannot find. **Does not cover:** active scanning and API scanning, which send attack requests and are not taught here; scanners that read code, such as Semgrep ([Lesson 11.3](../m11-ci-security-gates/11-3-static-analysis-sast-in-ci.md)); the headers themselves ([Lesson 6.5](../m06-api-security/6-5-security-headers-and-cors.md)).

## 1 · The idea

A code review reads the recipe. A taster tries the dish. **Dynamic testing** (often called DAST) sends requests to the running application and judges what comes back, so it sees what is really served: headers added by a proxy, cookies, error pages, a setting that differs from the code.

**ZAP** (Zed Attack Proxy) is a free, open-source tool for this. Its **baseline scan** does two things. A **spider** follows the links and forms it finds, for a minute by default. Then **passive** rules look at the requests and responses that went by. Passive means no attack payloads are sent. It does not mean nothing happens: the spider submits forms, so it can create data, trigger mail or count as a failed sign-in. You will see that in your lab's log.

Each rule ends as `PASS`, `WARN` or `FAIL`. By default every alert is a warning; a configuration file can raise a rule to `FAIL` or ignore it. The script's **exit code** tells a pipeline what happened: 0 ok, 1 at least one `FAIL`, 2 at least one `WARN` and no `FAIL`, 3 any other failure. The option `-I` stops warnings from failing the run.

**Triage** means deciding what each warning is: fix it, accept it with a reason and an expiry date (Lesson 14.1), or show that it does not apply. A warning is a lead, not a verdict.

**What it cannot find.** The spider is not signed in here, so it sees only the public pages: a handful of addresses. Even signed in, a tool does not know your rules. It cannot tell that alice should not read bob's ticket, because bob's ticket looks like any other correct page. The lab's access-control bugs from Lesson 6.3 are invisible to this scan, and so is most business logic. A clean report means "these rules found nothing on the pages visited".

**Check that the scan saw something.** `helpdesk-lab` refuses requests that do not name a loopback host, so from a container every page answers 400 unless you start it with `HELPDESK_ALLOW_DOCKER=1`. Without that setting the scan still ends, prints a few warnings about the error pages and exits 0 with `-I`. The only hint is a line saying the spider got status 400.

## 2 · Why it matters

- **It checks what you ship, not what you wrote.** Headers and cookies are often changed by configuration and proxies.
- **It is cheap to repeat.** The same command after every release shows when a protection disappears.
- **Its limits are large.** Access control, the top risk in the OWASP Top 10:2025, needs your own tests.

## 3 · Try it

Twenty-five minutes. The whole exercise with ZAP is **optional**: it needs Docker and a download of about 1 GB, which takes about 3.4 GB on disk. Everybody does the triage exercise in step 7. The only target is your own `helpdesk-lab` on your own computer (the container reaches it through `host.docker.internal`), under the [rules of engagement](../m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md). Do not change the target.

1. Get the image, pinned by digest (ZAP 2.17.1). This is the one step that needs the network:

```bash
docker pull zaproxy/zap-stable@sha256:d0fa70b1d435b883ed66ab97f8b50a5406dc75e9fbaeef80a8884293c8f9437c
```

2. Start the lab in the first terminal, allowing requests from the container:

```bash
cd ~/security-practice/helpdesk-lab
HELPDESK_ALLOW_DOCKER=1 .venv/bin/python app.py
```

3. In the second terminal, run the baseline scan. `-m 1` limits the spider to one minute, `-s` keeps the output short, and `-z "-silent"` stops ZAP from contacting its update services:

```bash
docker run --rm --pull never zaproxy/zap-stable@sha256:d0fa70b1d435b883ed66ab97f8b50a5406dc75e9fbaeef80a8884293c8f9437c zap-baseline.py -t http://host.docker.internal:5050 -m 1 -I -s -z "-silent"
echo "exit $?"
```

On Linux the container may not reach a program on the host's loopback address. Adding `--network host` and using `-t http://127.0.0.1:5050` should do it; this variant was not run for this lesson.

4. Look at what ZAP did to your lab:

```bash
grep "login attempt" ~/security-practice/helpdesk-lab/helpdesk.log
```

5. See the difference the header fix makes. If your lab still has no fix from Lesson 6.5, do that lesson's step 4 now, restart the lab and run step 3 again. If you already fixed it, make a second copy as shipped (this needs the network once, for Flask), stop your lab, start the copy the same way as in step 2, and scan it:

```bash
node ~/security-course/practice/setup.mjs helpdesk-lab --to ~/security-practice/helpdesk-lab-shipped
cd ~/security-practice/helpdesk-lab-shipped
HELPDESK_ALLOW_DOCKER=1 .venv/bin/python app.py
```

6. Stop the lab with Ctrl+C. Do not leave it running with `HELPDESK_ALLOW_DOCKER=1`.

7. Do the triage exercise below this lesson in the app.

**What you should see:** (3) On the lab as shipped:

```
Using the Automation Framework
WARN-NEW: Missing Anti-clickjacking Header [10020] x 1 
WARN-NEW: X-Content-Type-Options Header Missing [10021] x 1 
WARN-NEW: Server Leaks Version Information via "Server" HTTP Response Header Field [10036] x 4 
WARN-NEW: Content Security Policy (CSP) Header Not Set [10038] x 2 
WARN-NEW: Absence of Anti-CSRF Tokens [10202] x 1 
FAIL-NEW: 0	FAIL-INPROG: 0	WARN-NEW: 5	WARN-INPROG: 0	INFO: 0	IGNORE: 0	PASS: 57
exit 0
```

The counts after `x` can differ between runs. Without `-I` the exit code is 2. (4) A line with `name=ZAP password=ZAP`: ZAP filled in the sign-in form, and the unfixed lab logged the password. After the fix of Lesson 8.5 the line reads `login attempt name='ZAP'`. (5) With only the Lesson 6.5 fix, three warnings remain: 10036, 10038 and 10202. With every fix up to Module 8, including the policy of Lesson 7.6, two remain:

```
WARN-NEW: Server Leaks Version Information via "Server" HTTP Response Header Field [10036] x 4 
WARN-NEW: Absence of Anti-CSRF Tokens [10202] x 1 
FAIL-NEW: 0	FAIL-INPROG: 0	WARN-NEW: 2	WARN-INPROG: 0	INFO: 0	IGNORE: 0	PASS: 60
```

Triage them. The version numbers come from the development server, which the lab never leaves: accept, and use a production server for a real service. The form without a token is the sign-in form, which Lesson 7.5 left out on purpose. Forcing somebody to sign in to an attacker's account is a real, smaller risk: decide, and write the reason down.

## 4 · On your service

Read-only is not the right word here: even a passive scan submits forms.

1. Run it only against a test copy with test data, after the plan of Lesson 14.2 is approved.
2. Note which pages the spider reached. If it saw only the sign-in page, say so in the result.
3. Triage each warning: fix, accept with a date, or not applicable with a reason.
4. Agree with your team before adding the scan to CI, and decide which rules may fail a build.

Questions to bring to the team: Which of our access rules has a test? Who reads the scan report, and by when?

## 5 · Check yourself

1. What does "passive" mean in the baseline scan? **No attack payloads are sent; rules only inspect traffic. The spider still follows links and submits forms.**
2. What is exit code 2? **At least one warning and no failure.**
3. Why can ZAP not find that alice can read bob's ticket? **It does not know the ownership rule; the response looks like any correct page.**
4. A scan ends with almost no warnings. What do you check first? **That it reached the pages: the addresses visited and their status codes.**

## 6 · Record note

In section 14 of your [Security record](../../kit/security-record.md), write whether a dynamic scan runs against a test copy of your service, what it can reach, and which warnings are accepted until when. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- ZAP, Baseline Scan (options and exit codes): https://www.zaproxy.org/docs/docker/baseline-scan/ (checked 2026-12-22).
- OWASP Top 10:2025: https://owasp.org/Top10/2025/

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A code review reads the recipe. A taster tries the dish. Dynamic testing sends requests to the running application and judges what comes back. It sees what is really served, such as headers added by a proxy, cookies and error pages.

Zap is a free tool for this. Its baseline scan has two parts. A spider follows links and forms for about a minute. Then passive rules inspect the traffic. No attack payloads are sent, but forms are submitted, so things can happen. They can create data, send mail or count as a failed sign-in.

Each rule ends as pass, warn or fail. The exit code is zero for ok, one for a fail, two for a warning, and three for any other problem. One option stops warnings from failing the run. Triage means deciding about each warning: fix it, accept it with a reason and an expiry date, or show it doesn't apply.

It can't find everything. It isn't signed in here, and it doesn't know your rules. It can't tell that Alice shouldn't read Bob's ticket, because the page looks perfectly normal. A clean report only means these rules found nothing on the pages visited.

Also check that it saw something. Our lab refuses requests from the container unless you allow them, and then the scan sees only error pages and still exits zero when warnings are ignored.

The scan is optional, because it needs Docker and a download of about one gigabyte. Its only target is your own lab on your own computer. You pull the image by its digest, start the lab with the container setting, and run the baseline.

On the lab as shipped there are five warnings: framing, content type sniffing, the server version, the missing content security policy, and a form without a token. The log shows that Zap filled in the sign-in form. With only the header fix, three remain. With every fix through module eight, two remain.

Those two still need a decision. The version numbers come from the development server. The form without a token is the sign-in form, which was left out on purpose. Accept them with a reason, or fix them.

Everyone does the exercise that sorts a short list of findings. At work, scan only a test copy, and note in section fourteen of your security record what it reached.

</details>
