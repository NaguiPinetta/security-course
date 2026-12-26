# Lesson 7.2 · SQL injection

**Covers:** what SQL injection is and why it happens; how one quote changes a query; the kinds (results shown, error-based, blind, second-order) and what an attacker gets from each; the fix, parameterised queries, including `LIKE` patterns; the parts of SQL that can't be parameters (table and column names, sort order) and the allow-list that replaces them; the raw-SQL escape hatches in ORMs; NoSQL operator injection in one paragraph; finding it with a Semgrep rule and proving the fix with a regression probe on your own lab. **Does not cover:** the database side of the defence, which is parameters, roles, `GRANT`/`REVOKE` and row-level security in Postgres (the Working with data course, [Lesson 5.5](https://naguipinetta.github.io/data-course/learn/modules/m05-changing-data/5-5-safe-habits-parameters-and-least-privilege) and [Module 11](https://naguipinetta.github.io/data-course/learn/modules/m11-postgres-security/README)); command injection and other interpreters ([Lesson 7.3](7-3-command-injection-and-other-interpreters.md)); keeping database errors out of responses ([Lesson 8.5](../m08-secure-coding-the-server-side/8-5-errors-logs-and-information-leaks.md)).

## 1 · The idea

Picture a bank's paper form: "Pay ______ the sum of ______." The clerk reads the whole sheet as one instruction. If a customer writes "Bob, and also pay Mallory 500" in the first blank, a careless clerk pays both. The form had blanks for **data**, but the clerk treated what was written in them as part of the **instruction**.

**SQL injection** is the same mistake made by code. A program builds an SQL statement by pasting text from a request into the statement, then sends the whole string to the database. The database cannot tell which characters the programmer wrote and which ones the user typed. If the user's text contains a quote, it can end the value early and add SQL of its own.

Here is the search in `helpdesk-lab` (the course's practice service, from [Lesson 0.4](../m00-orientation-and-the-lab/0-4-setting-up-the-lab-and-the-scanners.md)):

```python
sql = f"SELECT id, title, status FROM tickets WHERE owner = '{user}' AND title LIKE '%{q}%' ORDER BY id"
rows = db().execute(sql).fetchall()
```

For a search for `printer`, the database receives what the programmer meant:

```sql
SELECT id, title, status FROM tickets WHERE owner = 'alice' AND title LIKE '%printer%' ORDER BY id
```

Now search for `%' OR owner='bob' --` instead:

```sql
SELECT id, title, status FROM tickets WHERE owner = 'alice' AND title LIKE '%%' OR owner='bob' --%' ORDER BY id
```

The quote closes the `LIKE` value, `OR owner='bob'` becomes a new condition, and `--` turns the rest of the line into a comment. `AND` binds tighter than `OR`, so the query now returns all of alice's tickets *or* any of bob's. No password was guessed and no server was broken into: the application asked the database for bob's tickets on the attacker's behalf.

**The kinds.** Testers name them by how the result comes back:

- **Results shown (in-band).** The rows come straight back in the response, as above. With `UNION SELECT` an attacker can add rows from other tables, such as the users table.
- **Error-based.** The page shows database error messages, and the attacker shapes input so that the error text contains data.
- **Blind.** Nothing is shown, but the response changes: a different page when a condition is true (boolean-based), or a slower answer when the query sleeps (time-based). It's slow, and it still works.
- **Second-order.** The text is stored safely, but later a different piece of code reads it back and pastes it into a query. The injection fires far from where the text came in.

What an attacker can do next depends on the database and the account the application uses: read other rows and tables, change or delete data, sign in as someone else when a login check is built this way, and on some systems reach files or commands through database features. Python's `sqlite3` refuses to run two statements in one `execute()` call, so the classic `'; DROP TABLE` does not work in the lab. Other drivers allow it.

**The fix: parameters.** Write the SQL with placeholders and pass the values separately:

```python
sql = "SELECT id, title, status FROM tickets WHERE owner = ? AND title LIKE ? ORDER BY id"
rows = db().execute(sql, (user, f"%{q}%")).fetchall()
```

The driver keeps the statement and the values apart (or quotes the values correctly for you), so a quote in `q` is just a character in the search text. The `%` signs for `LIKE` are part of the value, not of the SQL. The placeholder looks different in each driver: `?` in `sqlite3`, `%s` in psycopg, `$1` in node-postgres. In psycopg, `execute("... %s", (q,))` is safe, and `execute("... %s" % q)` is exactly the bug. The only difference is a comma.

**What can't be a parameter.** Placeholders hold values. They can't hold table or column names, `ASC` or `DESC`, and in some drivers `LIMIT`. When a request picks one of those, map it through an **allow-list**: `{"newest": "id DESC", "title": "title ASC"}[sort]`. Unknown keys fail, and the SQL text only ever contains strings you wrote.

**ORMs help until you reach the escape hatch.** An ORM builds parameterised SQL for normal queries. Every ORM also has a way to write raw SQL, or to drop a text fragment into a query, and those parts are only as safe as the string you hand them. Search your code for the raw-SQL calls of your ORM, and treat every f-string or `+` near them as a finding.

**NoSQL is not immune.** In document databases the injected thing is an operator rather than a quote. If code passes a parsed JSON body straight into a query, a login that expects `{"password": "..."}` can receive `{"password": {"$ne": null}}`, which matches any password. The fix has the same shape: check that each value has the type you expect before it reaches the query.

**Layers around the fix.** Parameters are the fix. Around them sit a database account that can only do what the service needs, errors that don't leak SQL to the client, and a test that keeps the bug from coming back. A web application firewall may block common probes, but it does not repair the query.

**Spot it in another language.** Here is a handler from a Node service, using node-postgres:

```js
app.get('/orders', async (req, res) => {
  const status = req.query.status || 'open';
  const userId = req.session.userId;
  const sql = `SELECT id, total FROM orders WHERE user_id = $1 AND status = '${status}'`;
  const { rows } = await pool.query(sql, [userId]);
  res.json(rows);
});
```

## 2 · Why it matters

- **It's still common.** Injection is A05 in the OWASP Top 10:2025, and SQL injection is the best-known kind (CWE-89).
- **One query is enough.** A single string-built query on a public endpoint can expose every table the application's account can read.
- **It hides in the boring code.** Search boxes, sort options, report filters and admin tools are where the f-strings live.
- **The fix is cheap and testable.** Parameters cost nothing at run time, and a regression probe in your tests keeps them in place.

## 3 · Try it

Twenty minutes, against your own lab on `127.0.0.1`. Use two terminals: one runs the lab, the other sends requests.

1. If you don't have the lab yet, make it (this needs network once, for Flask), then start it in the first terminal:

```bash
node ~/security-course/practice/setup.mjs helpdesk-lab
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py
```

2. In the second terminal, sign in as alice. curl keeps the session cookie in `jar.txt`:

```bash
cd ~/security-practice/helpdesk-lab
curl -s -c jar.txt -d name=alice -d password=alice-practice-pw http://127.0.0.1:5050/login
```

3. Search the normal way:

```bash
curl -s -b jar.txt "http://127.0.0.1:5050/tickets/search?q=printer"
```

4. Send the probe. `--data-urlencode` encodes the quote, the spaces and the `%` for the URL:

```bash
curl -s -b jar.txt --get --data-urlencode "q=%' OR owner='bob' --" http://127.0.0.1:5050/tickets/search
```

5. Find the bug with the course's Semgrep rules (offline, from the tools you installed in Lesson 0.4):

```bash
node ~/security-course/practice/scan.mjs semgrep --only sql
```

6. Fix it. Open `app.py`, find the `search` function, and replace the two lines that build and run `sql` with:

```python
        sql = "SELECT id, title, status FROM tickets WHERE owner = ? AND title LIKE ? ORDER BY id"
        rows = db().execute(sql, (user, f"%{q}%")).fetchall()
```

7. Stop the lab in the first terminal (Ctrl+C) and start it again with `.venv/bin/python app.py`. Then sign in again and repeat steps 3 and 4.

8. Check your work:

```bash
node ~/security-course/practice/check.mjs 7.2
```

9. Commit the fix in the lab's repository:

```bash
git commit -am "Use parameters in ticket search"
```

**What you should see:** (2) `{"ok":true,"user":"alice"}`. (3) One ticket: `{"tickets":[{"id":1,"status":"open","title":"Printer on floor 2 jams"}]}`. (4) Four tickets, including bob's "Payroll export access" and "Laptop replacement". The probe read another user's data. (5) One finding: `app.py:183  course.python.sql-built-from-strings`. Your line number may differ if you have edited the file. Without `--only sql` you also see the findings of other lessons, which you leave for now. (7) The probe now returns `{"tickets":[]}`, because no ticket title contains that text, and step 3 still returns the printer ticket. If the probe still returns four tickets, the old lab is still running: stop it and start it again. (8) Three ✓ lines and `3 of 3 checks pass.` The checker started its own copy of your lab on a free loopback port, sent the same probe, and ran Semgrep. (9) One file changed.

## 4 · On your service

Read-only first, on the code of the service you chose in [Lesson 0.3](../m00-orientation-and-the-lab/0-3-your-service-and-the-security-record.md).

1. List every place that sends SQL: search the code for your driver's `execute`/`query` calls and your ORM's raw-SQL calls. For each one, note whether any part of the statement text is built with `+`, an f-string, template literals, `%` or `.format`.
2. If your service is in Python, run the course's rules on it: `node ~/security-course/practice/scan.mjs semgrep <path to your code>`. For other languages, the same three questions as in step 1 find most cases by eye. Lesson 11.3 adds Semgrep to CI with rules for your languages.
3. For each sort, column or table that comes from a request, check that it passes through an allow-list.
4. Ask which database account the service uses and what it may do. The Working with data course's [Lesson 11.1](https://naguipinetta.github.io/data-course/learn/modules/m11-postgres-security/11-1-roles-and-privileges) shows how to read and narrow its privileges.

Questions to bring to the team: Do we have a test that sends a quote to every search and filter? Who would notice a slow, blind probe in our logs? Is any raw SQL in our code built from request data?

## 5 · Check yourself

1. Why can't the database tell injected SQL from the programmer's SQL? **Both arrive as one string, so the database parses whatever characters it receives as SQL.**
2. In psycopg, what is the difference between `execute("... %s", (q,))` and `execute("... %s" % q)`? **The first passes `q` as a parameter; the second pastes it into the SQL text, which is injectable.**
3. How do you safely let a user choose the sort column? **Map their choice through an allow-list of column names you wrote; never place their text in the SQL.**
4. What makes an injection second-order? **The text is stored first and pasted into a query later, by different code.**
5. Does a web application firewall fix SQL injection? **No. It may block some probes, but the query is still built from strings. Only parameters fix it.**

## 6 · Record note

In section 7 of your [Security record](../../kit/security-record.md), write one line per place your service builds SQL from request data, with its fix: "parameters", "allow-list" or "not needed (constant)". Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- OWASP Top 10:2025, A05 Injection: https://owasp.org/Top10/2025/ (checked 2026-12-17).
- MITRE CWE-89, Improper Neutralization of Special Elements used in an SQL Command: https://cwe.mitre.org/data/definitions/89.html
- OWASP Cheat Sheet Series, SQL Injection Prevention and Query Parameterization: https://cheatsheetseries.owasp.org/
- Python documentation, `sqlite3`, placeholders: https://docs.python.org/3/library/sqlite3.html

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A bank form says: pay blank the sum of blank. The clerk reads the whole sheet as one instruction. Write "Bob, and also pay Mallory" in the first blank, and a careless clerk pays both. That is SQL injection.

When code builds a query by pasting a user's text into it, the database gets one long string. It can't tell which characters the programmer wrote and which ones the user typed. A quote in the user's text ends the value early, and whatever follows becomes SQL.

Here's the ticket search in our lab. Alice searches for "printer" and gets her printer ticket. Now she searches for a quote, then "OR owner equals bob", then two dashes. The quote closes the value, the OR adds a condition, and the dashes comment out the rest. The database returns bob's tickets too. Nothing was hacked open. The application asked for them.

Sometimes the rows come back on the page. Sometimes only an error message changes, or the response gets slower. Sometimes the text is stored first and pasted into a query much later. All of these have the same cause.

The fix is parameters. Write the query with placeholders, and pass the values separately. The driver keeps statement and values apart, so a quote is just a character. In our lab that's a two-line change: question marks in the SQL, and a tuple with the owner and the search pattern.

Why not just strip the quotes, or ban certain words? Because you would be guessing. Names like O'Brien have quotes, attackers have other tricks, and every new query needs the same guess again. Parameters remove the question: the database never reads the user's text as SQL in the first place.

Two traps remain. Placeholders hold values, not column names or sort order, so map those through a list of names you wrote. And every ORM has a raw-SQL escape hatch, which is exactly as dangerous as an f-string.

Then prove it. The course's Semgrep rule finds string-built SQL. The checker starts your lab on localhost, sends the same probe, and confirms that none of bob's tickets come back. Put that probe in your own tests, and the bug can't quietly return.

</details>
