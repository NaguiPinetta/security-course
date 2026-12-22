# Lesson 9.3 · Storing secrets: stores, vaults and environment variables

**Covers:** where a secret should live and how it reaches the program; environment variables and how they leak; files; secret stores and vaults; short-lived credentials; workload identity and OIDC; envelope encryption in one line; failing closed when a secret is missing; trying it with the lab's session key. **Does not cover:** how Kubernetes holds secrets (the Running services in production course, [Lesson 12.1](https://naguipinetta.github.io/production-course/learn/modules/m12-secrets/12-1-a-threat-model-for-secrets) and [Lesson 12.2](https://naguipinetta.github.io/production-course/learn/modules/m12-secrets/12-2-encryption-at-rest-and-rbac-for-secrets)), cloud roles (the AWS course, [Lesson 2.5](https://naguipinetta.github.io/aws-course/learn/modules/m02-iam-access-control/2-5-roles)), Actions secrets (the Git and GitHub course, [Lesson 11.5](https://naguipinetta.github.io/git-github-course/learn/modules/m11-github-actions/11-5-secrets-and-environment-variables)) or how envelope encryption works ([Lesson 3.3](../m03-cryptography-for-builders/3-3-symmetric-and-asymmetric-encryption.md)).

## 1 · The idea

A shop can keep its safe key under the till, in a locked cabinet with a sign-out book, or nowhere at all because the door opens for staff badges that stop working at the end of the shift. Each step means fewer copies, a shorter life and a better record of who used it.

Code has the same choices. The first rule is that the secret does not live in the code or in the repository. The program asks for it when it runs.

**Environment variables** are named values that the operating system hands to a process when it starts. They are easy and every platform has them. They also leak in ordinary ways: a child process inherits them, a crash report or debug page may print all of them, a CI script that runs `env` writes them to the log, and on the same computer your own user (and an administrator) can read the environment of your running processes. They do not change while the process runs.

A **file** with tight permissions, readable only by the account that runs the service, avoids the inheritance. The program reads it at start, or again when it changes. Container platforms can mount secrets this way. A file in the project folder is one `git add` or one image build away from leaking, so keep it outside.

A **secret store** (often called a **vault**) is a service whose job is to keep secrets. It encrypts them, decides who may read each one, writes down every read, and helps you change them. Cloud providers offer managed ones, and you can run one yourself. It costs a dependency: if the store is down, a service that is starting may not start. And the program still needs some way to prove who it is to the store.

That last problem is what **workload identity** solves. The platform vouches for the running program, so there is no first password to store. A cloud role attached to a server is one form. **OIDC** (OpenID Connect, a standard way for one system to sign a statement about who someone is) is another: a CI job receives a signed token that says which repository and branch it runs from, and the cloud trades it for access.

**Short-lived credentials** expire by themselves, often within minutes or hours. A leaked one is useful only until then. They do not help while the thing that hands them out is compromised, and the program must renew them.

Stores usually protect what they hold with **envelope encryption**: a data key encrypts the secret, and a second key, kept apart, encrypts the data key.

**Fail closed.** When a required secret is missing or obviously wrong, the program should refuse to start. It should not invent a value or fall back to a default. `helpdesk-lab` does invent one:

```python
app.config["SECRET_KEY"] = os.environ.get("HELPDESK_SECRET_KEY") or secrets.token_hex(32)
```

This is a fair choice for a practice app: there is no key in the code to leak. In a real service it hides a mistake. Each process makes its own key, so users are signed out at every restart, and two servers reject each other's sessions. Nobody is told that the setting was missing.

A good loader reads the value from a file or a variable, checks that it is there and long enough, and raises an error that names the setting and never shows the value.

## 2 · Why it matters

- **Where a secret lives decides who can read it.** Fewer readers and fewer copies mean fewer ways out.
- **A read log turns a guess into an answer.** After a leak, a store can show who fetched a value. A `.env` file cannot.
- **A silent default is an outage or a hole later.** Refusing to start is loud and cheap.
- **A store is not magic.** A program that may read a secret can also leak it.

## 3 · Try it

Twenty-five minutes, on your own lab on `127.0.0.1`. Use two terminals.

1. In the first terminal, start the lab with no key set:

```bash
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py
```

2. In the second, sign in and ask for a page that needs you to be signed in. The last command prints only the status code:

```bash
cd ~/security-practice/helpdesk-lab
curl -s -c jar.txt -d name=alice -d password=alice-practice-pw http://127.0.0.1:5050/login
curl -s -o /dev/null -w '%{http_code}\n' -b jar.txt "http://127.0.0.1:5050/tickets/search?q=printer"
```

3. Stop the lab with Ctrl+C, start it again, and repeat only the last command.
4. Stop the lab. Make a key outside the repository, readable by you alone. `umask 077` sets that for new files:

```bash
(umask 077; python3 -c 'import secrets; print(secrets.token_hex(32))' > ~/security-practice/helpdesk.key)
ls -l ~/security-practice/helpdesk.key
```

5. Start the lab with the key in its environment:

```bash
HELPDESK_SECRET_KEY="$(cat ~/security-practice/helpdesk.key)" .venv/bin/python app.py
```

6. Sign in again (both commands of step 2), restart the lab as in step 5, and repeat the last command.
7. With the lab running, see that the environment is readable. This counts the variable and does not print its value:

```bash
ps eww -p "$(lsof -ti tcp:5050 -sTCP:LISTEN)" | grep -c "HELPDESK_SECRET_KEY="
```

8. Stop the lab. Then do the exercise that follows the steps: a loader that fails closed.

**What you should see:** (2) `{"ok":true,"user":"alice"}`, then `200`. (3) `401`: the new process made a new key, so your cookie is no longer valid. (4) A line starting `-rw-------`, so only your user can read the file. (6) `200` after the restart, because both processes used the same key. (7) `1`: anyone who can run this command as your user can read the value. (8) All tests pass.

## 4 · On your service

Read-only first.

1. For each secret in your inventory, write where it lives now and how it reaches the program: in code, a file, an environment variable, a store, or an identity with no stored secret.
2. Find the defaults. Search your settings code for `or`, `getenv` with a second argument and `||` next to a secret name.
3. Check whether debug pages, crash reports or CI steps can print the environment.
4. For CI that reaches a cloud or a registry with a stored long-lived key, note whether the platform offers OIDC instead.

Agree with your team before moving a secret or changing how it is loaded. Questions to bring to the team: Which secrets could be replaced by a workload identity? If the store is down, what stops working?

## 5 · Check yourself

1. Name two ways an environment variable leaks. **Any two: inherited by child processes, printed in a crash report or debug page, dumped by a CI script, read by the same user or an administrator.**
2. What does a secret store add over a file? **Access control per secret, a record of reads, encryption and help with rotation.**
3. What problem does workload identity solve? **The program proves who it is without a stored first password.**
4. What does fail closed mean for configuration? **If a required secret is missing or weak, the program refuses to start and does not use a default.**
5. Do short-lived credentials make a leak harmless? **No. It works until it expires, and a compromised issuer keeps handing out new ones.**

## 6 · Record note

In section 9 of your [Security record](../../kit/security-record.md), add to each secret how it reaches the program and what happens when it is missing. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- OWASP Cheat Sheet Series, Secrets Management: https://cheatsheetseries.owasp.org/
- GitHub Docs, OpenID Connect: https://docs.github.com/en/actions/concepts/security/openid-connect
- NIST SP 800-57 Part 1 Rev. 5, Recommendation for Key Management: https://csrc.nist.gov/pubs/sp/800/57/pt1/r5/final

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A shop can keep the safe key under the till, in a cabinet with a sign-out book, or use staff badges that stop working when the shift ends. Each step means fewer copies, a shorter life and a better record.

For code, the first rule is that a secret does not live in the repository. The program asks for it when it runs.

Environment variables are the usual way. They are easy, and they leak in ordinary ways. Child processes inherit them. Crash reports print them. A CI script dumps them into a log. And your own user can read the environment of your running programs.

A file with tight permissions, outside the project folder, avoids the inheritance. A secret store, or vault, goes further. It controls who reads each secret and writes down every read. It is also one more thing that can be down.

The program still has to prove who it is to the store. Workload identity solves that: the platform vouches for the program, so there is no first password. A cloud role is one form, and O I D C tokens for CI jobs are another. Short-lived credentials go further still, because a leaked one expires.

Stores usually protect what they hold with envelope encryption: one key encrypts the secret, and a second key, kept apart, encrypts that one. A store is not magic. A program that may read a secret can also leak it.

Now the lab. Its session key comes from an environment variable, and if that is missing, it makes a random one. You sign in, restart the lab, and your cookie is refused, because the new process has a new key. Nobody told you the setting was missing. Then you create a key in a file only you can read, start the lab with it, and the session survives a restart. One more command shows that the environment can be read, without printing the value.

In a real service, fail closed. If a required secret is missing or too short, refuse to start. Name the setting in the error, and never the value. You write that loader in the exercise.

Why not keep the random fallback? Because each process then has its own key. Users are signed out at every restart, and two servers reject each other's sessions.

At work, write down for each secret how it reaches the program, and look for defaults that quietly replace a missing one. Agree with your team before you move anything.

</details>
