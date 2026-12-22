# Lesson 11.5 · Scanning infrastructure as code

**Covers:** what infrastructure as code is and why to scan it; reading a Trivy configuration finding; SSH open to the internet and how to narrow it; a gate on severity; what a configuration scan cannot see. **Does not cover:** writing Terraform or OpenTofu (the Running services in production course, [Module 8](https://naguipinetta.github.io/production-course/learn/modules/m08-opentofu-basics/README)), how security groups work (the AWS course, [Lesson 3.7](https://naguipinetta.github.io/aws-course/learn/modules/m03-vpc-the-network-layer/3-7-security-groups-and-network-acls)), or public storage buckets ([Lesson 12.4](../m12-the-platform-map/12-4-cloud-accounts-storage-and-posture-management.md)).

## 1 · The idea

An architect's drawing shows a door before anyone builds the wall. Moving the door on paper costs a minute. Moving it in brick costs a week.

**Infrastructure as code** (IaC) is that drawing: files that describe servers, networks, storage and their settings, which a tool then creates. Terraform and OpenTofu files, Kubernetes manifests and Dockerfiles are common examples. Because the settings are text, a scanner can check them before anything exists.

A **misconfiguration** is a setting that works but leaves something open. The lab has one in `deploy/main.tf`:

```hcl
  ingress {
    description = "SSH"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
```

A **security group** is a cloud firewall around a machine. **Ingress** means traffic coming in. Port 22 is **SSH**, remote login. `0.0.0.0/0` is a **CIDR block**, a way of writing a range of addresses, and this one means every address on the internet.

`trivy config` reads the files and runs built-in checks. Each finding has an ID, a severity, a title and the lines that caused it. Here the ID is `AWS-0107`. The course runs the checks that ship inside the pinned Trivy, with no network.

**The fix is to name who may come in.** Replace the range with the one place your administrators connect from, such as an office or VPN address. `203.0.113.10/32` is one address (`/32` means exactly one) from a range reserved for documentation. Better still, many teams remove SSH from the internet altogether and use their cloud's session service.

**A gate.** `--severity HIGH,CRITICAL` with `--exit-code 1` fails the job on serious findings only. Lower ones still show when you scan without the filter. Point the gate at the folder that holds your infrastructure files, so a new file is checked without anyone adding it to a list. Keep the Trivy version the same on your computer and in CI, because a newer version can bring new checks and a new failure.

**What it cannot see.** It reads files, not your cloud account. Someone can open a port by hand in the console and the files stay correct. Values that arrive from variables may be unknown when scanning. And a check knows general rules, not your design: it cannot tell that a narrow range belongs to the wrong people.

The same scan also reports the lab's public storage bucket. **Leave those findings for now.** Lesson 12.4 fixes them. This lesson changes only the SSH rule.

## 2 · Why it matters

- **Open remote login gets tried.** Anything on the internet is scanned, and a login port invites guessing.
- **A review can miss one line.** `0.0.0.0/0` looks like any other value in a long file.
- **Fixing before creating is cheap.** No server to patch, no downtime.
- **The same scan covers many file types.** Dockerfiles and Kubernetes files too.

## 3 · Try it

Fifteen minutes. You only scan the files. Never apply them to a cloud account.

1. List the AWS findings of your lab:

```bash
cd ~/security-practice/helpdesk-lab
node ~/security-course/practice/scan.mjs trivy-config --only AWS
```

2. Run the gate on the one file and look at the exit code. The first line points your shell at the pinned tools:

```bash
export PATH="$HOME/security-practice/.tools/bin:$PATH"
trivy config --skip-check-update --severity HIGH,CRITICAL --exit-code 1 deploy/main.tf
echo $?
```

3. In your editor, open `deploy/main.tf` and change the SSH rule's range to:

```hcl
    cidr_blocks = ["203.0.113.10/32"]
```

4. Run step 2's scan again.
5. Check your work, then commit:

```bash
node ~/security-course/practice/check.mjs 11.5
git commit -am "Allow SSH from one address only"
```

**What you should see:** (1) Eight findings in `deploy/main.tf`, among them `AWS-0107 HIGH` for the unrestricted ingress; the other seven are about the bucket. If you did Lesson 12.4, you see fewer. (2) `Failures: 6 (HIGH: 6, CRITICAL: 0)`, one of them `AWS-0107` with line 24 marked, and exit code `1`. Your line number may differ. (4) `Failures: 5`, all about the bucket, and still exit code `1`. That is correct: a gate does not know you planned to fix them later. Lesson 11.6 records that as a dated exception. (5) Two ✓ lines and `2 of 2 checks pass.` The check looks only at the SSH finding.

## 4 · On your service

1. Find your infrastructure files. Run `trivy config` on a clean copy. It only reads.
2. For each HIGH finding, ask: is this open on purpose? Write the reason or open a ticket.
3. Search for `0.0.0.0/0` and list every port it opens.
4. Compare one rule with what the cloud console shows. A difference means someone changed it by hand.

Do not change a live network rule by hand to test it. Agree the change with your team, or you may lock people out.

Questions to bring to the team: What do we create by hand that no file describes? Who may connect by SSH today, and from where? Which public endpoint is public on purpose?

## 5 · Check yourself

1. What does `0.0.0.0/0` mean? **Every IPv4 address, so anyone on the internet.**
2. Why scan the files and not only the running cloud? **You catch the problem before anything is created.**
3. What makes the step fail in CI? **A failing exit code, which `--exit-code 1` gives when there are findings.**
4. Name something a file scan cannot see. **A change made by hand in the cloud console.**
5. Why leave the bucket findings here? **They are fixed in Lesson 12.4; this change does one thing.**

## 6 · Record note

In section 11 of your [Security record](../../kit/security-record.md), write which infrastructure files are scanned, what severity blocks, and which parts of your platform no file describes. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- Trivy 0.77.0, `trivy config`, run on the lab (2026-12-22). Check page for AWS-0107: https://avd.aquasec.com/misconfig/aws-0107
- Trivy documentation: https://trivy.dev/
- RFC 5737, address ranges reserved for documentation: https://www.rfc-editor.org/rfc/rfc5737

All text, code and examples in this lesson are original. roadmap.sh (DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

An architect's drawing shows a door before anyone builds the wall. Moving it on paper costs a minute. Moving it in brick costs a week.

Infrastructure as code is that drawing. Files describe servers, networks and storage, and a tool creates them. Because the settings are text, a scanner can check them before anything exists.

A misconfiguration is a setting that works but leaves something open. Our lab has one. A security group, which is a cloud firewall, lets traffic in on port twenty-two, remote login, from every address on the internet.

Trivy reads the files and runs its built-in checks. Each finding has an ID, a severity, a title and the lines that caused it. The course runs them offline.

The fix is to name who may come in. Use the one address your administrators connect from. In the lab, that is a single address from a range reserved for documentation. Many teams go further and take remote login off the internet, using their cloud's session service.

A gate fails the job on high and critical findings by setting the exit code. The same scan also reports the lab's public storage bucket. Leave that alone for now; a later lesson fixes it, and this change does one thing. So the gate still fails afterwards, which is correct. It does not know your plans, and the next lesson writes them down as a dated exception.

Know the limit. The scan reads files, not your cloud account. Someone can open a port by hand and the files still look right. And a check knows general rules, not your design.

Why bother? Open remote login gets tried by strangers. A review can easily miss one line in a long file. And fixing before creation is cheap, with no server to patch and no downtime.

On your own service, run the scan on a clean copy. For each high finding, ask whether it is open on purpose. Search for the everyone range. Compare one rule with the cloud console, and do not change a live rule without your team.

One more habit helps. Point the gate at the whole folder of infrastructure files, so a new file is checked without anyone adding it to a list. And use the same scanner version on your computer and in the pipeline, because a newer one can bring new checks.

In the lab, you list the findings, run the gate, change one line, run it again, and use the course's check, which looks only at the remote login finding.

</details>
