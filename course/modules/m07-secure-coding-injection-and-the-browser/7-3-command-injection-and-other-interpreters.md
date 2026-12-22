# Lesson 7.3 · Command injection and other interpreters

**Covers:** what command injection is and why a shell makes it possible; the fix, an argument list with no shell; checking a value that becomes a file name or an option; the same mistake with templates, `eval` and other interpreters; proving the fix with a harmless probe on your own machine. **Does not cover:** SQL ([Lesson 7.2](7-2-sql-injection.md)); HTML and scripts in the browser ([Lesson 7.4](7-4-cross-site-scripting-xss.md)); file paths and uploads ([Lesson 8.3](../m08-secure-coding-the-server-side/8-3-path-traversal-and-file-uploads.md)); unsafe deserialisation ([Lesson 8.2](../m08-secure-coding-the-server-side/8-2-insecure-deserialisation.md)); prompt injection in AI features ([Lesson 16.2](../m16-securing-ai-features/16-2-prompt-injection-and-the-lethal-trifecta.md)).

## 1 · The idea

Picture asking a helpful assistant: "File this under the name written on the sticky note." If the note says "Invoices, and then shred the cabinet", an assistant who reads it all as orders does both.

A **shell** is such an assistant. It is the program (`sh`, `bash`, `cmd`) that reads a line of text and decides which programs to run. Characters such as `;`, `|`, `&`, `$( )` and backticks are its grammar. **Command injection** happens when code builds that line from a user's text, so the user gets to write grammar.

`helpdesk-lab` has a small tool, `archive.py`, that packs the attachments folder. The label is a ticket title typed by a user:

```python
def archive(label: str) -> int:
    # PLANTED (Lesson 7.3): the label is pasted into a shell command
    return subprocess.run(f"tar -czf archive-{label}.tar.gz attachments", shell=True).returncode
```

With the label `printer`, the shell receives `tar -czf archive-printer.tar.gz attachments`. With the label `x-$(echo INJECTED)`, it first runs `echo INJECTED`, then puts the output into the line. The archive is called `archive-x-INJECTED.tar.gz`. Our command was harmless. Any other command would have run the same way, with the permissions of whoever runs the tool.

**The fix: no shell.** Give the operating system the program and its arguments as a list:

```python
return subprocess.run(["tar", "-czf", f"archive-{label}.tar.gz", "attachments"]).returncode
```

Now no shell reads the line. `tar` receives exactly one file name, whatever characters it contains. Quoting the value by hand, or with `shlex.quote`, can work on POSIX shells, but every new call needs it again. The list removes the question. How a shell rewrites a line before running it is covered in the Linux course's [quoting lesson](https://naguipinetta.github.io/linux-course/learn/modules/m07-shell-programming/7-2-literals-and-quoting).

**The value still means something to the program.** Without a shell, `tar` still reads its arguments. A `/` in the label points the output into another folder. GNU `tar` can read a name containing `:` as a file on another machine. A value that starts with `-` can be taken for an option. So also **validate**: accept only what a label needs.

```python
if not re.fullmatch(r"[A-Za-z0-9 _-]{1,60}", label):
    print("label: use 1 to 60 letters, digits, spaces, - or _", file=sys.stderr)
    return 2
```

This refuses some honest titles, for example ones with accents or full stops. That is the trade-off. If that hurts, name the file after the ticket number and keep the title as data inside it.

**Other interpreters.** The pattern repeats wherever a program reads text as instructions:

- **Server-side templates.** If user text becomes the template itself, as in `render_template_string(user_text)`, the template language runs it. In Jinja this can lead to running code on the server. Keep templates in files you wrote and pass user text in as a variable.
- **`eval` and `exec`.** They run the string as program code. For data, use a parser such as `json.loads`.
- **LDAP, XPath, mail and HTTP headers.** Each has its own special characters. Use the library's escaping or a structured API, and reject line breaks in header values.
- **Language models.** Text that a model reads can steer it. No escaping solves this one; [Lesson 16.2](../m16-securing-ai-features/16-2-prompt-injection-and-the-lethal-trifecta.md) covers it.

**Spot it in another language.** A Node handler that exports a report:

```js
const { exec } = require('node:child_process');

app.post('/reports/export', (req, res) => {
  const format = req.body.format === 'csv' ? 'csv' : 'json';
  const name = req.body.name;
  exec(`./export-report --format ${format} --out reports/${name}`, (err) => {
    res.sendStatus(err ? 500 : 201);
  });
});
```

## 2 · Why it matters

- **The prize is the machine.** An injected command runs as your service, with its files, secrets and network access.
- **It hides in glue code.** Export jobs, image conversion, backups, git calls and admin scripts are where command lines get built.
- **The source may be far away.** A title saved through the web can reach a shell weeks later in a nightly job.
- **The fix is usually one line.** An argument list costs nothing, and a check of the value covers what is left.

## 3 · Try it

Fifteen minutes, on your own lab. One terminal is enough; the lab does not need to run.

1. Make the lab with `node ~/security-course/practice/setup.mjs helpdesk-lab` if you haven't yet, and run the tool the normal way:

```bash
cd ~/security-practice/helpdesk-lab
.venv/bin/python archive.py printer
ls *.tar.gz
```

2. Send a harmless probe. The single quotes stop your own shell from running it, so the text reaches the program as typed:

```bash
.venv/bin/python archive.py 'x-$(echo INJECTED)'
ls *.tar.gz
```

3. Find the bug with the course's Semgrep rules:

```bash
node ~/security-course/practice/scan.mjs semgrep --only shell
```

4. In `archive.py`, replace the `return subprocess.run(...)` line with the list version from section 1. Run step 2 again.
5. Add the check of the label above that line, and add `import re` at the top of the file.
6. Try the probe and a normal label:

```bash
.venv/bin/python archive.py 'x-$(echo INJECTED)'
.venv/bin/python archive.py 'printer check'
```

7. Check your work, then commit:

```bash
node ~/security-course/practice/check.mjs 7.3
git commit -am "Run tar without a shell and check the label"
```

**What you should see:** (1) `archive-printer.tar.gz`. (2) A new file, `archive-x-INJECTED.tar.gz`: your text ran as a command. (3) One finding, `archive.py:11  course.python.shell-command`. (4) A new file whose name contains `$(echo INJECTED)` literally: it is now only a name. (6) The probe prints `label: use 1 to 60 letters, digits, spaces, - or _` and makes no file. The normal label makes `archive-printer check.tar.gz`. (7) Four ✓ lines and `4 of 4 checks pass.` The checker runs your tool in a scratch folder under `.check/`, so it leaves your archives alone.

## 4 · On your service

Read-only first.

1. Search your code for calls that start programs: `subprocess`, `os.system`, `os.popen`, `exec`, `spawn` with `shell: true`, backticks, and their equivalents.
2. Search build scripts, cron jobs and CI steps that paste names, branches or titles into shell lines.
3. For each call, ask: can a library do this without starting a program at all?
4. If not, is it an argument list with no shell, and is each value checked for what the program does with it?
5. Search for templates built from strings and for `eval`.

Questions to bring to the team: Which jobs run shell commands with data from users or other systems? What could that account reach? Who reviews scripts that live outside the application?

## 5 · Check yourself

1. What makes command injection possible? **A shell reads a line built from user text and treats special characters in it as grammar.**
2. What does an argument list change? **The program receives each value as one argument and no shell interprets it.**
3. Why validate the label if there is no shell? **The program still gives it meaning: a path with `/`, a remote host with `:`, or an option.**
4. What is wrong with `render_template_string(user_text)`? **The user's text becomes the template, so the template engine runs it.**
5. Why test with `$(echo ...)` rather than something destructive? **It proves a command ran while changing nothing that matters.**

## 6 · Record note

In section 7 of your [Security record](../../kit/security-record.md), write one row per place your service or its scripts start a program or evaluate text, with its fix: "library instead", "argument list and checked value" or "constant". Mark each row decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- MITRE CWE-78, OS command injection: https://cwe.mitre.org/data/definitions/78.html
- OWASP Top 10:2025, A05 Injection: https://owasp.org/Top10/2025/ (checked 2026-12-22).
- Python documentation, `subprocess`, security considerations: https://docs.python.org/3/library/subprocess.html
- OWASP Cheat Sheet Series, OS Command Injection Defense: https://cheatsheetseries.owasp.org/

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

Ask an assistant to file a paper under the name on a sticky note. If the note says, invoices, and then shred the cabinet, an assistant who reads it all as orders does both.

A shell is that assistant. It reads a line of text and decides which programs to run, and characters like the semicolon and the dollar sign with brackets are its grammar. Command injection is what happens when code builds that line from a user's text.

Our lab has a tool that packs attachments, and the label is a ticket title. The code pastes it into a tar command and hands the line to a shell. Give it a label that contains a command to print the word injected, and the archive comes out named with that word. The command ran. Ours was harmless. Another one would run the same way.

It runs with the permissions of whoever runs the tool. That means its files, its secrets and its network access. And the source can be far away: a title saved through the web may reach a shell weeks later in a nightly job.

The fix is to use no shell. Pass the program and its arguments as a list. Now tar receives one file name, whatever is in it.

But the program still reads its arguments. A slash points into another folder, a colon can mean another machine, a leading dash can look like an option. So check the value too, and accept only what a label needs: letters, digits, spaces, dash and underscore. Some honest titles get refused, which is the trade-off.

In the lab you prove it both ways. Before the fix, your probe shows up as a command that ran. After the fix, the same text is only part of a name, and with the check in place it is refused. A normal label still makes its archive, and the course's checker confirms all of it in a scratch folder.

The same mistake appears elsewhere. A template built from user text gets run by the template engine. Eval runs a string as code. Directory queries and mail headers have their own special characters. A language model can be steered by what it reads.

Then look at your own service: every place that starts a program, including the scripts nobody reviews. Look at build scripts, scheduled jobs and pipeline steps too. Ask whether a library could do the job without starting a program. If not, ask whether the call uses a list with no shell, and whether each value is checked for what the program does with it.

</details>
