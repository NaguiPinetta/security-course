# Lesson 12.4 · Cloud accounts, storage and posture management

**Covers:** the account as the outer wall of your cloud; a storage bucket that can be made public and keeps no old versions; fixing both in the lab's Terraform; posture management (CSPM): what it checks, before and after deployment. **Does not cover:** the first hour of a safe account ([AWS course, Lesson 1.4](https://naguipinetta.github.io/aws-course/learn/modules/m01-introduction-to-aws/1-4-a-safe-account-root-user-mfa-and-budgets)), who can read a bucket ([Lesson 6.2](https://naguipinetta.github.io/aws-course/learn/modules/m06-s3-storage/6-2-who-can-read-it-block-public-access-and-bucket-policies)), versioning and encryption ([Lesson 6.3](https://naguipinetta.github.io/aws-course/learn/modules/m06-s3-storage/6-3-versioning-and-encryption)), the account-wide baseline ([Lesson 17.3](https://naguipinetta.github.io/aws-course/learn/modules/m17-well-architected-review-and-cost/17-3-security-baseline-what-to-switch-on-first)), or the SSH rule in the same file ([Lesson 11.5](../m11-ci-security-gates/11-5-scanning-infrastructure-as-code.md)).

## 1 · The idea

A rented warehouse has a front office and many storage cages. You lock each cage, but whoever holds the office keys can open them all. In the cloud the office is your **account** (some providers say subscription or project). Everything you create lives in it, and whoever controls it controls everything. So the account comes first: protect the all-powerful root identity with multi-factor sign-in, give people their own identities with only what they need, and turn on the activity log. The AWS course lessons linked above teach each step.

Inside the account, **storage buckets** hold files. The lab declares one in `deploy/main.tf`, written in **Terraform**, a tool that turns a description into cloud resources. Below the bucket is this block:

```terraform
resource "aws_s3_bucket_public_access_block" "attachments" {
  bucket                  = aws_s3_bucket.attachments.id
  block_public_acls       = false
  block_public_policy     = false
  ignore_public_acls      = false
  restrict_public_buckets = false
}
```

AWS's **Block Public Access** is a safety catch with four switches. All four are off here. That alone does not publish the files. It removes the protection that would stop a later rule or permission from publishing them. New buckets block public access by default, so these lines take a protection away on purpose.

The bucket also has no **versioning**. With versioning on, overwriting or deleting a file keeps the older copy, so a mistake or a bad script can be undone. Without it, an overwrite is final. Versioning costs storage for every old copy, and it is not a backup: someone with enough rights can delete the versions too.

**Posture management.** A cloud account collects hundreds of settings, changed by many people. **Cloud security posture management (CSPM)** means checking them continually against rules, such as "no bucket may be public", and reporting what drifted. It works in two places:

- **Before deployment**, a scanner reads the files that describe the resources. That is what Trivy does here: cheap, early, and blind to anything someone changed by hand.
- **After deployment**, a CSPM tool reads the live account, usually with read-only access. It sees hand changes and resources nobody wrote a file for. It also produces many findings, and they need an owner or they pile up.

A read-only role for a scanner is still a powerful thing: it can see your whole layout. Give it to tools your team chose, and review it.

## 2 · Why it matters

- **The account is the biggest blast radius.** One stolen admin identity reaches every bucket, database and server in it.
- **A public bucket needs no exploit.** The files are simply served to whoever asks.
- **Old versions turn a disaster into a chore.** A wrong upload or delete can be rolled back.
- **Settings drift.** A file scanned once says nothing about what someone clicked last Tuesday.

## 3 · Try it

Fifteen minutes. No cloud account, and never run `terraform apply` on the lab. You only edit and scan the file.

1. Scan the Terraform:

```bash
cd ~/security-practice/helpdesk-lab
node ~/security-course/practice/scan.mjs trivy-config --only AWS
```

2. Sort the findings into three piles: about the bucket's public access, about other bucket settings, and about the network rule (that one belongs to Lesson 11.5; leave it).
3. In `deploy/main.tf`, change all four `false` values in the public access block to `true`.
4. Directly after that block, before the security group, add:

```terraform
resource "aws_s3_bucket_versioning" "attachments" {
  bucket = aws_s3_bucket.attachments.id
  versioning_configuration {
    status = "Enabled"
  }
}
```

5. Scan again and run the check:

```bash
node ~/security-course/practice/scan.mjs trivy-config --only AWS
node ~/security-course/practice/check.mjs 12.4
```

6. Commit in the lab's repository:

```bash
git commit -am "Block public access to the bucket and keep versions"
```

**What you should see:** (1) Eight findings if you have not done Lesson 11.5:

```text
deploy/main.tf  AWS-0086 HIGH  S3 Access block should block public ACL
deploy/main.tf  AWS-0087 HIGH  S3 Access block should block public policy
deploy/main.tf  AWS-0089 LOW  S3 Bucket Logging
deploy/main.tf  AWS-0090 MEDIUM  S3 Data should be versioned
deploy/main.tf  AWS-0091 HIGH  S3 Access Block should Ignore Public ACL
deploy/main.tf  AWS-0093 HIGH  S3 Access block should restrict public bucket to limit access
deploy/main.tf  AWS-0107 HIGH  Security groups should not allow unrestricted ingress to SSH or RDP from any IP address.
deploy/main.tf  AWS-0132 HIGH  S3 encryption should use Customer Managed Keys
```

(2) Public access: `0086`, `0087`, `0091`, `0093`. Other bucket settings: `0089`, `0090`, `0132`. Network: `0107`. (5) Three findings remain: `0089`, `0107` and `0132` (two if Lesson 11.5 is done). Access logging and your own encryption key are real choices with a cost, so decide them and write down why. A HIGH label does not make the decision for you. Then two ✓ lines and `2 of 2 checks pass.` (6) One file changed.

## 4 · On your service

Read-only first.

1. Scan your infrastructure files with the same `trivy-config` command.
2. In the console or with read-only command line calls, list your buckets and note for each: public access blocked, versioning, and who owns it.
3. Ask who can sign in to the account as an administrator, and whether each of them uses multi-factor sign-in.
4. Ask whether anything checks the live account. If nothing does, the provider's own security checks are a place to start; agree with your team first, since turning services on can cost money.

Questions to bring to the team: Is any bucket public on purpose, and is that written down? Who reads posture findings, and how long may a serious one stay open? Could we restore a file someone overwrote yesterday?

## 5 · Check yourself

1. Does turning the four public access switches off make the files public by itself? **No. It removes the guard, so a policy or permission can then make them public.**
2. What does versioning not protect against? **Someone with enough rights deleting the versions; it is not a backup.**
3. What can a live posture scan find that a file scan cannot? **Changes made by hand and resources that no file describes.**
4. What should you do with a finding you decide not to fix? **Record the reason, an owner and when to look at it again.**

## 6 · Record note

In section 12 of your [Security record](../../kit/security-record.md), write one row each for the account and for storage: who administers the account, whether buckets are blocked from public access and versioned, and what checks the live settings. Mark each decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- Trivy, misconfiguration checks for Terraform: https://trivy.dev/ (run here with the pinned version 0.77.0, built-in checks, offline).
- AWS course, Lessons 1.4, 6.2, 6.3 and 17.3, linked above.

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A rented warehouse has an office and many storage cages. You lock each cage, but the office keys open them all. In the cloud the office is your account. Whoever controls it controls everything in it, so protect it first: multi-factor sign-in for the root identity, a separate identity for each person, and an activity log.

Inside the account, buckets hold files. Our lab describes one in a Terraform file, and it has two problems. The four switches that block public access are all off. That doesn't publish the files by itself. It removes the guard that would stop a later rule from publishing them. And the bucket keeps no versions, so an overwrite is final. Versioning keeps older copies, at the price of extra storage, and it is not a backup.

Posture management means checking cloud settings continually against rules and reporting what drifted. Before deployment, a scanner reads your files. It's cheap and early, but it can't see what someone changed by hand. After deployment, a posture tool reads the live account. It sees those changes, and its findings need an owner or they pile up. Even a read-only role for such a tool can see your whole layout, so give it only to tools your team chose.

In the exercise you scan the file with Trivy and find eight problems, if you haven't done the other Terraform lesson. Four are about public access. You turn the four switches on, add a versioning resource and scan again. Access logging, your own encryption key and the open network rule remain. The network rule belongs to lesson eleven point five. The other two are choices with a cost, so you decide them and write down why. The checker then passes two of two. No cloud account is used, and nothing is applied to any real system.

On your own service, stay read-only. Scan your infrastructure files, list your buckets, and note whether each blocks public access and keeps versions. Find out who can administer the account and whether they use multi-factor sign-in. Then ask who checks the live settings. If the answer is nobody, that's an open line in your record. Turning on a provider's own security checks can cost money, so agree with your team before you switch anything on.

</details>
