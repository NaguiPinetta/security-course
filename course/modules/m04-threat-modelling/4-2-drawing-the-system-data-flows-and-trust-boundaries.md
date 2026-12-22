# Lesson 4.2 · Drawing the system: data flows and trust boundaries

**Covers:** the parts of a data flow diagram; writing it as a text table that lives in the repository; trust boundaries and why threats gather there; the four boundaries of helpdesk-lab; finding flows in code. **Does not cover:** reading architecture diagrams in general (the System Design course, [Lesson 0.3](https://naguipinetta.github.io/system-design-course/learn/modules/m00-orientation/0-3-reading-architecture-diagrams)), the threats themselves ([Lesson 4.3](4-3-stride-one-boundary-at-a-time.md)), or network segmentation ([Lesson 2.5](../m02-networks-and-protocols-for-builders/2-5-segmentation-firewalls-and-the-dmz.md)).

## 1 · The idea

Think of a building with a lobby, an office floor and a vault. You don't worry much about two colleagues talking at their desks. You worry at the doors, where someone or something passes from a place you control less into a place you control more.

A **data flow diagram** shows a system as data moving around. It has four kinds of part:

- an **actor**: a person or outside system, such as a user's browser or an operator;
- a **process**: your code that does something with data, such as the web app;
- a **data store**: where data rests, such as a database file, a log or a folder;
- a **data flow**: data moving from one to another, with a label saying what moves.

A **trust boundary** is a line where the level of trust changes: who can write, who can read, or which program's word you accept. A flow that crosses one is where you must check things, because the sender can't be assumed to be honest or even to be who they claim.

You don't need drawing software. A table is enough, and it diffs cleanly in a pull request. Here are the elements of `helpdesk-lab`:

| Element | Kind | Holds or does |
|---|---|---|
| Browser | actor | Anything that sends HTTP, including scripts |
| Operator | actor | Runs `archive.py` and `import_tickets.py` |
| App | process | The Flask service in `app.py` |
| Database file | data store | `helpdesk.db`: users, password hashes, tickets |
| App folder | data store | Log file, attachments, archives |
| Internal service | process | Stands in for a service only servers should reach |

And the flows that cross a boundary:

| Flow | From to | What moves | Boundary |
|---|---|---|---|
| f1 | browser to app | name, password, reset code | b1 browser to app |
| f2 | browser to app | cookie or token, ticket numbers, text, files | b1 browser to app |
| f3 | app to database file | SQL containing user text, rows back | b2 app to database file |
| f4 | app to internal service | a request to a URL the user typed | b3 app to internal service |
| f5 | operator to app folder | an export file, a ticket title used as a label | b4 operator to files |

Each row covers the request and its reply. Sign-in (f1) has its own row because its data and its risks differ from those of an ordinary request (f2).

**The boundaries are not all networks.** b1 is the obvious one. b2 is between your program and a file: SQL text carries the user's characters into a language with its own rules, and anyone who can open the file skips your code entirely. b3 is your server making a call on a user's behalf, with the server's reach. b4 has no network at all. The operator is trusted, but the export file came from another system, and the label is a title a user typed. **Data keeps the trust level of whoever made it**, however many friendly hands pass it on.

**Finding flows in code.** Look for the places where data enters or leaves: routes, database connections, outbound requests, file reads, subprocess calls, message queues, log writes. Then ask what you pay someone else to do, such as sending email, and add that flow too.

**Keep it at one level.** Draw processes, not functions. If the table needs more than about ten flows, split it by feature. A diagram goes stale the day a feature adds a flow. Treat a new route, a new outbound call or a new store as a change to the diagram, and review them together.

## 2 · Why it matters

- **You can't protect a path you forgot.** Forgotten jobs, import scripts and debug endpoints are common ways in.
- **Boundaries focus the effort.** You ask the hard questions at five flows, not at every line of code.
- **It settles arguments early.** Teams often discover they disagree about who can reach the database. The table makes that visible.
- **It gives the model its skeleton.** Every threat in the next lessons points at one flow.

## 3 · Try it

Twenty minutes with your lab copy. You start the file that the rest of the module fills in.

1. Go to the lab:

```bash
cd ~/security-practice/helpdesk-lab
mkdir -p docs/security
```

2. Find where data crosses into something else:

```bash
grep -nE "sqlite3.connect|log.info|lab_guard.fetch|start_internal_service\(|pickle.load|shell=True" app.py archive.py import_tickets.py
```

3. In your editor, create `docs/security/threat-model.yaml`. YAML is a plain text format for lists and named values; indent with spaces. Type the four boundaries and five flows:

```yaml
boundaries:
  - { id: b1, name: Browser to app }
  - { id: b2, name: App to database file }
  - { id: b3, name: App to internal service }
  - { id: b4, name: Operator to files }
flows:
  - { id: f1, from: browser, to: app, data: "name, password, reset code", crosses: [b1] }
  - { id: f2, from: browser, to: app, data: "cookie or token, ticket numbers, text, files", crosses: [b1] }
  - { id: f3, from: app, to: database file, data: "SQL with user text, rows", crosses: [b2] }
  - { id: f4, from: app, to: internal service, data: "request to a URL the user typed", crosses: [b3] }
  - { id: f5, from: operator, to: app folder, data: "export file, ticket title as label", crosses: [b4] }
threats: []
```

4. Spot the missing flow in the check card of this lesson. It shows a handler someone might add:

```python
@app.post("/tickets/<int:ticket_id>/notify")
def notify(ticket_id):
    ticket = own_ticket(ticket_id, current_user())
    hook = request.form.get("webhook", "")
    requests.post(hook, json={"title": ticket["title"]}, timeout=5)
    return jsonify(ok=True)
```

5. Commit the file:

```bash
git add docs/security/threat-model.yaml
git commit -m "Threat model: boundaries and flows"
```

**What you should see:** (2) Seven lines: two `sqlite3.connect` lines and the `log.info` line in `app.py`, the `lab_guard.fetch` and `start_internal_service` lines, the `shell=True` line in `archive.py` and the `pickle.load` line in `import_tickets.py`. Your line numbers may differ. (4) The card accepts the line that sends the request and tells you why. Your diagram now has a flow it did not show. (5) Git reports one new file. The model has no threats yet, so a checker would rightly call it incomplete.

## 4 · On your service

Read-only. Use the code, the deployment configuration and the people who run it.

1. List actors, processes and stores in a table like the one above.
2. List the flows between them, with what moves. Include email, payment, analytics and backup if you have them.
3. Mark where trust changes. A good prompt: "If this side were hostile or broken, what would the other side accept?"
4. Show it to whoever operates the service and ask what is missing.

Questions to bring to the team: Which flows carry personal data? Which outside systems do we believe without checking? Which scripts run by hand with production access?

## 5 · Check yourself

1. What are the four parts of a data flow diagram? **Actors, processes, data stores and data flows.**
2. What is a trust boundary? **A line where the level of trust changes, so the receiving side must check what it gets.**
3. Why is the operator's import a boundary when the operator is trusted? **The file comes from another system, and data keeps the trust level of whoever made it.**
4. Why write the diagram as a table in the repository? **It changes and is reviewed with the code, and needs no drawing tool.**
5. What kind of code change should update the diagram? **A new route, outbound call, store or script that moves data.**

## 6 · Record note

In section 4 of your [Security record](../../kit/security-record.md), list your service's trust boundaries, one line each, and mark each decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- OWASP, Threat Modeling Process (data flow diagram symbols and trust boundaries): https://community.owasp.org/Threat_Modeling_Process (checked 2026-12-22).
- OWASP Cheat Sheet Series, Threat Modeling: https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

Picture a building with a lobby, an office floor and a vault. You don't worry much about two colleagues at their desks. You worry at the doors.

A data flow diagram shows a system as data moving around. It has four kinds of part. Actors are people or outside systems, such as a browser or an operator. Processes are your code. Data stores are where data rests. Data flows move between them.

A trust boundary is a line where the level of trust changes. When a flow crosses one, the receiving side can't assume the sender is honest.

You don't need drawing software. A table is enough, and it is easy to review in a pull request. Our practice service has four boundaries. Browser to app is the obvious one. App to database file matters because user text travels inside SQL. App to internal service matters because the server makes a call for a user, with the server's reach. And operator to files has no network at all. The operator is trusted, but the export file came from another system, and the label is a title a user typed. Data keeps the trust level of whoever made it.

Each row in the table covers a request and its reply. Sign-in has its own row, because its data and its risks differ from those of an ordinary request.

To find flows, look where data enters or leaves: routes, database connections, outbound requests, file reads, commands and logs. Keep it at one level. Draw processes, not functions.

And keep it current. A new route, a new outbound call or a new store changes the diagram. In the lesson you'll spot one such handler, which sends a request to an address the user chose.

Why go to this trouble? You can't protect a path you forgot, and forgotten import scripts and debug endpoints are common ways in. The boundaries focus your hard questions on five flows instead of every line. And every threat in the next lessons will point at one of them.

Now you try. Search the lab for the places where data crosses into something else, then type the boundaries and five flows into the threat model file. Then spot the missing flow in the card. It has no threats yet. That is the next lesson.

</details>
