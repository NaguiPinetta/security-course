# Lesson 4.4 · Mapping the attack surface

**Covers:** what attack surface means; listing a web service's routes from the code itself; marking which need sign-in; the surface that has no URL; finding state-changing routes open to anyone; shrinking the surface. **Does not cover:** scanning ports from outside ([Lesson 14.3](../m14-testing-your-own-systems/14-3-scanning-your-lab-with-nmap.md)), which ports and names are exposed ([Lesson 2.1](../m02-networks-and-protocols-for-builders/2-1-ports-protocols-and-the-layers-that-matter.md)), or the full API checklist ([Lesson 6.1](../m06-api-security/6-1-the-api-security-checklist.md)).

## 1 · The idea

Walk round a house at night and count the doors, windows, the cat flap and the letterbox. You aren't yet judging the locks. You are making sure none is missing from the list.

The **attack surface** of a system is every place where someone outside can send it data or make it act. Each route, port, upload, imported file, scheduled job and admin script is part of it. A smaller surface means fewer things to get right.

Lists written from memory miss things. Ask the code instead. Flask keeps a table of every route it will answer, called `url_map`. This short script prints it, and notes what each handler asks for:

```python
"""List every route of the lab and whether its function asks for a signed-in user."""
import inspect
import sys

sys.path.insert(0, ".")
from app import create_app

app = create_app(".check/surface.db")
SKIP = {"HEAD", "OPTIONS"}
for rule in sorted(app.url_map.iter_rules(), key=lambda r: r.rule):
    source = inspect.getsource(app.view_functions[rule.endpoint])
    signin = "session" if "current_user()" in source else "token" if "tokens.verify" in source else "NONE"
    for method in sorted(rule.methods - SKIP):
        print(f"{method:<6} {rule.rule:<36} {signin}")
```

It builds the app with a throwaway database and sends no request. It reads each handler's source and looks for two names. Be clear about what that shows: `session` means the function **calls** the sign-in helper. It does not mean the check is enough. `/api/tickets/<id>` says `session` and still lets any signed-in user read any ticket. `NONE` means the script saw neither name, so you read that handler yourself. `GET /` is one: it looks at the session in its own way. In another framework, use its route listing command and apply the same three marks.

**The surface with no URL.** The script can't see these, so add them by hand:

- the internal service on its own loopback port, which the lab prints when it starts;
- `import_tickets.py`, which reads a file from elsewhere;
- `archive.py`, which takes a title as a label;
- the database, log and attachment files, open to whoever can read the folder.

**Open writes come first.** A route that changes something without sign-in deserves the closest look, because anyone who can reach the server can call it. Some are meant to be open: nobody can be signed in before signing in. Each row on that short list needs a reason in writing.

**Shrink it.** Remove routes nobody uses. Put admin functions where only admins can reach them. Turn off what a framework adds by default if you don't need it. Deleting an endpoint is often the cheapest control you have, and it can't regress.

## 2 · Why it matters

- **Unlisted means untested.** Reviews and tests follow the list. A forgotten debug route gets neither.
- **The list shows the odd one out.** Twenty routes with sign-in make the one without it easy to spot.
- **Broken access control is common.** It is A01 in the OWASP Top 10:2025.
- **Changes become visible.** Save the output; a diff shows every route a pull request adds.

## 3 · Try it

Twenty minutes with your lab copy.

1. Create `docs/security/surface.py` with the script above, then run it:

```bash
cd ~/security-practice/helpdesk-lab
mkdir -p docs/security .check
.venv/bin/python docs/security/surface.py
```

2. Start the lab in the first terminal:

```bash
.venv/bin/python app.py
```

3. In the second terminal, ask for two routes without signing in:

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:5050/api/me
curl -s -o /dev/null -w "%{http_code} %{redirect_url}\n" "http://127.0.0.1:5050/go?url=https://example.com/"
```

4. Stop the lab (Ctrl+C). Read the handlers for `/attachments` and `/go` in `app.py`, then add three rows to `docs/security/threat-model.yaml`, all on flow f2: one for a file name that reaches outside the attachments folder, one for an upload that overwrites a file, and one for `/go`.
5. Do the coding exercise of this lesson: a function that picks out the unexplained open writes.
6. Commit:

```bash
git add docs/security
git commit -m "Threat model: attack surface"
```

**What you should see:** (1) 25 lines. The 24 routes in `app.py`, plus `/static`, which Flask adds by itself. Five write routes are marked `NONE`:

```text
POST   /api/token                           NONE
POST   /login                               NONE
POST   /logout                              NONE
POST   /reset/confirm                       NONE
POST   /reset/request                       NONE
```

The first two and the reset pair exist so that someone who isn't signed in can get in; that is their reason, and it is also why they need limits. `/logout` only clears the caller's cookie, though another site could use it to sign you out. (3) `401`, then `302 https://example.com/`. The second is an open redirect: your address sends a visitor anywhere, which helps a fake sign-in page look real. curl did not follow it. (5) All tests pass. (6) Git lists the script and the model. The throwaway database is in `.check/`, which the lab's `.gitignore` leaves out.

## 4 · On your service

Read-only. Printing routes from a local copy changes nothing; don't point scripts at production.

1. Get the route list from your framework on your own machine, with a test configuration.
2. Mark each as signed in, token, or open. For open writes, write the reason.
3. Add the surface with no URL: queues, scheduled jobs, webhooks, admin scripts, storage buckets, management ports.
4. Ask the team which of these nobody uses any more. Agree with your team before removing anything.

Questions to bring to the team: Which open routes surprised us? Who can reach the admin functions from the internet? Do we notice when a new route appears?

## 5 · Check yourself

1. What is the attack surface? **Every place where someone outside can send data to the system or make it act.**
2. Why print routes from the code instead of listing them from memory? **The framework knows every route it answers, including forgotten and default ones.**
3. What does a `session` mark fail to tell you? **Whether the check is enough, for example whether this user may see this ticket.**
4. Which routes should you look at first? **Those that change state without sign-in.**
5. What is the cheapest way to reduce risk on an unused endpoint? **Remove it.**

## 6 · Record note

In section 4 of your [Security record](../../kit/security-record.md), write how to print your service's route list, and each open write with its reason, marked decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- Flask documentation, `url_map` and `view_functions`: https://flask.palletsprojects.com/en/stable/api/
- OWASP Top 10:2025, A01 Broken Access Control: https://owasp.org/Top10/2025/

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

Walk round a house at night and count the doors and windows. You aren't judging the locks yet. You are making sure none is missing from the list.

The attack surface is every place where someone outside can send your system data or make it act: routes, ports, uploads, imported files, scheduled jobs and admin scripts.

Each of them is something you have to get right. Memory misses things, so ask the code. Flask keeps a table of every route it answers, called the URL map. A short script prints it, and reads each handler to see whether it calls the sign-in check or verifies a token. It sends no request.

Be careful with what that shows. A session mark means the function calls the check. It doesn't mean the check is enough. The ticket route in our API has it and still lets any signed-in user read any ticket. A mark of none means you read that handler yourself.

Then add what has no URL: the internal service, the import script, the archive script, and the files on disk.

So the script answers a narrow question. It is a way to find what to read, and it doesn't replace reading. In another framework, use its route listing command and apply the same three marks: signed in, token, or nothing seen.

Look first at routes that change something without sign-in. Some must be open, because nobody is signed in before signing in. Each one needs a written reason.

And shrink the list. Removing an endpoint nobody uses is often the cheapest control you have.

Why does the list matter? Reviews and tests follow it, so a forgotten route gets neither. And if you save the output, a comparison shows every route a pull request adds. Broken access control is the first category in the OWASP top ten of twenty twenty five.

Now you try. Run the script on the lab and you should get twenty five lines, with five write routes open: the token, login, logout and two reset routes. Then ask for your own details without signing in, and see the refusal. Try the redirect route and see it send you wherever you asked. Add rows for that and for attachments to your threat model, then finish the small coding exercise.

</details>
