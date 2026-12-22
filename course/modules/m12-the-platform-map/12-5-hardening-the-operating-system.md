# Lesson 12.5 · Hardening the operating system

**Covers:** what hardening means; five habits (patch, run fewer services, SSH with keys, a firewall, least privilege); CIS Benchmarks as a reference; a read-only look at your own computer; comparing a settings file with a baseline. **Does not cover:** the Linux commands for firewalls ([Linux course, Lesson 13.7](https://naguipinetta.github.io/linux-course/learn/modules/m13-networking/13-7-netfilter-the-firewall)), SSH keys and server settings ([Lesson 13.8](https://naguipinetta.github.io/linux-course/learn/modules/m13-networking/13-8-ssh)), sudo ([Lesson 9.4](https://naguipinetta.github.io/linux-course/learn/modules/m09-user-management/9-4-managing-permissions-with-sudo)), upgrades ([Lesson 11.4](https://naguipinetta.github.io/linux-course/learn/modules/m11-package-management/11-4-upgrading-and-removing-packages)), or a full server review ([Lesson 14.5](https://naguipinetta.github.io/linux-course/learn/modules/m14-server-review/14-5-a-full-server-review)).

## 1 · The idea

A new house comes with more doors than you use. Hardening is walking round, locking what you need and bricking up what you do not. **Hardening** an operating system means removing or restricting what your service does not need, so that there is less to attack and less for an attacker to use afterwards.

Five habits cover most of it.

- **Patch.** Known holes are closed by updates. Decide who applies them, how fast for serious ones, and how you find a machine that was missed. A restart is often needed before a fix takes effect.
- **Run fewer services.** A **service** is a program that runs in the background. One that **listens** on a network port can be contacted from outside. Each one you do not need is risk with no benefit.
- **SSH with keys.** **SSH** is the usual way into a server. A **key pair** (a private file you keep and a public one on the server) resists password guessing far better than a password. Turn password sign-in off once keys work, and keep a second way in while you test, so you cannot lock yourself out.
- **A firewall.** A **firewall** decides which connections may arrive. Start by refusing everything incoming, then allow the few ports the service needs.
- **Least privilege.** Everyday work and services run as ordinary users. Administrator rights (`sudo`) go to the few people who need them, and each service gets its own account.

**A reference to compare with.** The **CIS Benchmarks** are detailed configuration recommendations from the Center for Internet Security, published for operating systems, cloud platforms, databases and more. Use one as a reference, not as a script to run blindly: some settings will break your service or your own way of working. Where you do not follow a recommendation, write why.

**Baseline and drift.** A **baseline** is your own short list of settings that every machine must have. **Drift** is a machine that no longer matches. A check that compares them is small. Here is a sample SSH settings file:

```text
# sample sshd settings
PermitRootLogin yes
PasswordAuthentication no
PasswordAuthentication yes
```

A baseline might say `PermitRootLogin no` and `PasswordAuthentication no`. The first line fails it. The password setting passes, because the SSH server uses the first value it reads for each keyword and ignores the later one. A careless check that keeps the last value reports the wrong thing. A real server can also pull settings from other files with `Include`, so check the effective settings (`sudo sshd -T` prints them), not only one file.

## 2 · Why it matters

- **Most machines carry things nobody chose.** Defaults are set for convenience, not for your service.
- **An unpatched host undermines the layers above it.** Careful code does not help if the system under it has a known hole.
- **Small privileges limit damage.** A compromised service account that cannot use `sudo` reaches much less.
- **A written baseline turns opinion into a check.** "Is this server set up right?" gets a yes or no.

## 3 · Try it

Twenty minutes on your own computer. Every command only reads. Nothing is changed, and none needs administrator rights. Do not paste the output into shared places: it describes your machine.

**macOS** (run while writing this lesson, on macOS 27):

1. Version and updates:

```bash
sw_vers
softwareupdate --schedule
softwareupdate --history
```

2. Disk encryption, firewall and system protection:

```bash
fdesetup status
/usr/libexec/ApplicationFirewall/socketfilterfw --getglobalstate
csrutil status
```

3. What listens, and is remote login on:

```bash
lsof -nP -iTCP -sTCP:LISTEN
nc -vz 127.0.0.1 22
```

4. Are you an administrator:

```bash
id -Gn | tr ' ' '\n' | grep -x admin
```

**Linux** (optional: needs a Linux machine or VM; these were not run while writing this lesson):

```bash
cat /etc/os-release
apt list --upgradable
systemctl list-units --type=service --state=running
ss -tln
id
sudo ufw status verbose
sudo sshd -T
```

The `apt` and `ufw` lines are for Ubuntu and Debian, and the last two need `sudo` but still only read.

5. Do the exercise below: write the function that compares a settings file with a baseline.

**What you should see:** (1) Your version, for example `ProductVersion:		27.2.1`, then `Automatic checking for updates is turned on`, then a list of installed updates with dates. (2) Lines such as `FileVault is On.`, `Firewall is enabled. (State = 1)` and `System Integrity Protection status: enabled.` Any "off" or "disabled" is something to decide, not to ignore. (3) A table headed `COMMAND PID USER ...` with one line per listening program that belongs to you; without administrator rights you do not see everything. With remote login off, `nc` prints `connectx to 127.0.0.1 port 22 (tcp) failed: Connection refused`; if it says the connection succeeded, ask whether you meant to turn it on. (4) `admin` if you are an administrator, nothing if not. (5) The hidden tests pass.

## 4 · On your service

Read-only first.

1. Pick one server, or the base image of your service if you have no servers. With a managed platform, this layer is the provider's (Lesson 12.1); note that and stop.
2. Run the Linux commands above where you are allowed to log in.
3. Write a baseline of five to ten settings your team agrees on, and compare.
4. Any change to a shared machine, especially SSH and firewall rules, is "agree with your team first", with a way back in if it goes wrong.

Questions to bring to the team: How long after a critical fix is released are our machines patched? Who has `sudo`, and when was that list last reviewed? Which ports answer from the internet, and does that match the [exposure map](../../kit/exposure-map.md)?

## 5 · Check yourself

1. Why remove a service you do not use, even if it is up to date? **It can still be misconfigured or have an unknown flaw, and it gives no benefit.**
2. What must you keep while turning off SSH password sign-in? **A working key and a second way in, so a mistake does not lock you out.**
3. How should you use a CIS Benchmark? **As a reference to compare with: apply what fits and record why you skip the rest.**
4. Why can a settings file check give the wrong answer? **Another file or an earlier line may set the value first; check the effective settings.**

## 6 · Record note

In section 12 of your [Security record](../../kit/security-record.md), write one row for your hosts: who patches and how fast, how people sign in, what the firewall allows, who has administrator rights, and the baseline you check against. Mark each decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- CIS Benchmarks: https://www.cisecurity.org/cis-benchmarks (checked 2026-12-22).
- The `sshd_config` manual page: for each keyword, the first obtained value is used.
- Linux course, Lessons 9.4, 11.4, 13.7, 13.8 and 14.5, linked above.

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A new house has more doors than you use. Hardening is locking the ones you need and bricking up the rest. For an operating system, it means removing or restricting whatever your service doesn't need.

Five habits cover most of it. Patch, and know who does it, how fast, and how you find a machine that was missed. Run fewer services, because every program listening on the network can be contacted. Sign in over S S H with keys, not passwords, and keep a second way in while you test. Put a firewall in front that refuses incoming traffic except what you need. And run everything with the least privilege that works, so that a compromised service account reaches much less. Administrator rights go to the few people who need them, and each service gets its own account.

The C I S Benchmarks, from the Center for Internet Security, list detailed recommended settings. Use them as a reference, not as a script to run blindly. Where you skip one, write why.

Then make your own short baseline, and compare machines with it. A machine that no longer matches has drifted. Here's a trap. If a settings file sets password sign-in twice, the S S H server uses the first value it reads. A check that keeps the last one gets the answer wrong. Other files can also set values, so look at the effective settings.

In the exercise you look at your own computer, only reading. You check the version and updates, disk encryption and the firewall, what is listening, whether remote login answers, and whether you are an administrator. The lesson's Mac commands were run on a real machine. The Linux ones weren't, so treat them as a starting list. Then you write that comparison yourself, as a small function with hidden tests.

On your service, pick one server or base image. If your platform provider runs this layer, note that and move on. Otherwise read first, write five to ten settings your team agrees on, and compare. Changes to shared machines, especially S S H and firewall rules, need your team's agreement and a way back in if something goes wrong. Keep the output to yourself, too. A list of what a machine runs and listens on is useful to an attacker.

</details>
