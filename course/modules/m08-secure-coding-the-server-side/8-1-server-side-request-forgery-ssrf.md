# Lesson 8.1 · Server-side request forgery (SSRF)

**Covers:** what server-side request forgery is; why a server's network position makes it dangerous; redirects; the fix with an allow list of schemes and hosts and no redirects; what a real service needs on top: resolve then connect, network egress rules and cloud metadata protection. **Does not cover:** firewalls and egress rules in general ([Lesson 2.5](../m02-networks-and-protocols-for-builders/2-5-segmentation-firewalls-and-the-dmz.md)); how a cloud server gets its credentials (the AWS course, [Lesson 2.6](https://naguipinetta.github.io/aws-course/learn/modules/m02-iam-access-control/2-6-instance-profiles)); open redirects in the browser ([Lesson 8.7](8-7-reviewing-code-for-security.md)).

## 1 · The idea

Picture an office assistant who fetches any document you name. You may not enter the records room. The assistant may. If you write "the file on the third shelf of the records room" on your request slip, and the assistant fetches it without asking, you have been in the records room without opening its door.

A server is that assistant. Many features ask it to fetch an address that a user typed: a link preview, a webhook, "import from URL", a picture for a profile, a PDF built from a web page. **Server-side request forgery (SSRF)** is a user choosing that address so that the server makes a request the user could not make.

The server usually sits somewhere useful to an attacker. It can reach services on its own machine (**loopback**, the address `127.0.0.1`), other services on the private network that trust anyone inside, and on many clouds a **metadata service**: a special address that only the machine itself can call, and that can hand out information about the machine, sometimes including temporary credentials.

In `helpdesk-lab` (the course's practice service, from [Lesson 0.4](../m00-orientation-and-the-lab/0-4-setting-up-the-lab-and-the-scanners.md)), a ticket has a link preview. This is the planted bug:

```python
url = request.form.get("url", "")
status, text = lab_guard.fetch(url, follow_redirects=True)
return jsonify(status=status, preview=text[:300])
```

The lab starts a second, small service on its own port. It stands in for a metadata service and was never meant for users. The preview will fetch it and return what it says. (A safety file, `lab_guard.py`, limits the preview to the lab's own ports, so the exercise cannot reach anything else. Your service has no such file.)

**Redirects widen the hole.** A **redirect** is an answer that says "not here, go to this other address". If the server checks the first address and then follows redirects, the check covers only the first step. An allowed page that redirects, or a page an attacker controls that redirects, leads the server wherever the attacker likes. The lab has such a page, `/go`.

**The fix.** Decide what may be fetched, and refuse the rest. That is an **allow list**: the list of things you permit, with everything else denied.

```python
parts = urlsplit(url)
if parts.scheme != "http" or parts.netloc not in app.config["PREVIEW_ALLOWED"]:
    return jsonify(error="that address is not on the preview list"), 400
status, text = lab_guard.fetch(url, follow_redirects=False)
```

Three decisions are in those lines. The **scheme** (the part before `://`) must be one you expect, so `file:` and other kinds of address are out. The **netloc** (host and port together) must equal an entry on the list, compared as a whole string. Do not test whether the address "starts with" or "contains" a good name: `shop.example.com.attacker.example` contains `shop.example.com`. And redirects are not followed. In the lab the scheme is `http` and the list holds only the lab itself. In a real service you would expect `https` and name real hosts.

**What a real service also needs.** A list of names is a good start, and it is not the whole job.

- **Resolve, then connect.** A **DNS** lookup turns a name into IP addresses ([Lesson 2.2](../m02-networks-and-protocols-for-builders/2-2-dns-how-names-are-found-and-how-they-are-attacked.md)). Whoever controls a name can point it at a private address. So resolve the name yourself, refuse loopback, private and link-local addresses, and connect to that same address. If you check one lookup and the HTTP library does a second one, the answer can change in between. This is called **DNS rebinding**. If users may fetch any public site, this step is essential, because there is no list of names.
- **Egress rules.** **Egress** is traffic leaving a machine. A firewall or a security group that lets the service call only what it needs still works when the code has a mistake. A separate fetching process or proxy, with no access to private addresses, is stronger still.
- **Metadata protection.** Turn on your cloud's hardened metadata mode (on AWS it is called IMDSv2, which asks for a token before it answers), and give the machine's role as few rights as you can.
- **Limits.** Set a time limit and a size limit, and return as little of the response as the feature needs.

## 2 · Why it matters

- **It crosses your network boundary for the attacker.** The firewall sees a request from your own server and lets it pass.
- **The prize can be credentials.** A readable metadata service can turn one form field into access to your cloud account.
- **It is counted as access control.** In the OWASP Top 10:2025, SSRF (CWE-918) is part of A01 Broken Access Control.
- **The features are ordinary.** Previews, webhooks and imports are requested by product teams every week.

## 3 · Try it

Twenty minutes, on your own lab on `127.0.0.1` only, under your [rules of engagement](../m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md). Use two terminals: one runs the lab, the other sends requests.

1. If you don't have the lab, make it (`node ~/security-course/practice/setup.mjs helpdesk-lab`, which needs network once). Start it in the first terminal and read the two addresses it prints:

```bash
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py
```

2. In the second terminal, sign in as alice. The third line reads the CSRF token, the hidden value that [Lesson 7.5](../m07-secure-coding-injection-and-the-browser/7-5-cross-site-request-forgery-csrf.md) adds to forms. If you have not done that lesson, the variable stays empty, and that is fine:

```bash
cd ~/security-practice/helpdesk-lab
curl -s -c jar.txt -b jar.txt -d name=alice -d password=alice-practice-pw http://127.0.0.1:5050/login
TOKEN=$(curl -s -c jar.txt -b jar.txt http://127.0.0.1:5050/ | grep -o 'name="csrf_token" value="[^"]*"' | head -1 | cut -d'"' -f4)
```

3. Preview a normal page of the lab:

```bash
curl -s -b jar.txt -d "csrf_token=$TOKEN" --data-urlencode "url=http://127.0.0.1:5050/help/printer" http://127.0.0.1:5050/tickets/1/preview
```

4. Set `INTERNAL` to the port of the internal metadata service that the first terminal printed (yours differs). Ask for it directly, then through the redirecting page:

```bash
INTERNAL=52455
curl -s -b jar.txt -d "csrf_token=$TOKEN" --data-urlencode "url=http://127.0.0.1:$INTERNAL/" http://127.0.0.1:5050/tickets/1/preview
curl -s -b jar.txt -d "csrf_token=$TOKEN" --data-urlencode "url=http://127.0.0.1:5050/go?url=http://127.0.0.1:$INTERNAL/" http://127.0.0.1:5050/tickets/1/preview
```

5. Fix it in `app.py`. Under the line `from pathlib import Path`, add `from urllib.parse import urlsplit`. Then, in `link_preview`, replace the line that calls `lab_guard.fetch` with:

```python
        parts = urlsplit(url)
        if parts.scheme != "http" or parts.netloc not in app.config["PREVIEW_ALLOWED"]:
            return jsonify(error="that address is not on the preview list"), 400
        status, text = lab_guard.fetch(url, follow_redirects=False)
```

6. Stop the lab (Ctrl+C) and start it again. The internal port changes, so set `INTERNAL` again. Repeat steps 2 to 4.

7. Check, then commit:

```bash
node ~/security-course/practice/check.mjs 8.1
git commit -am "Allow-list the link preview, no redirects"
```

**What you should see:** (1) Lines naming `http://127.0.0.1:5050/` and `internal metadata service on http://127.0.0.1:52455/`, with your own second port. (2) `{"ok":true,"user":"alice"}`. (3) `{"preview":"Printer guide: open the rear door, remove the paper, close the door.","status":200}`. (4) Both commands return `"preview":"{\"service\": \"internal-metadata\", ...` with status 200. You read a service that was not meant for you. (6) The help page still works. The direct request now returns `{"error":"that address is not on the preview list"}`. The redirect request returns `{"preview":"","status":302}`: the server saw the redirect and did not follow it. (7) Three ✓ lines and `3 of 3 checks pass.`, then one file changed.

## 4 · On your service

Read-only first, on the service you chose in [Lesson 0.3](../m00-orientation-and-the-lab/0-3-your-service-and-the-security-record.md). Do not send probes to shared or production systems.

1. List every feature where the server makes a request to an address that came from a user, or from data a user can edit. Search the code for your HTTP client's calls.
2. For each one, write down: is there an allow list, are redirects followed, is the resolved address checked, is there a time limit and a size limit?
3. Ask what the machine or container can reach: the database, admin ports, the metadata service. Which of those does this feature need?
4. Agree with your team first before changing egress rules or metadata settings, because a wrong rule stops real traffic.

Questions to bring to the team: Which URL from a user do we fetch today? If that fetch could reach anything our server can reach, what is the worst thing on the list? Who owns the egress rules?

## 5 · Check yourself

1. Why is a request from your server more powerful than the same request from the user? **The server can reach loopback, private services and the metadata address, and others may trust it because it is inside.**
2. Why must redirects be off, or each step checked again? **A check on the first address says nothing about where the answer sends the server next.**
3. Why is "the URL contains our domain name" a bad test? **An attacker can put your name inside a host they control, or in a path; compare the parsed host as a whole.**
4. What does "resolve then connect" prevent? **A name that passes the check and then points at a private address when the connection is made.**
5. What still protects you if the code check has a mistake? **Egress rules and metadata protection, which do not depend on the code.**

## 6 · Record note

In section 8 of your [Security record](../../kit/security-record.md), write one line per place your service fetches a user-chosen address: what limits it today (allow list, redirects, egress rule), marked decided, guess (?) or open, with a name next to each open item.

<details>

<summary>Sources and further reading</summary>

- OWASP Top 10:2025, A01 Broken Access Control (includes CWE-918): https://owasp.org/Top10/2025/ (checked 2026-12-22).
- OWASP Cheat Sheet Series, Server-Side Request Forgery Prevention: https://cheatsheetseries.owasp.org/
- MITRE CWE-918, Server-Side Request Forgery: https://cwe.mitre.org/data/definitions/918.html

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

Think of an office assistant who fetches any document you name. You can't enter the records room, but the assistant can. Ask for a file from that room, and if nobody checks, you've been inside without opening the door.

Your server is that assistant. A link preview, a webhook, or an import from a web address all ask it to fetch something a user typed. Server-side request forgery is choosing that address so the server makes a request the user couldn't make. The server can reach its own machine, private services that trust anyone inside, and on many clouds a metadata service that can hand out credentials.

Our lab has exactly this bug. The preview fetches whatever you send. There's a small internal service next to the app, and the preview happily reads it back to you. A safety file in the lab limits the preview to the lab's own ports, so the exercise can't reach anything else. Your service has no such file.

Redirects make it worse. If the server checks the first address and then follows a redirect, the check covered only the first step. An allowed page can send the server anywhere it likes, and the lab has a page that redirects, called go.

The fix is an allow list. Parse the address. The scheme must be one you expect. The host and port must match an entry on your list, compared as a whole, not by whether the text contains a good name. And don't follow redirects. In the lab that's a few lines, and afterwards the direct request is refused, the redirect is not followed, and the help page still previews.

Don't test whether the address starts with a good name, or contains it. An attacker can put your domain inside a host they own.

A real service needs more than a list of names. Resolve the name yourself, refuse private and loopback addresses, and connect to that same address, so the answer can't change between the check and the connection. Limit outgoing traffic with firewall rules, because they still work when the code is wrong. Turn on your cloud's hardened metadata mode, and give the machine few rights. And set time and size limits.

So go and look at your own service. Where does it fetch an address that a user chose? What limits that fetch today? And what could it reach if the limit failed? Write one line for each in your security record, and mark the ones you haven't checked as open.

</details>
