# Lesson 12.1 · Shared responsibility across IaaS, PaaS, SaaS and serverless

**Covers:** the four service models (IaaS, PaaS, SaaS and serverless); who patches, who configures and who holds the data in each; how to write that down for one service; where the line is unclear and how to settle it. **Does not cover:** AWS's own version of the model, service by service ([AWS course, Lesson 1.2](https://naguipinetta.github.io/aws-course/learn/modules/m01-introduction-to-aws/1-2-the-shared-responsibility-model)), what each service model is as a way of buying computing ([AWS course, Lesson 0.2](https://naguipinetta.github.io/aws-course/learn/modules/m00-orientation-and-the-cloud/0-2-iaas-vs-paas-vs-saas)), or the controls on each layer (Lessons [12.2](12-2-containers-and-images.md) to [12.5](12-5-hardening-the-operating-system.md)).

## 1 · The idea

Think about getting dinner. You can buy ingredients and cook, buy a meal kit, order delivery, or sit in a restaurant. Each step hands more work to someone else. In none of them does the cook decide who you invite to your table.

Renting computing works the same way. There are four common arrangements, called **service models**:

- **IaaS** (infrastructure as a service): you rent a virtual machine, a network and disks. You run the operating system and everything above it.
- **PaaS** (platform as a service): you hand over your code or a container. The provider runs the machines and the operating system.
- **Serverless**: you hand over functions or small services that run only when called. There is no server for you to see, and you pay per use. Serverless is a kind of managed platform, so its line is close to PaaS.
- **SaaS** (software as a service): you use a finished product in a browser or through its API, such as email or an issue tracker.

The **shared responsibility model** says which side does each security job. Here it is for the jobs this module cares about. "Provider" means the company you rent from. "You" means your team.

| Job | IaaS | PaaS | Serverless | SaaS |
|---|---|---|---|---|
| Buildings, hardware, hypervisor | provider | provider | provider | provider |
| Patch the operating system | you | provider | provider | provider |
| Patch the language runtime | you | provider, you pick the version | provider, you pick the version | provider |
| Patch your code and its libraries | you | you | you | provider |
| Configure who can get in | you | you | you | you |
| Network rules and public access | you | you | you | you, where the product has the setting |
| Decide what data goes in, and who sees it | you | you | you | you |

The **hypervisor** is the software that splits one physical machine into virtual ones. A **runtime** is what your code runs on, such as a Python or Node version.

Read the table from left to right. The provider takes on more patching. The last three rows never move to the provider. The data may sit on their disks, and they protect those disks, but you decided to put it there, you choose who may read it, and your users will ask you when it leaks.

**Two lines that surprise people.** First, a provider can patch a runtime only while it still supports it. If you stay on an old version after its end of support, the patches stop and the job comes back to you. Second, "managed" describes the machine, not your settings. A managed database that accepts connections from anywhere, with a weak password, is open, and the provider did exactly what you asked.

The exact split is in each provider's contract and documentation, and it can differ between two products with the same label. The table is where you start, not proof. Where a product does not say, write "open" and ask.

**The lab as a sample.** helpdesk-lab ships three files that describe a platform: a `Dockerfile` (how its container image is built), `deploy/kubernetes.yaml` (how it would run on a cluster) and `deploy/main.tf` (cloud resources written as **infrastructure as code**, which means a file that describes what to create). Each file holds settings, and every setting in those files is on your side of the line in any of the four models. The provider will run what you wrote.

## 2 · Why it matters

- **Unowned jobs stay undone.** If nobody's list says "patch the server", a team that moved from PaaS to a virtual machine may never do it.
- **A new model moves work, so ask again.** Moving a service changes several rows of the table at once, often without anyone saying so.
- **The provider's certificate covers only their side.** Their audit report says nothing about your open bucket or your shared admin password.
- **It costs little to write down.** A table with seven rows answers many customer security questions.

## 3 · Try it

About fifteen minutes. You need the lab folder from [Lesson 0.4](../m00-orientation-and-the-lab/0-4-setting-up-the-lab-and-the-scanners.md). Nothing is built or deployed.

1. List the platform pieces the lab declares:

```bash
cd ~/security-practice/helpdesk-lab
grep -nE "^FROM|^kind:|^resource" Dockerfile deploy/*
```

2. For each line, write down on paper who would patch it and who would configure it if this ran for real. Use the table above.
3. Do the exercise below in your browser: given a service model and a job, name the owner.

**What you should see:** (1) Five lines, like this. Your line numbers differ if you have already edited the files.

```text
Dockerfile:3:FROM python:latest
deploy/kubernetes.yaml:4:kind: Deployment
deploy/main.tf:3:resource "aws_s3_bucket" "attachments" {
deploy/main.tf:7:resource "aws_s3_bucket_public_access_block" "attachments" {
deploy/main.tf:15:resource "aws_security_group" "helpdesk" {
```

(2) The `FROM` line brings an operating system and a Python version that you must rebuild to patch. The other four are settings you configure. A provider may run the cluster and the storage system, but it did not write these lines. (3) The hidden tests pass when each job has the right owner.

## 4 · On your service

Read-only first.

1. List every place your service runs or keeps data: machines, container platforms, functions, databases, storage, and each SaaS product that receives your users' data.
2. Mark each with its service model.
3. For each, fill the seven rows of the table. Where you are not sure, write "guess (?)" and find the provider's page that says.
4. Put a person's name next to each "you" row. A team name is where work goes to wait.

Questions to bring to the team: Which of our runtimes are close to end of support? Which SaaS products hold customer data, and who manages their user list? What did we assume the provider does that we have never checked?

## 5 · Check yourself

1. In IaaS, who patches the operating system of your virtual machine? **You do. The provider patches the hardware and the hypervisor under it.**
2. Which job stays with you in all four models? **Deciding who can get in and what data goes in, and who may see it.**
3. Why can a managed runtime still become your patching problem? **The provider patches only supported versions; on an unsupported one the fixes stop and you must move.**
4. A provider shows a clean audit report. What does it say about your settings? **Nothing. It covers the provider's side of the line, not your configuration.**

## 6 · Record note

In section 12 of your [Security record](../../kit/security-record.md), add one row per platform piece of your service: its service model, who patches it, who configures it and who answers for its data. Mark each decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- NIST SP 800-145, The NIST Definition of Cloud Computing (September 2011), for IaaS, PaaS and SaaS: https://csrc.nist.gov/pubs/sp/800/145/final (checked 2026-12-22). Serverless is not one of its three service models.
- AWS course, Lesson 1.2, the shared responsibility model on one provider.

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

Think about dinner. You can cook from raw ingredients, use a meal kit, order delivery or sit in a restaurant. Each step hands more work to someone else. But the cook never decides who sits at your table.

Renting computing is the same, and there are four common arrangements. With infrastructure as a service you rent a virtual machine, and you run the operating system and everything above it. With platform as a service you hand over code, and the provider runs the machines. With serverless you hand over functions that run when called. With software as a service you just use a finished product.

The shared responsibility model says who does each security job. Read it from the first model to the last. The provider always looks after the buildings and the hardware. In the rented virtual machine, you patch the operating system. In the other three, the provider does. Your own code and libraries stay yours in the first three.

Then look at the bottom rows. Who can get in, what is open to the public, and what data goes in. Those stay with you in every model. In a finished product you can only change the settings it offers, but choosing them is still your job.

Two things surprise people. A provider patches a runtime only while it supports that version. Stay on an old one, and the job comes back to you. And a managed database that accepts connections from anywhere is still open. The provider did what you asked.

Our practice lab shows this with three files: a container image recipe, a cluster manifest and a file describing cloud resources. Whoever runs them, every setting in them is something you wrote and you own. In the exercise you list those pieces, say who would patch and configure each, and then answer the same question in code.

Then do it for your own service. List every place it runs or keeps data, mark the service model of each, and put a person's name on each job that is yours. Where you don't know, write open and go and find out. A job that nobody owns is a job that nobody does. And the provider's audit report, however clean, covers only their side of the line, so it says nothing about the settings you chose.

</details>
