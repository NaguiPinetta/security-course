# Lesson 2.1 · Ports, protocols and the layers that matter

**Covers:** what a port, a socket and a listening address are as a security question; the difference between `127.0.0.1` and `0.0.0.0`; which network layers the common attacks and controls sit on; listing the lab's listening sockets with `lsof` or `ss`; a small function that classifies listeners as exposed or not. **Does not cover:** the layers and TCP itself ([Linux course, Lesson 13.1](https://naguipinetta.github.io/linux-course/learn/modules/m13-networking/13-1-the-tcp-ip-stack)); what happens between a browser and a server ([API Design, Lesson 1.7](https://naguipinetta.github.io/api-design-course/learn/modules/m01-http-essentials/1-7-http-versions-tcp-ip-and-dns)); how TCP and UDP behave ([System Design, Lesson 1.4](https://naguipinetta.github.io/system-design-course/learn/modules/m01-how-computers-talk/1-4-tcp-and-udp)); every option of `ss` ([Linux course, Lesson 15.4](https://naguipinetta.github.io/linux-course/learn/modules/m15-troubleshooting/15-4-ss-and-netstat)).

## 1 · The idea

Picture an office building. The street address gets you to the building. A room number gets you to one desk. Some rooms have a door onto the street, and some can only be reached from a corridor inside. The locks matter, but the first question is which doors face the street.

On a network, the **IP address** is the building and the **port** is the room number, from 1 to 65535. A **socket** is one end of a connection: an address plus a port. A program that waits for others to connect holds a **listening socket**. No listening socket means nobody can start a connection to that program.

The address a program listens on decides who can reach it:

- `127.0.0.1` (and `::1` in IPv6) is **loopback**. Only programs on the same machine can connect.
- `0.0.0.0` (and `::`) means **every address this machine has**, including the one on the office Wi-Fi or the public one on a cloud server. Tools often print it as `*`.
- A specific address such as `192.168.1.20` means only connections that arrive at that address.

So the same program with the same bug is a problem for you alone, or for everyone on the network, depending on one setting. Development servers, databases, debuggers and admin panels are the usual surprises: they were started "just to test" on all addresses, often with no password.

`helpdesk-lab` is full of planted bugs, so it refuses to listen anywhere but loopback:

```python
if not is_loopback(a.host):
    print(f"Refusing to listen on {a.host}: helpdesk-lab is deliberately vulnerable and only runs on 127.0.0.1 or ::1.", file=sys.stderr)
    return 2
```

**Exposed is not the same as reachable.** A firewall, a cloud security group or a home router can still block a socket that listens on `0.0.0.0` ([Lesson 2.5](2-5-segmentation-firewalls-and-the-dmz.md)). That is a second layer, and it is worth having. Still, a program that only needs local callers should listen on loopback, so that one wrong firewall rule does not expose it. Containers add a twist: inside a container a server usually has to listen on `0.0.0.0`, and the port you publish on the host decides who gets in.

**The layers that matter.** You do not need the whole model to secure a service. You need to know where a control works:

- **Link** (Wi-Fi, Ethernet): who is on the same local network. Attacks here let a neighbour redirect traffic.
- **Internet** (IP): source and destination addresses. Firewalls and segmentation filter here.
- **Transport** (TCP, UDP): ports and connections. Listening sockets live here, and many firewall rules name a port.
- **Application** (HTTP, SQL, SMTP): what is said. Authentication, authorisation and input checks live here.

A control at one layer does not see the others. A firewall that allows port 443 passes a SQL injection attempt straight through, because the packet looks like any other web request.

**Ports are conventions, not guarantees.** Port 443 usually carries HTTPS and 5432 usually carries Postgres, but any program can listen on any free port. Moving a service to an unusual port hides it from a lazy glance and nothing more. To know what listens, ask the machine, not the documentation.

## 2 · Why it matters

- **An unintended listener is an open door.** A database or debugger on `0.0.0.0` with a weak or missing password needs no clever attack.
- **The fix is often one line.** Binding to `127.0.0.1`, or removing a published port, removes a whole group of attackers.
- **You cannot protect what you have not listed.** The list of listeners is the start of your [exposure map](../../kit/exposure-map.md) and of the attack surface in [Lesson 4.4](../m04-threat-modelling/4-4-mapping-the-attack-surface.md).

## 3 · Try it

Fifteen minutes on your own machine. Use two terminals.

1. If you don't have the lab yet, make it (this needs network once, for Flask), then start it in the first terminal:

```bash
node ~/security-course/practice/setup.mjs helpdesk-lab
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py
```

2. In the second terminal, list every listening TCP socket. On macOS:

```bash
lsof -nP -iTCP -sTCP:LISTEN
```

On Linux, use `ss -ltnp` instead. `-n` keeps numbers as numbers in both tools.

3. Ask about the lab's port only:

```bash
lsof -nP -iTCP:5050 -sTCP:LISTEN
```

4. Try to start a second copy on every address:

```bash
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py --host 0.0.0.0 --port 5051
```

5. Confirm the first copy still answers locally:

```bash
curl -s http://127.0.0.1:5050/health
```

**What you should see:** (1) Two lines that name two addresses, the web app on `http://127.0.0.1:5050/` and an "internal metadata service" on another loopback port. The second port changes at every start. (2) A list of every program on your machine that is listening. Find the two `Python` lines. Their `NAME` column reads, for example, `127.0.0.1:49568 (LISTEN)` and `127.0.0.1:5050 (LISTEN)`. Other lines with `*` in that column listen on every address: note which programs they are. Without `sudo`, `lsof` shows only your own user's programs. On Linux, read the `Local Address:Port` column. (3) One line, ending `TCP 127.0.0.1:5050 (LISTEN)`. (4) `Refusing to listen on 0.0.0.0: helpdesk-lab is deliberately vulnerable and only runs on 127.0.0.1 or ::1.` and nothing starts. (5) `{"ok":true}`.

Then do the exercise below this page in the app: a function that sorts listeners into exposed and local.

## 4 · On your service

Read-only first.

1. On a machine you are allowed to inspect (your laptop, a test server), run the listing command from step 2. Ask before you run anything on a shared or production machine.
2. For each listener, write: program, address, port, who needs to reach it.
3. Check your compose files and deployment settings for published ports. `"5432:5432"` publishes on every address of the host; `"127.0.0.1:5432:5432"` publishes on loopback only.
4. If something listens wider than it needs, propose the change. Agree with your team first: another system may depend on it.

Questions to bring to the team: Which ports of our service can be reached from the internet? Who added the last one, and how would we notice a new one?

## 5 · Check yourself

1. What is the difference between listening on `127.0.0.1` and on `0.0.0.0`? **The first accepts connections only from the same machine; the second accepts them on every address the machine has.**
2. Does moving an admin panel to port 8443 secure it? **No. Any scan of the ports finds it. It needs authentication and a restricted address or firewall rule.**
3. Why can a firewall that allows 443 not stop SQL injection? **It filters addresses and ports; the injection is inside an ordinary web request at the application layer.**
4. A socket listens on `*:6379`. Is it certainly reachable from the internet? **No. It listens on every address, but a firewall or router may still block it. Check both, and narrow the address if you can.**

## 6 · Record note

In section 2 of your [Security record](../../kit/security-record.md), list each listener of your service: address, port, protocol and who must reach it. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- IANA Service Name and Transport Protocol Port Number Registry: https://www.iana.org/assignments/service-names-port-numbers/
- RFC 6890, Special-Purpose IP Address Registries (loopback and "this host" addresses): https://www.rfc-editor.org/rfc/rfc6890
- The manual pages `lsof(8)` and `ss(8)` on your own machine.

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

Think of an office building. The street address gets you to the building, and a room number gets you to one desk. Some rooms have a door onto the street. Some can only be reached from inside.

On a network, the IP address is the building and the port is the room. A program that waits for connections holds a listening socket, which is an address plus a port.

The address decides who can reach it. One two seven dot zero dot zero dot one is loopback: only programs on the same machine. All zeros, often shown as a star, means every address the machine has, including the office Wi-Fi or a public cloud address. The same bug is then your problem alone, or everyone's. The usual surprises are development servers, databases and debuggers, started just to test, often with no password. Inside a container a server usually has to listen on every address, and the port you publish on the host decides who gets in.

Our practice lab has planted bugs, so it refuses to listen anywhere except loopback.

Listening on every address doesn't prove the internet can reach you, because a firewall may still block it. But a program that only needs local callers should listen on loopback anyway. Then one wrong firewall rule doesn't expose it.

Keep four layers in mind: the local link, IP addresses, transport with its ports, and the application. A control at one layer doesn't see the others. A firewall that allows the web port passes a SQL injection attempt straight through.

And a port number is only a convention. Moving a service to an unusual port hides nothing from a scan. To know what listens, ask the machine.

So do that. Start the lab and list the listening sockets with l s o f on macOS, or s s on Linux. You'll find two lines from Python, both on loopback: the web app and a small internal service. Then ask the lab to listen on every address, and watch it refuse. Ask the running copy for its health page, and it still answers locally.

On your own service, list each listener, its address, its port and who needs it. Check published container ports too. Publishing a port without an address opens it on every address of the host. If something listens wider than it needs, agree the change with your team, and write it all down in section two of your security record.

</details>
