# Lesson 2.5 · Segmentation, firewalls and the DMZ

**Covers:** why one flat network is a risk; segments, the DMZ and the usual three-zone layout; how firewall rules and security groups are evaluated; default deny; egress filtering; an application-level egress list seen in your lab; a rule evaluator you write. **Does not cover:** configuring a Linux firewall ([Linux course, Lesson 13.7](https://naguipinetta.github.io/linux-course/learn/modules/m13-networking/13-7-netfilter-the-firewall)); AWS security groups and network ACLs in detail ([AWS course, Lesson 3.7](https://naguipinetta.github.io/aws-course/learn/modules/m03-vpc-the-network-layer/3-7-security-groups-and-network-acls)); server-side request forgery ([Lesson 8.1](../m08-secure-coding-the-server-side/8-1-server-side-request-forgery-ssrf.md)).

## 1 · The idea

A ship has bulkheads. A hole floods one compartment, not the hull. A **flat network**, where every machine can talk to every other, is a ship without them: one compromised laptop or web server can reach the database, the backups and the admin panels.

**Segmentation** splits the network into **segments** and lets traffic between them only where a rule says so. A common layout has three zones:

| From | May reach | Why |
|---|---|---|
| Internet | DMZ, port 443 | users need the website |
| DMZ (web servers, proxy) | app segment, the app's port | to pass requests on |
| App segment | data segment, the database port | to read and write data |
| Internet | app or data segment | nothing: no rule |

A **DMZ** (from "demilitarised zone") is the segment for the machines that must accept traffic from outside. Assume they will be attacked, and give them as little reach inwards as they need.

**Firewalls and security groups** are the things that enforce the rules. A **firewall** filters traffic between networks or at a host. A cloud **security group** is a firewall attached to a resource, listing what may come in and go out. In the groups of AWS, rules only allow, all of them are considered, and whatever nothing allows is refused. Many other firewalls, and AWS network ACLs, read rules **in order** and stop at the first match, so order matters:

```text
1. deny   from 203.0.113.0/24   port any
2. allow  from any              port 443
   (anything else)              deny
```

`203.0.113.0/24` is written in **CIDR** notation: the addresses that share the first 24 bits, here 256 of them. Swap rules 1 and 2 and the blocked range can reach port 443, because rule 2 matches first and the deny is never read.

The last line is **default deny**: if no rule allows it, it is refused. The opposite, listing what to block and allowing the rest, fails for everything you did not think of.

**Egress filtering** controls what goes *out*. Most teams filter inbound and allow all outbound, yet much of an attack's later work is outbound: fetching a second tool, sending data away, calling home. A web server usually needs a few destinations. Allowing only those turns many break-ins into a dead end, and the refused attempts are a useful signal. It costs upkeep: a new dependency needs a new rule.

The same idea works inside an application. `helpdesk-lab` can fetch a link preview, and a safety rail in the lab (not a planted bug) limits where that fetch may go:

```python
def _check_url(url):
    u = urlsplit(url)
    if u.scheme != "http" or u.hostname not in ("127.0.0.1", "localhost") or u.port not in _ports:
        abort(400, "lab guard: the preview only reaches this lab and its internal service")
```

It is an allow-list of destinations with default deny. Note what it still allows: the lab's small "internal" service, which stands in for a cloud metadata endpoint. That is the bug of [Lesson 8.1](../m08-secure-coding-the-server-side/8-1-server-side-request-forgery-ssrf.md). A list is only as good as what is on it.

**What segmentation does not do.** It limits where an attacker can go, not what they can do over an allowed path. The app server can still send a harmful query down the database port. Identity and authorisation on each request are still needed ([Lesson 1.3](../m01-security-concepts/1-3-defence-in-depth-and-zero-trust.md)).

## 2 · Why it matters

- **It limits the damage of the breach you did not prevent.** One exposed service need not mean every system.
- **Default deny fails safe.** A forgotten rule breaks a feature loudly, instead of leaving a door open quietly.
- **Outbound rules catch what inbound rules cannot.** Something already inside still has to talk to the outside.

## 3 · Try it

Fifteen minutes against your own lab, as shipped. Start it in one terminal and note the port of the "internal metadata service" on its second line (`cd ~/security-practice/helpdesk-lab`, then `.venv/bin/python app.py`).

1. In a second terminal, call the internal service directly. Replace `INTERNAL_PORT` with your number:

```bash
curl -s http://127.0.0.1:INTERNAL_PORT/
```

2. Sign in as alice:

```bash
cd ~/security-practice/helpdesk-lab
curl -s -c jar.txt -d name=alice -d password=alice-practice-pw http://127.0.0.1:5050/login
```

3. Ask the app to preview a destination that is on its list:

```bash
curl -s -b jar.txt -d url=http://127.0.0.1:5050/help/printer http://127.0.0.1:5050/tickets/1/preview
```

4. Ask it for a port that is not on the list, then for an outside name:

```bash
curl -s -b jar.txt -d url=http://127.0.0.1:22/ http://127.0.0.1:5050/tickets/1/preview
curl -s -b jar.txt -d url=http://updates.example.com/ http://127.0.0.1:5050/tickets/1/preview
```

**What you should see:** (1) `{"service": "internal-metadata", "note": "sample data: only the lab's own server should read this"}`. You reached it although you are not the app: inside one machine there is no segmentation between local programs. (2) `{"ok":true,"user":"alice"}`. (3) `{"preview":"Printer guide: open the rear door, remove the paper, close the door.","status":200}`. (4) Both answer with a `400 Bad Request` page saying `lab guard: the preview only reaches this lab and its internal service`. Nothing was sent to either destination.

Then do the exercise below this page in the app: write the evaluator that decides by rule order and default deny.

## 4 · On your service

Read-only first.

1. Draw your zones: what faces the internet, what holds data, and what can talk to what.
2. Read your firewall rules or security groups. Look for `0.0.0.0/0` on anything but your public web ports, and for wide ranges between segments.
3. List the outbound destinations your service really needs.
4. A rule change can cut off production. Agree with your team first, and try egress rules in log-only mode if your platform has one.

Questions to bring to the team: If the web server is taken over, what can it reach? Can our database open a connection to the internet, and why?

## 5 · Check yourself

1. What is a DMZ for? **To hold the machines that accept outside traffic, apart from the rest, with little reach inwards.**
2. In a first-match firewall, what happens if a broad allow comes before a narrow deny? **The allow matches first and the deny is never applied.**
3. What does default deny mean? **Anything no rule allows is refused.**
4. What does egress filtering limit? **Where a machine can connect to, such as fetching tools or sending data away.**
5. The app may reach the database port. Does segmentation stop a harmful query? **No. It controls the path, not what is sent over it.**

## 6 · Record note

In section 2 of your [Security record](../../kit/security-record.md), write your zones, the inbound paths from the internet, the outbound destinations your service needs, and any rule wider than that. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- NIST SP 800-41 Rev. 1, Guidelines on Firewalls and Firewall Policy: https://csrc.nist.gov/pubs/sp/800/41/r1/final
- RFC 4632, Classless Inter-domain Routing (CIDR): https://www.rfc-editor.org/rfc/rfc4632
- AWS documentation, security groups and network ACLs: https://docs.aws.amazon.com/vpc/latest/userguide/

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A ship has bulkheads, so a hole floods one compartment and not the hull. A flat network, where every machine can talk to every other, has none. One compromised web server can reach the database and the backups.

Segmentation splits the network and allows traffic between parts only where a rule says so. The machines that must accept outside traffic go in a D M Z, with as little reach inwards as possible. The app and the data sit behind it. The internet gets the web port of the D M Z, the D M Z reaches only the app's port, and only the app reaches the database port. Nothing else has a rule.

Firewalls and cloud security groups enforce the rules. A security group in A W S only allows. Many other firewalls read rules in order and stop at the first match. Put a broad allow above a narrow deny, and the deny is never read. So when you read a rule list, read it from the top, the way the firewall does.

End with default deny: what no rule allows is refused. A forgotten rule then breaks a feature loudly, instead of leaving a door open quietly.

Then filter what goes out, called egress filtering. After a break in, much of the work is outbound: fetching tools, sending data away. A web server usually needs only a few destinations. Allowing only those turns many break ins into a dead end, and refused attempts are a useful signal. The cost is upkeep: a new dependency needs a new rule.

The lab shows the idea inside an application. Its link preview may only reach a short list. Start the lab and note the port of the internal service. Call the internal service yourself and it answers, because local programs aren't segmented from each other. Ask the app to preview a listed page and it works. Ask for another port, or an outside name, and it refuses.

But look at what the list still allows: that internal service. A list is only as good as what is on it.

And segmentation controls paths, not what travels over them. The app server can still send a harmful query down the allowed database port. You still need identity and authorisation on each request.

On your service, draw the zones, look for rules open to the whole internet, and list the destinations you really need. Agree any rule change with your team, and write it in section two of your security record.

</details>
