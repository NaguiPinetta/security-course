# Lesson 13.2 · Log sources: event logs, syslog, netflow and packet captures

**Covers:** operating system event logs, syslog, web and application logs, flow records, packet captures, cloud and identity logs, and the question each answers; turning two formats into one event shape. **Does not cover:** reading Linux sign-in records ([Linux course, Lesson 14.4](https://naguipinetta.github.io/linux-course/learn/modules/m14-server-review/14-4-authentication-logs)); what security monitoring watches in a larger system ([System Design, Lesson 9.3](https://naguipinetta.github.io/system-design-course/learn/modules/m09-monitoring/9-3-security-monitoring)); logs, metrics and traces for running a service ([Production course, Lesson 13.1](https://naguipinetta.github.io/production-course/learn/modules/m13-observability/13-1-logs-metrics-and-traces)); using Wireshark ([Lesson 14.5](../m14-testing-your-own-systems/14-5-proxies-and-packet-capture-burp-and-wireshark-basics.md)).

## 1 · The idea

After a break-in at an office block you would ask several people. The receptionist knows who signed in. The lift records which floors were visited. The car park camera saw which vehicles came and went, but not what people said. Each source answers one question well and is blind to others.

Your systems are the same. Know the question before you pick the source:

| Source | Answers | Blind to |
|---|---|---|
| Operating system event log | who logged on to this machine, what started, what changed | what happened inside your app |
| Web server or access log | which addresses asked for which paths, and the status | who the user was, usually |
| Application log | which account did what, and was it allowed | anything the code does not record |
| Flow records | which machine talked to which, when, how much | the content |
| Packet capture | the exact bytes on a link | anything encrypted, and the past |
| Cloud audit log | who changed the cloud account, and through which key | activity inside your machines |
| Identity log | sign-ins, MFA, password and role changes across apps | what was done after sign-in |

**Operating system event logs.** Windows records a successful sign-in as event 4624 and a failed one as 4625 in its Security log. Linux writes to the journal and to text files such as `/var/log/auth.log`. macOS has its unified log.

**Syslog** is an old, widely used way to send log messages between machines, described in RFC 5424. Each message has a **facility** (which kind of program) and a **severity** from 0 (emergency) to 7 (debug). Plain syslog over UDP can be lost or forged, so prefer it over TLS.

**Flow records** (NetFlow, or its standard form IPFIX) are like an itemised phone bill: source, destination, ports, start time and byte counts. They are small enough to keep for months, and they show a server that suddenly sends gigabytes to a new address.

A **packet capture** (a pcap file) records the traffic itself. `tcpdump` makes one. It needs administrator rights, grows fast and may hold passwords and personal data, so capture only what you are allowed to, briefly, for a named question.

**Cloud audit logs** (for example AWS CloudTrail) and **identity provider logs** record what an administrator or a stolen key did. Check which are on by default: often the detailed ones are not.

**One shape.** These sources name the same thing differently. To search them together, you **normalise**: turn each line into the same fields. Here are two lines about one failed sign-in in the lab, from the request log and from the app:

```text
127.0.0.1 - - [22/Dec/2026 23:15:11] "POST /login HTTP/1.1" 401 -
... INFO security {"time": "2026-12-22T22:15:11Z", "event": "login.failure", "who": "bob", ...}
```

The first has no name and a local time with no zone. The second has a name and UTC. Join them only after converting the time.

## 2 · Why it matters

- **One source leaves gaps.** An access log cannot say who, and an application log cannot say that the server itself was logged into.
- **Some sources must be switched on beforehand.** Nothing recovers a flow or packet record that was never made.
- **Volume decides cost.** Full captures of everything are rarely worth it; flows and audit logs often are.

## 3 · Try it

Twenty minutes, on your own lab. You need [Lesson 13.1](13-1-what-to-log-for-security.md) done.

1. Start the lab and send its request log, which it writes to the error stream, to a file:

```bash
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py 2>> access.log
```

2. In a second terminal, sign in as alice and fail once as bob:

```bash
cd ~/security-practice/helpdesk-lab
curl -s -c jar.txt -d name=alice -d password=alice-practice-pw http://127.0.0.1:5050/login
curl -s -d name=bob -d password=wrong-1 http://127.0.0.1:5050/login
```

3. Stop the lab (Ctrl+C) and read the same two requests in both logs:

```bash
tail -n 2 access.log
grep 'security {' helpdesk.log | tail -n 2
```

4. Look at your own computer's system log. On macOS:

```bash
/usr/bin/log show --last 1m --style syslog | head -n 5
```

On Linux use `journalctl -n 5`. Read it only; do not copy it anywhere.

5. Optional: needs `tcpdump` and administrator rights. With the lab running, `sudo tcpdump -i lo0 -n port 5050` (on Linux `-i lo`) shows each packet's addresses, ports and flags. Do not add options that print or save content.

6. Do the code card. You normalise both formats into one shape.

**What you should see:** (2) alice's `{"ok":true,"user":"alice"}` and bob's `{"error":"wrong name or password"}`. (3) Two request lines with a local time and no name; the failed one ends `401 -` and may be coloured, because the colour codes are written into the file. Then two events with names and UTC times. (4) A header line and a few recent messages; yours will differ. (6) All tests pass.

## 4 · On your service

Read-only first.

1. Draw a table: each source in section 1, whether you have it, where it goes and how long it is kept.
2. For one recent question ("who changed this setting?"), name the source that answers it.
3. Check the time zones and clocks of two sources.
4. Ask before capturing packets or turning on a detailed log: both can hold personal data and cost money.

Questions to bring to the team: Which source would we want that we do not have? Who can read the cloud audit log, and who can switch it off?

## 5 · Check yourself

1. Which source tells you which machine talked to which, without content? **Flow records, such as NetFlow or IPFIX.**
2. Why can't an access log usually say which user acted? **It records the address and path, not the account the app identified.**
3. What are the two things to remember before making a packet capture? **You need permission, and it may contain passwords and personal data.**
4. What does normalising mean? **Turning different formats into the same fields, so you can search and join them.**

## 6 · Record note

In section 13 of your [Security record](../../kit/security-record.md), list your log sources with what each answers and its retention, marking missing ones open.

<details>

<summary>Sources and further reading</summary>

- RFC 5424, The Syslog Protocol: https://www.rfc-editor.org/rfc/rfc5424
- RFC 5425, TLS Transport Mapping for Syslog: https://www.rfc-editor.org/rfc/rfc5425
- RFC 7011, IP Flow Information Export (IPFIX): https://www.rfc-editor.org/rfc/rfc7011
- NIST SP 800-92, Guide to Computer Security Log Management: https://csrc.nist.gov/pubs/sp/800/92/final

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

After a break-in you'd ask several people. The receptionist knows who signed in. The lift knows which floors were visited. The car park camera saw cars come and go, but heard nothing. Each source answers one question and is blind to others.

Your systems are the same, so know your question first, and pick the source that can answer it. The operating system's event log says who logged on to a machine. Windows uses event four six two four for a success and four six two five for a failure. A web server's access log says which addresses asked for which paths, but usually not who. Your application log says which account did what, and only what your code records.

Syslog is an old, common way to send messages between machines, with a facility and a severity from zero to seven. Send it over TLS, because the plain form can be lost or forged.

Flow records are like an itemised phone bill. Who talked to whom, when and how much, with no content. They're small enough to keep for months, and they show a server suddenly sending a lot of data somewhere new. A packet capture holds the traffic itself. It needs administrator rights and may hold passwords, so capture briefly, with permission, for a named question. Cloud and identity logs show what an administrator or a stolen key did. Check which are switched on, because the detailed ones often aren't. A source that was off can't be recovered later.

To search them together you normalise: you turn every line into the same fields. One failed sign-in in our lab appears twice. The request log shows an address, a status and a local time with no zone, and no name. The app's event has the name and UTC. Convert the time before you join them, or you'll pair the wrong lines.

In the exercise you save the lab's request log to a file and compare the two records of the same requests. You peek at your own computer's system log, read only. The packet capture step is optional and needs administrator rights. Then you write a small function that reads both formats and returns one shape. After that, list your own service's sources, what each answers and how long it's kept. Then take one recent question, like who changed a setting, and name the source that would answer it.

</details>
