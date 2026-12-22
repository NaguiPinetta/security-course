# Lesson 8.7 · Reviewing code for security

**Covers:** a routine for reviewing a pull request for security: what to read first, following input to where it is used, the questions to ask, how to write a finding; practice on two short handlers and on your lab; the checklist for your pull request template. **Does not cover:** how code review works as a team habit (the Git and GitHub course, [Lesson 7.4](https://naguipinetta.github.io/git-github-course/learn/modules/m07-team-practices/7-4-code-reviews)); reviewing code written by coding agents (the AI Engineering course, [Lesson 10.4](https://naguipinetta.github.io/ai-engineering-course/learn/modules/m10-building-with-coding-agents/10-4-reviewing-and-securing-generated-code)); automated scanning in CI ([Lesson 11.3](../m11-ci-security-gates/11-3-static-analysis-sast-in-ci.md)).

## 1 · The idea

A building inspector does not read every brick. They go to the places where buildings fail: doors, wiring, the roof joint. A security review is the same. You will not spot everything by reading a diff from top to bottom. You read the risky places first, with a few fixed questions.

**What to read first.** In this order:

1. **New ways in.** Routes, message handlers, command-line arguments, file imports, webhooks.
2. **Changes to who may do what.** Sign-in, sessions, roles, owner checks, anything that removes a check.
3. **Where data is used as something else.** A query, a command, a path, a URL, HTML, an object loader.
4. **Secrets, configuration and dependencies.** New keys, new packages, changed build and deploy files, debug flags, CORS and header settings.
5. **Errors and logs.** What goes to the client and what gets written down.

Then the rest. A change to a deploy file or a lockfile may matter more than a hundred lines of screen layout.

**Follow the input.** For each new way in, find the **source** (where outside data enters), then walk it to each **sink** (the line where it does something powerful). Between them, look for the control: parameters, an allow list, a resolved path, an owner check, encoding. If you cannot point to the control, that is your comment.

**Ask about what is missing.** A diff shows what was added. The bugs of this module are often something absent: the print view with no owner check looked like normal code. Compare a new route with its closest neighbour and ask what the neighbour does that this one does not.

**Write findings someone can act on.** Say where, what can happen, and what to do: "`download` joins `name` onto the folder; `../` reaches other files. Resolve and require containment; add a test." Mark it **blocking** or not. Describe the effect and the fix, and do not paste attack strings or real secrets into a shared pull request.

**Know the limits.** A review is one layer. Large diffs get skimmed, so ask for small ones. Scanners find patterns, people find wrong decisions, and tests keep fixed bugs fixed.

Practise on two handlers. First, a Node route that sends a report file:

```js
app.get('/reports/:id/file', requireLogin, async (req, res) => {
  const report = await db.getReport(req.params.id, req.user.id);
  if (!report) return res.sendStatus(404);
  const name = req.query.name || report.defaultFile;
  const filePath = path.join(REPORTS_DIR, report.folder, name);
  res.sendFile(filePath);
});
```

The owner check is there. Follow `name` anyway.

Second, a Go handler that deletes a note:

```go
func deleteNote(w http.ResponseWriter, r *http.Request) {
    user := currentUser(r)
    if user == nil {
        http.Error(w, "sign in first", http.StatusUnauthorized)
        return
    }
    id := r.PathValue("id")
    _, err := db.ExecContext(r.Context(), "DELETE FROM notes WHERE id = $1", id)
    if err != nil {
        http.Error(w, "delete failed", http.StatusInternalServerError)
        return
    }
    w.WriteHeader(http.StatusNoContent)
}
```

The query uses a parameter, so it is not injectable. Ask what else it should say. You answer both on the cards below.

## 2 · Why it matters

- **Review happens before the bug ships,** when fixing it is cheapest.
- **It catches what tools cannot know,** such as who should own a note.
- **A written routine works on a tired Friday.** Without one, review follows whatever caught the eye.
- **It spreads the skill.** Each finding teaches the author and the reviewer the next one.

## 3 · Try it

Twenty minutes. You review `helpdesk-lab` as if it were a pull request, on your own machine under your [rules of engagement](../m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md).

1. See what you changed during this module:

```bash
cd ~/security-practice/helpdesk-lab
git log --oneline
git diff $(git rev-list --max-parents=0 HEAD) --stat
```

2. List the ways in, then the places request data is read:

```bash
grep -n '@app\.\(get\|post\|patch\)' app.py
grep -n 'request\.' app.py
```

3. Pick the last route in the list, `/go`, and follow its input. Read the code, then confirm with one request. Start the lab in one terminal:

```bash
.venv/bin/python app.py
```

In a second terminal, send the request. `curl` shows the answer and does not follow it:

```bash
curl -s -i "http://127.0.0.1:5050/go?url=https://example.com/" | grep -E '^HTTP|^Location'
```

4. In your editor, write the finding in `review.md`: where, what can happen, the fix, blocking or not.

5. Run this module's checks as regression tests, in the second terminal:

```bash
node ~/security-course/practice/check.mjs 8.1
node ~/security-course/practice/check.mjs 8.2
node ~/security-course/practice/check.mjs 8.3
node ~/security-course/practice/check.mjs 8.4
node ~/security-course/practice/check.mjs 8.5
```

6. Answer the two cards on the handlers above.

**What you should see:** (1) Your commits on top of `Starting state: helpdesk-lab`, and a summary naming `app.py`, `import_tickets.py` and any other file you fixed; counts differ. (2) 24 route lines on a lab with no routes added, ending with `/go`, then each line that reads the request. (3) `HTTP/1.1 302 FOUND` and `Location: https://example.com/`. The service sends visitors wherever a link says. That is an **open redirect**: a link to your site can lead to someone else's page, which helps phishing. (4) A finding in your words, for example: "`/go` redirects to any `url`. Allow only paths on this site, or a fixed list of targets. Not blocking today, fix this sprint." (5) Each command ends with all its checks passing; a failure means a fix is missing or was undone.

## 4 · On your service

Start with the checklist from the kit, the [security review checklist for PRs](../../kit/pr-security-review.md).

1. Take one merged pull request from your service and run the routine on it, on your own. Time yourself.
2. Note which questions found something, and which did not apply.
3. Cut or reword until the list fits your stack. A short list that is used beats a long one that is ticked blindly.
4. Adding it to the repository's pull request template changes how everyone works. Agree with your team first.

Questions to bring to the team: Which changes need a second reviewer? Who reviews changes to workflows and deploy files? What do we do when a review finds a problem that is already in production?

## 5 · Check yourself

1. What do you read first in a pull request? **New ways in, then anything that changes who may do what.**
2. What are a source and a sink? **Where outside data enters, and where it is used in a powerful way.**
3. Why are missing checks hard to see in a diff? **A diff shows added lines, and the absent line is not among them; compare with a neighbouring route.**
4. What belongs in a finding? **Where, what can happen, the fix, and whether it blocks the merge.**

## 6 · Record note

In section 8 of your [Security record](../../kit/security-record.md), write which changes get a security review, who does it, where the checklist lives, and what the trial on one pull request found, marked decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- OWASP Code Review Guide project: https://owasp.org/www-project-code-review-guide/
- OWASP Cheat Sheet Series: https://cheatsheetseries.owasp.org/
- MITRE CWE-601, URL Redirection to Untrusted Site (Open Redirect): https://cwe.mitre.org/data/definitions/601.html
- GitHub documentation, pull request templates: https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A building inspector doesn't study every brick. They check where buildings fail: doors, wiring, the roof joint. A security review works the same way. Go to the risky places first, with a few fixed questions. You won't catch everything by reading a diff from top to bottom.

Read new ways in first: routes, message handlers, imports. Then anything that changes who may do what. Then places where data becomes something else: a query, a command, a path, a web address, a page. Then secrets, dependencies and deploy files. Then errors and logs. A small change to a deploy file or a lockfile can matter more than a hundred lines of layout.

For each way in, follow the input from the source, where it arrives, to the sink, where it does something powerful. Somewhere between them there should be a control you can point to. If you can't, write a comment. The control might be parameters, an allow list, a resolved path, an owner check or encoding.

Also ask what's missing. A diff shows added lines, and a forgotten owner check isn't one of them. Compare a new route with its neighbour. Ask what the neighbour does that this one doesn't.

A good finding says where, what can happen, what to do, and whether it blocks the merge. Describe the effect and the fix. No attack strings and no secrets in the thread.

Remember the limits. A review is one layer. Large changes get skimmed, so ask for small ones. Scanners find patterns, people find wrong decisions, and tests keep fixed bugs fixed.

You practise on two handlers. A Node route checks the owner of a report, so follow the file name anyway. A Go handler deletes a note with a safe parameter, so ask what else that query should say. You answer both on the cards in the lesson.

Then you review the lab itself. One route redirects visitors to any address in the link. That's an open redirect, useful to someone sending a phishing message. You write it up, and run the module's checks as regression tests.

At work, try the checklist on one merged pull request. Keep the questions that find things. A short list that gets used beats a long one that gets ticked blindly. Then agree with your team before adding it to the template.

</details>
