# Lesson 11.2 · Hardening GitHub Actions workflows

**Covers:** a read-only workflow token; pinning actions to commit SHAs and looking them up; script injection from pull request text; secrets in logs; `pull_request_target`; OIDC instead of long-lived cloud keys; environments and approvals. **Does not cover:** workflow secrets and permissions from the start (the Git and GitHub course, [Lesson 11.5](https://naguipinetta.github.io/git-github-course/learn/modules/m11-github-actions/11-5-secrets-and-environment-variables)), Dependabot and repository security features ([Lesson 14.1](https://naguipinetta.github.io/git-github-course/learn/modules/m14-more-github-features/14-1-security-features)), or the scans themselves (Lessons [11.3](11-3-static-analysis-sast-in-ci.md) to [11.5](11-5-scanning-infrastructure-as-code.md)).

## 1 · The idea

Think of a contractor working in your office. You give them a key to one room, not the master key. You check who they are by their ID, not by the name on their van. And you do not read a note a stranger hands you aloud as if it were your own instruction.

A workflow needs the same care. The lab's `.github/workflows/ci.yml` shows five ways to lack it:

```yaml
on:
  pull_request_target:
permissions: write-all
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          ref: ${{ github.event.pull_request.head.sha }}
      - run: echo "Testing ${{ github.event.pull_request.title }}"
      - run: echo "Using key ${{ secrets.DEPLOY_KEY }}"
      - run: pip install -r requirements.txt
```

**The dangerous trigger.** `pull_request` runs the pull request's code with a read-only token and no secrets when it comes from a fork. `pull_request_target` runs in the context of your own repository, with your secrets and possibly a write token. It exists for jobs such as adding a label, which never run the proposed code. Here the workflow then checks out the pull request's code anyway. Installing its requirements runs code the author chose.

**Least privilege.** `permissions: write-all` lets the token write almost anything. State what the job needs, usually `contents: read`. Everything you leave out gets no access.

**Pinning.** A tag such as `v4` can be moved. A **commit SHA**, the 40 character ID of one exact version of the code, cannot. Write it like this, with the version in a comment:

```yaml
      - uses: actions/checkout@<40-character commit SHA of the release you reviewed> # <version>
```

To look it up: open the action's repository and check the owner's name. Open Releases and choose a release you have read about. Click the short commit ID next to it, and copy the full 40 characters from that commit's page. Check that the page does not warn that the commit belongs to another repository. GitHub can also require full SHAs: the setting is in the repository's Actions settings.

Pinning has costs. Fixes no longer arrive by themselves, so let Dependabot propose updates. And a pinned action may still download something unpinned while it runs.

**Script injection.** `${{ ... }}` is replaced with text **before** the shell reads the script. A pull request title is text a stranger writes. If it contains a quote and a semicolon, the shell reads a new command. Pass it through `env:` and quote the variable; then it stays data.

**Secrets in logs.** GitHub hides exact secret values in logs, but not an encoded or partial copy. Do not print them, and give a secret only to the step that uses it.

**OIDC.** A stored cloud key works from anywhere, for months. With **OpenID Connect** (OIDC), the job asks GitHub for a signed statement of who it is, and the cloud gives back a token that expires soon. Your cloud role must check the statement's subject, which names the repository and, if you use one, the environment. Without that check, other people's workflows could use the role.

**Environments and approvals.** An **environment** is a named target such as `production`, with its own secrets. It can require a named reviewer to approve before the job starts. As of December 2026, on Free, Pro and Team plans, required reviewers work only on public repositories.

```yaml
  deploy:
    runs-on: ubuntu-latest
    environment: production
    permissions:
      contents: read
      id-token: write
```

The workflow linter in this course reads the same five things. It cannot see what an action does inside.

## 2 · Why it matters

- **One bad line is enough.** A title pasted into a shell lets a stranger run commands in your job.
- **A small token limits the damage.** Read-only rights turn a stolen token into a smaller problem.
- **Pins keep code still.** In March 2026, moved Trivy action tags changed what workflows ran ([Lesson 11.1](11-1-threats-to-the-build-pipeline.md)).
- **No stored key, no stored key to steal.** OIDC replaces it with a short-lived one.

## 3 · Try it

Twenty-five minutes, on your own lab only ([Lesson 0.2](../m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md)). Nothing runs on GitHub.

1. See the injection on your own computer. This title is a harmless one that tries to add a command:

```bash
TITLE='x"; echo INJECTED; echo "'
```

2. Paste it into a script the way `${{ }}` does, then pass it as a variable instead:

```bash
bash -c "echo \"Testing $TITLE\""
PR_TITLE="$TITLE" bash -c 'echo "Testing $PR_TITLE"'
```

3. Open `.github/workflows/ci.yml` in your lab and replace everything below the two comment lines with:

```yaml
name: CI
on:
  pull_request:
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@<40-character commit SHA of the release you reviewed> # <version>
        with:
          persist-credentials: false
      - env:
          PR_TITLE: ${{ github.event.pull_request.title }}
        run: echo "Testing $PR_TITLE"
      - run: pip install -r requirements.txt
```

4. Replace the two placeholders. Look up the SHA as described above. If you cannot right now, use forty zeros and write `FAKE, replace before use` as the comment. `persist-credentials: false` stops checkout from leaving the token on disk for later steps.
5. Check your work, then paste the file into the check card of this lesson:

```bash
node ~/security-course/practice/check.mjs 11.2
```

6. Commit:

```bash
git commit -am "Harden the CI workflow"
```

**What you should see:** (2) The first command prints `Testing x`, then `INJECTED` on its own line, then an empty line. The second prints `Testing x"; echo INJECTED; echo "` as plain text. (5) Five ✓ lines and `5 of 5 checks pass.` The card says no security problems were found and that the one action is pinned. A fake SHA passes these checks because they only look at the shape. (6) One file changed.

## 4 · On your service

Read-only first. Changing a shared workflow is something to agree with your team.

1. Search your workflow files for `pull_request_target`, `workflow_run`, `write-all`, `secrets.` and `${{ github.event`.
2. List each `uses:` line that is not a 40 character SHA.
3. List long-lived cloud keys stored as secrets, and whether your cloud supports OIDC.
4. Check which jobs deploy, and whether a person has to approve them.

Questions to bring to the team: Who may change a workflow file, and who reviews it? Which deploy needs an approval today? Who updates the pinned SHAs, and how often?

## 5 · Check yourself

1. Why is `@v4` weaker than a commit SHA? **A tag can be moved to other code; a full commit SHA names one exact version.**
2. Why does passing the title through `env:` stop the injection? **The shell reads the variable's value as data, not as part of the script.**
3. What makes `pull_request_target` risky with a checkout of the pull request? **The stranger's code runs with your repository's secrets and possibly a write token.**
4. What does OIDC replace? **Long-lived cloud keys stored as secrets, with a short-lived token for one job.**
5. What must the cloud role check? **The claims in GitHub's signed statement, above all the subject that names the repository and environment.**

## 6 · Record note

In section 11 of your [Security record](../../kit/security-record.md), write for each workflow: its token rights, whether every action is pinned, and how it signs in to the cloud. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- GitHub Docs, Secure use reference: https://docs.github.com/en/actions/reference/security/secure-use (checked 2026-12-22).
- GitHub Docs, Events that trigger workflows, `pull_request_target`: https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows (checked 2026-12-22).
- GitHub Docs, OpenID Connect: https://docs.github.com/en/actions/concepts/security/openid-connect (checked 2026-12-22).
- GitHub Docs, Deployments and environments: https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments (checked 2026-12-22).
- GitHub Docs, Managing GitHub Actions settings for a repository: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository (checked 2026-12-22).

All text, code and examples in this lesson are original. roadmap.sh (DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A contractor in your office gets a key to one room, not the master key. You check their ID, not the name on the van. And you never read a stranger's note aloud as your own instruction. A workflow needs the same habits.

The practice workflow in our lab breaks five of them. It uses a trigger called pull request target. That runs with your repository's secrets and possibly a write token, and here it also checks out the stranger's code. The ordinary pull request trigger gives a pull request from a fork a read only token and no secrets.

Second, the token has every write right. Give it read access to the contents, and nothing else.

Third, the checkout action is named by a tag, and a tag can be moved. A commit SHA, forty characters naming one exact version, cannot. Look it up on the action's release page, check that the repository is the right one, and keep the version in a comment. Pins do not update themselves, so let Dependabot propose updates.

Fourth, the pull request title is pasted into a shell script. The double braces are replaced before the shell reads the line, so a title with a quote and a semicolon becomes a command. Pass the title through an environment variable and quote it. Then it stays data.

Fifth, a deploy key is printed. Logs hide exact secret values only. Do not print them, and give a secret only to the step that needs it.

Two more tools. With OpenID Connect, the job proves who it is and gets a short-lived cloud token, so no long-lived key is stored. Your cloud role must check which repository is asking. And an environment can require a person to approve a deploy. As of December 2026, on Free, Pro and Team plans, required reviewers work only on public repositories.

On your own service, start by reading only. Search the workflow files for the risky trigger, for write all, and for secrets. List every action that is not pinned to a full SHA, any long-lived cloud key, and whether a person approves a deploy. Then agree changes with your team.

In the lab you first watch the injection on your own computer, then fix the file, run the check, and commit. The linter reads the same five things. It cannot see what an action does inside.

</details>
