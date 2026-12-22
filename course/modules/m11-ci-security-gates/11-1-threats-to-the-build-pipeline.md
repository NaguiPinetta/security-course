# Lesson 11.1 · Threats to the build pipeline

**Covers:** what a build pipeline holds and why it is a target; poisoned pull request code, stolen runner secrets, poisoned caches, third-party actions and artifacts; a small threat model of a pipeline; the March 2026 hijack of the Trivy action tags. **Does not cover:** fixing the workflow file ([Lesson 11.2](11-2-hardening-github-actions-workflows.md)), provenance and signing ([Lesson 10.6](../m10-dependencies-and-the-supply-chain/10-6-provenance-and-signing-slsa-and-sigstore.md)), or how caches and artifacts work (the Git and GitHub course, [Lesson 11.6](https://naguipinetta.github.io/git-github-course/learn/modules/m11-github-actions/11-6-caching-dependencies-and-artifacts)).

## 1 · The idea

Picture the loading dock of a shop. Deliveries come in, goods go out, and the person working there holds the keys. Nobody thinks of the dock as the shop. Yet whoever controls it decides what reaches the shelves.

A **build pipeline** is that dock. It is the set of automatic jobs that take your code, test it, package it and ship it. In GitHub Actions a **workflow** is one such file, and each **job** runs on a **runner**, a machine that starts, does the work and, on GitHub-hosted runners, is thrown away.

While it runs, a job often holds things an attacker wants: **secrets** (passwords and keys stored for the pipeline), the **workflow token** (a temporary credential for your repository), and the ability to publish what your users will run. It also executes code that your team did not write. So ask of every job: whose code runs here, and what can that code reach?

Five threats cover most of it.

- **Poisoned pull request code.** Anyone who can open a pull request can propose code. A test job runs that code. If the job also holds secrets or a write token, the author of the pull request holds them too.
- **Stolen runner secrets.** Every step of a job runs on the same machine. One bad step can read what the other steps were given, from files, environment variables or the memory of the runner's process.
- **Poisoned caches.** A **cache** saves downloaded files between runs. Nothing signs them. Whoever can write a cache that a more trusted job restores can feed it files.
- **Third-party actions.** An **action** is a reusable step from another repository. You run its code with your job's rights. `uses: some/action@v4` follows a **tag**, a name that its owner, or a thief with their access, can move to other code.
- **Artifacts.** An **artifact** is a file one job uploads for another. A privileged job that unpacks or runs an artifact built from a pull request runs the outsider's work.

**The example that happened.** On 19 March 2026, attackers who held stolen credentials moved version tags of `aquasecurity/trivy-action`, the action many teams used to run the Trivy scanner, so that the tags pointed at malicious code. All seven tags of `setup-trivy` were replaced too. The code read the runner's memory for secrets and searched the machine for keys and cloud credentials, then sent them away. Teams had changed nothing: the same line in their workflow now ran different code. The advisory tells anyone who may have run it to rotate every secret the pipeline could reach.

A security scanner was the way in. A tool is not safe because of what it is for.

**Draw it the Module 4 way.** Reuse the shape from [Lesson 4.2](../m04-threat-modelling/4-2-drawing-the-system-data-flows-and-trust-boundaries.md): boundaries where trust changes, flows that cross them, and threats on each flow. A pipeline has at least these:

| Boundary | What crosses it |
|---|---|
| b1 outsider to runner | a pull request's code, title and branch name |
| b2 third party to runner | action code, downloaded tools, packages |
| b3 runner to the outside | published images, deploy calls, tokens |
| b4 one run to the next | caches and artifacts |

Then walk STRIDE over each flow ([Lesson 4.3](../m04-threat-modelling/4-3-stride-one-boundary-at-a-time.md)). For a pipeline, **tampering** (changed code or files), **information disclosure** (leaked secrets) and **elevation of privilege** (outsider code with insider rights) come up most.

Two limits keep the model honest. A runner that is thrown away protects the next job, not the secrets in this one. And a model lists what could happen. It does not tell you that it has.

## 2 · Why it matters

- **The pipeline can change what you ship.** A bad step in a release job reaches every user of the release.
- **It holds the strongest keys.** Deploy keys and registry passwords often live there and nowhere else.
- **It runs other people's code by design.** Actions, packages and pull requests are all input.
- **It is rarely reviewed.** Workflow files often change with less care than application code.

## 3 · Try it

Twenty minutes, with your lab copy. The lab has a practice workflow with planted problems. It sits inside the lab folder, so nothing runs it. Keep to your own files ([Lesson 0.2](../m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md)).

1. Go to the lab and list the lines that decide who can do what:

```bash
cd ~/security-practice/helpdesk-lab
grep -nE "pull_request_target|permissions|uses:|github\.event|secrets\." .github/workflows/ci.yml
```

2. Create the folder, then in your editor create `docs/security/pipeline-threats.yaml`:

```bash
mkdir -p docs/security
```

```yaml
boundaries:
  - { id: b1, name: Outsider's pull request to runner }
  - { id: b2, name: Third-party code to runner }
flows:
  - { id: p1, from: contributor, to: runner, data: "code, title, branch name", crosses: [b1] }
  - { id: p2, from: action repository, to: runner, data: "action code", crosses: [b2] }
threats:
  - { id: t1, flow: p1, stride: E, threat: "pull request code runs with a write token", control: "read-only token, pull_request trigger", owner: alice, status: open }
```

3. Add at least two more rows for p1 and three for p2, one for each line of step 1 that worries you. Put your own name as `owner`.
4. Paste the file into the check card of this lesson and fix what it reports.
5. Commit:

```bash
git add docs/security/pipeline-threats.yaml
git commit -m "Threat model: build pipeline"
```

**What you should see:** (1) Six lines: the `pull_request_target:` trigger, `permissions: write-all`, the checkout with `@v4`, the `ref:` that takes the pull request's code, the `echo` of the title and the `echo` of `DEPLOY_KEY`. (2) Nothing printed. (4) The card reports two flows, your number of threats, and that every boundary-crossing flow is covered. It may warn about STRIDE letters you did not use. (5) One new file.

## 4 · On your service

Read-only. Open the workflow or pipeline files of your service.

1. For each job, write down what it holds: which secrets, which token rights, what it can publish.
2. For each job, write down whose code it runs: your team's, a pull request author's, a third party's.
3. Mark every job where both lists are long. That is where to look first.
4. Ask who can change the workflow files, and whether that change needs a review.

Questions to bring to the team: Which pipeline secret would hurt most if it left today? Which third-party actions do we run, and who reviewed them? Did anything we run use the Trivy actions in March 2026, and did we rotate?

## 5 · Check yourself

1. Why is a pull request a threat to a pipeline? **The pipeline may run the proposed code on a machine that holds secrets or a write token.**
2. What can a moved tag do? **It makes the same `uses:` line run different code, without any change in your repository.**
3. Why is a cache a trust boundary? **One run writes files that a later, maybe more trusted, run unpacks and uses.**
4. What did the March 2026 action code take? **Secrets from the runner's memory, and keys and cloud credentials on the machine.**
5. Does a fresh runner for each job protect the job's secrets? **No. It protects later jobs; a bad step in this job can still read them.**

## 6 · Record note

In section 11 of your [Security record](../../kit/security-record.md), list each pipeline job that holds a secret or a write right, what it holds, and whose code runs in it. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- GitHub advisory GHSA-69fq-xp46-6x23 (CVE-2026-33634), Trivy ecosystem supply chain compromise: https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23 (checked 2026-12-22).
- GitHub Docs, Secure use reference: https://docs.github.com/en/actions/reference/security/secure-use (checked 2026-12-22).
- GitHub Docs, Dependency caching: https://docs.github.com/en/actions/reference/workflows-and-actions/dependency-caching (checked 2026-12-22).

All text, code and examples in this lesson are original. roadmap.sh (DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

Think of the loading dock of a shop. Nobody calls it the shop, but whoever controls it decides what reaches the shelves. Your build pipeline is that dock.

A pipeline is the set of automatic jobs that test, package and ship your code. Each job runs on a runner. While it runs, it often holds secrets, a temporary token for your repository, and the power to publish what your users will run. It also executes code your team did not write. So ask two things of every job: whose code runs here, and what can that code reach?

Five threats cover most of it. First, poisoned pull request code: if a job runs a stranger's proposal while holding secrets, the stranger holds them. Second, stolen runner secrets: every step shares one machine, so one bad step can read what the others were given. Third, poisoned caches: saved files that nothing signs. Fourth, third party actions: you run another repository's code, and a tag in your file can be moved. Fifth, artifacts: files one job hands to another, which a privileged job should not trust.

This happened. On the nineteenth of March 2026, attackers with stolen credentials moved version tags of the Trivy action, a security scanner step that many teams used. All seven tags of its setup action were replaced too. The new code read the runner's memory for secrets and searched for keys and cloud credentials. Teams had changed nothing. The same line in their workflow now ran different code. The advisory says to rotate every secret the pipeline could reach.

To model your own pipeline, reuse the shape from module four. Draw the boundaries: outsider to runner, third party to runner, runner to the outside, and one run to the next. List the flows that cross them. Then walk the six letters of the threat method over each flow. In pipelines, changed files, leaked secrets and outsiders gaining rights come up most.

Two limits. A runner that is thrown away protects the next job, not the secrets in this one. And a model lists what could happen, not what has.

Why care? The pipeline can change what you ship. It often holds your strongest keys. It runs other people's code by design, and its files are often reviewed with less care than application code.

In the lab, you list the risky lines of a practice workflow, write a small threat model file, check it in the card, and commit it. In the next lesson you fix the workflow itself.

</details>
