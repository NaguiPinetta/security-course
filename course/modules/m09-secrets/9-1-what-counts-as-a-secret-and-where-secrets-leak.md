# Lesson 9.1 · What counts as a secret, and where secrets leak

**Covers:** what makes a value a secret; secrets, configuration and identifiers; the places secrets leak (repositories, logs, container images, tickets, CI output, chat and client-side bundles); why a copy is as good as the original; redacting a log line; sorting your own service's values. **Does not cover:** scanning for secrets ([Lesson 9.2](9-2-finding-secrets-with-gitleaks.md)), storing them ([Lesson 9.3](9-3-storing-secrets-stores-vaults-and-environment-variables.md)), changing them ([Lesson 9.4](9-4-rotation-and-revocation.md)), secrets in image layers in depth (the Docker course, [Lesson 7.3](https://naguipinetta.github.io/docker-course/learn/modules/m07-image-size-and-security/7-3-keeping-secrets-out-of-images)) or the never-commit list (the Git and GitHub course, [Lesson 1.4](https://naguipinetta.github.io/git-github-course/learn/modules/m01-repository-basics/1-4-ignoring-files-with-gitignore)).

## 1 · The idea

A hotel key card, a room number and the breakfast hours are three kinds of information. The key card opens a door for whoever holds it. The room number points at one room, and knowing it opens nothing. The breakfast hours are how the place is set up.

Programs have the same three kinds.

A **secret** is a value that gives power to whoever holds it: sign in, decrypt, sign, spend or read. Passwords, API keys, access tokens, private keys, session signing keys and database connection strings that include a password are secrets. So are one-off values such as a password reset code, for as long as they work.

**Configuration** is a value that changes how the program behaves and gives no access by itself: a port, a log level, a page size, the address of another service.

An **identifier** names something: a user name, an account number, a key ID, the client ID of an OAuth app. Identifiers can be private (an email address is personal data) without being secrets. The test is one question: **if a stranger has this value, can they do something they could not do before?** If yes, treat it as a secret.

Two habits follow. A system must never treat an identifier as proof. And when one string holds both kinds, such as `postgres://app:<password>@example.com/helpdesk`, the whole string is a secret.

**A copy works as well as the original.** A stolen key card can be noticed because it is missing. A copied secret leaves nothing missing. It works from anywhere until the system that accepts it stops accepting it.

**Where secrets leak.** A secret leaks when it is written somewhere that more people, or more programs, can read than need to.

| Place | How it gets there | Who can then read it |
|---|---|---|
| Repository | hard-coded value, a committed `.env`, a test file | everyone with a clone, also after deletion |
| Logs | a request, a header or an error is logged whole | everyone who reads logs, and the log vendor |
| Container image | a build argument or a copied file stays in a layer | everyone who can pull the image |
| Tickets and documents | "here is the token, try it" | everyone with access, search included |
| CI output | a script prints its environment or echoes a value | everyone who can see the build |
| Chat | pasted to a colleague | the channel, its history, connected apps |
| Client-side bundle | a build tool copies a variable into the JavaScript | every visitor |

The last row surprises people. Code that runs in a browser or a mobile app is in the user's hands. Minifying it does not hide anything (Module 3 calls that obfuscation). If the page needs to call a paid API, the call goes through your server, which holds the key.

Logs are the quietest leak. In `helpdesk-lab`, the sign-in route writes what it received:

```python
log.info("login attempt name=%s password=%s", name, pw)
```

[Lesson 8.5](../m08-secure-coding-the-server-side/8-5-errors-logs-and-information-leaks.md) fixes this line. The lesson for this module is wider: every password typed there is now a secret stored in a file, with a different set of readers and a different lifetime from the password table.

**Redaction** means replacing the secret part of a text with a placeholder before it is stored or shown. It is a safety net. The better fix is not to pass the secret to the log at all, because a redactor only knows the shapes you taught it.

## 2 · Why it matters

- **One secret skips your other controls.** Login checks and input validation do not help when the caller presents a valid key.
- **Leaks are copies, and copies travel.** Clones, caches, backups and log archives keep a value long after the source line is gone.
- **You cannot protect what you have not listed.** A team that has no list of its secrets cannot say which one to revoke.
- **Redacting everything has a cost.** A log with no identifiers is useless in an incident, so remove secrets and keep names.

## 3 · Try it

Twenty-five minutes, on your own lab on `127.0.0.1`. Use two terminals.

1. Start the lab in the first terminal:

```bash
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py
```

2. In the second terminal, sign in as alice with the lab's practice password:

```bash
cd ~/security-practice/helpdesk-lab
curl -s -c jar.txt -d name=alice -d password=alice-practice-pw http://127.0.0.1:5050/login
```

3. Read what the server wrote about that:

```bash
grep "login attempt" helpdesk.log | tail -n 1
```

4. Ask Git whether that file could be committed by accident:

```bash
git check-ignore -v helpdesk.log
```

5. Stop the lab with Ctrl+C. Then sort these eight values into secret, configuration or identifier. Write your answers before you read ours.

| | Value |
|---|---|
| a | the lab's port number, 5050 |
| b | the user name `alice` |
| c | the key that signs the session cookie |
| d | a connection string with a password in it |
| e | the client ID of an OAuth application |
| f | a password reset code that was sent a minute ago |
| g | the address of the mail server |
| h | a CI token that can push to your repository |

6. Do the exercise that follows the steps: write `redact`, which removes secret values from a log line and keeps the rest.

**What you should see:** (2) `{"ok":true,"user":"alice"}`. (3) A line that ends `INFO login attempt name=alice password=alice-practice-pw`, with your own date and time. If you have already done Lesson 8.5, your line holds no password. (4) A line that names `.gitignore`, a line number and the pattern `helpdesk.log`, so Git leaves the file alone. The secret is still on disk. (5) Secret: c, d, f, h. Configuration: a, g. Identifier: b, e. (6) All tests pass.

## 4 · On your service

Read-only first, and write no values down anywhere.

1. List the values your service needs to start: environment variables, settings files, deployment manifests, CI settings. For each, write the name, and mark it secret, configuration or identifier.
2. For each secret, list every place it is stored or copied: the secret store, developer laptops, CI, the running process.
3. Search your recent logs for field names such as `password`, `token`, `authorization` and `api_key`. Do it where you are allowed to read logs, and do not paste matching lines anywhere.
4. If your service has a browser or mobile client, open its built bundle and search for the same names.

Questions to bring to the team: Which of our secrets would we struggle to change today? Who can read our logs and CI output, and is that the same group that may know the secrets?

## 5 · Check yourself

1. What question separates a secret from configuration or an identifier? **If a stranger has this value, can they do something they could not do before?**
2. Why is a copied secret harder to notice than a stolen key card? **Nothing goes missing, and the copy works until the accepting system refuses it.**
3. Is an API key inside a minified JavaScript bundle protected? **No. Every visitor receives the code, and minifying does not hide the value.**
4. Why is redaction a safety net and not the fix? **It only removes the shapes it knows; the fix is not to log the secret at all.**
5. Is a connection string with a password configuration? **No. The whole string is a secret, because it gives access.**

## 6 · Record note

In section 9 of your [Security record](../../kit/security-record.md), start the inventory: one line per secret with its name, where it lives and who owns it, never its value. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- MITRE CWE-798, Use of Hard-coded Credentials: https://cwe.mitre.org/data/definitions/798.html
- MITRE CWE-532, Insertion of Sensitive Information into Log File: https://cwe.mitre.org/data/definitions/532.html
- OWASP Cheat Sheet Series, Secrets Management and Logging: https://cheatsheetseries.owasp.org/

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A hotel gives you a key card, a room number and the breakfast hours. The card opens a door for whoever holds it. The number points at a room and opens nothing. The hours are how the place is set up.

Programs have the same three kinds of value. A secret gives power to whoever holds it: a password, an API key, a token, a private key. Configuration changes how the program behaves: a port, a log level, a page size. An identifier names something: a user name, a key ID, the client ID of an app. One question sorts them. If a stranger has this value, can they do something they could not do before? If yes, it is a secret.

A copied secret is worse than a lost key card, because nothing goes missing. It keeps working until the system that accepts it says no.

Two habits follow. Never treat an identifier as proof of anything. And when one string holds both, such as a database connection string with a password inside, the whole string is a secret.

So where do secrets leak? In repositories, where deleting a line does not remove it from history. In logs, when a whole request is written down. In container images, in a layer. In tickets and chat, when someone says "here is the token, try it". In CI output, when a script prints its environment. And in client-side bundles. Code that runs in a browser is in the user's hands, and every visitor can read it.

The quietest one is the log. Our lab's sign-in route writes the name and the password it received into a file. In the lesson you sign in as alice, read that line, and see her password in plain text. Git ignores the file, so it won't be committed. The password is still on disk.

A client-side bundle does not become safe by being minified. If a page needs a paid API, the call goes through your server, which holds the key.

Redaction means replacing the secret part of a text with a placeholder. It helps, but it only knows the shapes you taught it. The better fix is not to hand the secret to the log at all. Keep the names, so you can still investigate, and drop the values.

Then you sort eight values yourself, and write a small redact function that the tests try on several kinds of line.

At work, start by listing names, never values. Every secret, where it is stored, where it is copied, and who owns it. A team with no list cannot say which secret to revoke.

</details>
