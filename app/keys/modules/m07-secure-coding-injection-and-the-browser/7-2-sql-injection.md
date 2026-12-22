# Key points · 7.2 SQL injection

## What this lesson covers
at: what SQL injection is and why it happens
What SQL injection is, its kinds, the fix (parameters), the parts SQL can't parameterise, ORM escape hatches, NoSQL operator injection, and proving a fix with Semgrep and a probe on your own lab.

## Data treated as instruction
at: Picture a bank's paper form
A clerk who reads a filled-in blank as part of the instruction pays whoever the customer names. **SQL injection** is code pasting request text into an SQL statement: the database can't tell the programmer's characters from the user's.

## One quote changes the query
at: Now search for `%' OR owner='bob' --` instead
The quote closes the value, `OR owner='bob'` adds a condition, `--` comments out the rest. Because `AND` binds tighter than `OR`, the lab returns bob's tickets to alice.

## The kinds
at: The rows come straight back in the response
**Results shown** (rows or `UNION SELECT` in the page), **error-based** (data leaks in error text), **blind** (a different page or a slower answer), and **second-order** (stored now, pasted into a query later by other code).

## The fix: parameters
at: What an attacker can do next depends on the database
Attackers can read, change or delete what the app's account can reach. The fix: placeholders in the SQL and values passed separately, for example `execute(sql, (user, f"%{q}%"))`.

## Placeholders and allow-lists
at: The driver keeps the statement and the values apart
A quote becomes just a character. Placeholders differ by driver (`?`, `%s`, `$1`). Names, sort order and sometimes `LIMIT` can't be parameters: map the request's choice through an **allow-list** you wrote.

## ORMs and NoSQL
at: An ORM builds parameterised SQL for normal queries.
ORMs are safe until their **raw-SQL escape hatch**, which is as risky as an f-string. NoSQL injection swaps quotes for operators like `{"$ne": null}`: check each value's type first.

## Layers and a quick test
at: Around them sit a database account that can only do what the service needs
Around parameters: a least-privilege database account, errors that don't show SQL, and a regression test. A WAF may block probes but doesn't fix the query. Then spot the bug in a Node handler.

## Why it matters
at: Injection is A05 in the OWASP Top 10:2025
Injection is **A05** in the OWASP Top 10:2025 (CWE-89 for SQL). One string-built query can expose every table the account reads, it hides in search and sort code, and the fix is cheap and testable.

## On your service
at: List every place that sends SQL
List every query your service sends and how its text is built. Run the course rules on Python code, check allow-lists for sorts and columns, and ask what the database account may do.

## Questions for the team
at: Questions to bring to the team: Do we have a test that sends a quote
Is there a test that sends a quote to every search and filter? Would anyone see a slow blind probe in the logs? Is any raw SQL built from request data?
