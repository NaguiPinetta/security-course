# Lesson 14.3 · Scanning your lab with Nmap

**Covers:** what a port scan is; what open, closed and filtered mean and what causes each; reading a result without over-reading it; a loopback-only port check in Python; comparing what you find with your exposure map. **Does not cover:** listening addresses and `lsof` or `ss` ([Lesson 2.1](../m02-networks-and-protocols-for-builders/2-1-ports-protocols-and-the-layers-that-matter.md)); firewall rules ([Linux course, Lesson 13.7](https://naguipinetta.github.io/linux-course/learn/modules/m13-networking/13-7-netfilter-the-firewall)); how published container ports work ([Docker course, Lesson 9.1](https://naguipinetta.github.io/docker-course/learn/modules/m09-networking/9-1-bridge-networks-and-publishing-ports)).

## 1 · The idea

In Lesson 2.1 you asked your machine what is listening. That is the view from inside the building. A **port scan** is the view from the pavement: somebody tries each door and notes what happens. The two should agree. When they don't, something between them, or something you forgot, is the reason.

For TCP, trying a door means starting a connection. Three results matter:

| State | What happened | What it tells you |
|---|---|---|
| **open** | The connection was accepted | A program is listening and this path reaches it |
| **closed** | The machine answered with a refusal | The machine is reachable; nothing listens on that port for this address |
| **filtered** | No usable answer, often silence until a timeout | Something, often a firewall, stops you from knowing whether it is open |

**Nmap** is the usual scanner. These are its names for the states, and it has a few more for scan types that cannot tell two of them apart. Its documentation makes the point that matters most: a state describes what the scanner saw, from where it stood, at that moment. A port that is filtered from your laptop may be open to a neighbour on the same network. A closed port today may be open after a restart.

**Reading a result.**

- An open port is a question, not yet a problem: is it in your exposure map, and should this caller reach it?
- A port number suggests a service; it does not prove it. Any program can listen on any port.
- "Closed everywhere" may mean you scanned the wrong address. Check that a port you know is open shows as open.
- A scan of one address says nothing about another. `127.0.0.1` (IPv4) and `::1` (IPv6) are both loopback and can give different answers.

**Scanning is an action.** It sends traffic, it shows up in logs, and on a network that is not yours it can be unlawful. This lesson scans one machine, your own, through its loopback address. Nmap has options meant to make a scan harder to notice. This course does not teach them: a test you have permission for has no reason to hide.

**A small check of your own.** Nmap is not needed to see the idea. Python's `socket` module can try to connect and report what happened. The script below refuses any address that is not loopback, so a typing mistake cannot point it at somebody else.

## 2 · Why it matters

- **Forgotten listeners are found this way.** A debugger or database started for an afternoon shows up whether or not anyone remembers it.
- **It tests the firewall instead of trusting it.** The configuration says what should happen; a scan from the right place shows what does.
- **A wrong reading wastes time or hides a hole.** "Filtered" is not "closed", and neither is "safe".

## 3 · Try it

Fifteen minutes. The only target is your own `helpdesk-lab` on `127.0.0.1`, under the [rules of engagement](../m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md). The result is the same whether or not you fixed the lab in earlier modules.

1. Start the lab in the first terminal, and note the port of the internal service it prints:

```bash
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py
```

2. Save this as `~/security-practice/notes/portcheck.py` (make the folder with `mkdir -p ~/security-practice/notes`):

```python
"""Check which TCP ports answer on this computer. Loopback addresses only."""
import ipaddress
import socket
import sys


def port_state(host, port):
    try:
        with socket.create_connection((host, port), timeout=1):
            return "open"
    except ConnectionRefusedError:
        return "closed"
    except socket.timeout:
        return "filtered"


def main(args):
    if len(args) < 2:
        print("usage: portcheck.py <loopback address> <port> [<port> ...]")
        return 2
    host, ports = args[0], args[1:]
    try:
        local = ipaddress.ip_address(host).is_loopback
    except ValueError:
        local = False  # names are refused too: write 127.0.0.1 or ::1
    if not local:
        print(f"Refused: {host} is not a loopback address. This script only checks your own machine.")
        return 2
    if len(ports) > 100:
        print("Refused: list at most 100 ports.")
        return 2
    for port in ports:
        print(f"{host} port {port}: {port_state(host, int(port))}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
```

3. In the second terminal, check the lab's port, the internal service and a port you do not use. Replace `<internal port>` with your number:

```bash
python3 ~/security-practice/notes/portcheck.py 127.0.0.1 5050 <internal port> 5051
```

4. Ask the same question on IPv6 loopback:

```bash
python3 ~/security-practice/notes/portcheck.py ::1 5050
```

5. Try two targets the script must refuse (`192.0.2.10` is an address reserved for documentation):

```bash
python3 ~/security-practice/notes/portcheck.py 192.0.2.10 80
python3 ~/security-practice/notes/portcheck.py localhost 5050
```

6. Optional: needs Nmap, which this course does not install. It asks the same question with a plain TCP connect scan of the same two ports:

```bash
nmap -sT -p 5050,5051 127.0.0.1
```

7. Stop the lab with Ctrl+C and run step 3 again. Then do the exercise below this lesson in the app.

**What you should see:** (1) Two lines starting `helpdesk-lab on` and `internal metadata service on`. The second port differs at every start. (3) For example:

```
127.0.0.1 port 5050: open
127.0.0.1 port 58040: open
127.0.0.1 port 5051: closed
```

(4) `::1 port 5050: closed`: the lab listens on IPv4 loopback only. (5) Each line starts `Refused:`, and nothing is sent. (6) Read the `STATE` column of the port table; no output is shown here because it was not run for this lesson. (7) All three ports are `closed`. You will not see `filtered` on loopback unless a local firewall drops the traffic.

## 4 · On your service

Read-only first, and a scan of a shared or remote system is not read-only for the people watching its logs. Write the plan from Lesson 14.2 and get it approved before you scan anything that is not on your own computer.

1. From your exposure map, write the ports each system of your service should show, per vantage point: the internet, the office network, the host itself.
2. Check the host itself first, with the listing commands from Lesson 2.1.
3. Agree with your team who may run a network scan, from where and when.
4. Compare. Every open port that is not on the list gets an owner and a date; every listed port that does not answer gets a question.

Questions to bring to the team: When was our external view last checked? Would anyone be alerted by a new open port?

## 5 · Check yourself

1. What is the difference between closed and filtered? **Closed means the machine answered that nothing listens; filtered means you could not find out, often because something drops the traffic.**
2. A port is open on 8080. What does that prove? **That something accepts connections there from where you stood, not which program it is or that it is a problem.**
3. Why can `127.0.0.1` and `::1` differ? **A program may listen on the IPv4 loopback address and not on the IPv6 one.**
4. Why does the script refuse names such as `localhost`? **It accepts only literal loopback addresses, so no lookup or typing mistake can point it elsewhere.**

## 6 · Record note

In section 14 of your [Security record](../../kit/security-record.md), write from where your service's open ports were last checked, when, and what did not match section 2. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- Nmap Reference Guide, port scanning basics (the states): https://nmap.org/book/man-port-scanning-basics.html (checked 2026-12-22).
- RFC 5737, IPv4 Address Blocks Reserved for Documentation: https://www.rfc-editor.org/rfc/rfc5737

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

Asking your machine what is listening is the view from inside the building. A port scan is the view from the pavement: somebody tries each door and notes what happens. The two should agree.

Three results matter. Open means the connection was accepted, so a program is listening and you can reach it. Closed means the machine answered with a refusal. Filtered means you got no usable answer, often because a firewall dropped the traffic, so you don't know.

Nmap is the usual scanner, and its documentation reminds you that a state describes what the scanner saw, from where it stood, at that moment. A port filtered for you may be open for a neighbour. And a closed port today may be open after a restart.

Read results carefully. An open port is a question: is it in your exposure map, and should this caller reach it? A port number suggests a service but doesn't prove it. Closed everywhere may just mean you scanned the wrong address. And the two loopback addresses, version four and version six, can give different answers.

Scanning is also an action. It sends traffic, it appears in logs, and on a network that isn't yours it can be unlawful. This lesson only touches your own computer, and it teaches no ways to hide a scan.

You don't need Nmap to see the idea. A short Python script tries to connect and reports open, closed or filtered. It refuses any address that isn't loopback, so a typing mistake can't point it at somebody else. Forgotten listeners are found this way, such as a debugger started for one afternoon.

Start your practice lab, then check three ports. The lab's port and its internal service show as open, and an unused port shows as closed. Ask on the version six loopback address, and the lab's port is closed there, because it listens on version four only. Give the script another address, or even the name localhost, and it refuses.

If you have Nmap, there is an optional command that asks the same thing. Then stop the lab, run the check again, and everything is closed.

At work, write down which ports each system should show and from where. Get a plan approved before you scan anything beyond your own machine, and note what didn't match in section fourteen of your security record.

</details>
