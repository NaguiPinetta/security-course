# Lesson 5.3 · Sessions and tokens: keeping someone signed in

**Covers:** what a session is; server-side sessions compared with signed cookies and tokens; why a sign-out that only clears the browser leaves a copied cookie working, and the fix; a new session at sign-in; idle and absolute lifetimes; cookie attributes. **Does not cover:** cookie sessions for APIs (the API Design course, [Lesson 6.1](https://naguipinetta.github.io/api-design-course/learn/modules/m06-authentication/6-1-basic-auth-and-sessions)) or tokens in general (its [Lesson 6.2](https://naguipinetta.github.io/api-design-course/learn/modules/m06-authentication/6-2-tokens-and-jwt)); validating JWTs in the lab ([Lesson 6.2](../m06-api-security/6-2-authentication-and-jwt-validation.md)); the `SameSite` attribute and cross-site requests ([Lesson 7.5](../m07-secure-coding-injection-and-the-browser/7-5-cross-site-request-forgery-csrf.md)); stealing cookies with injected scripts ([Lesson 7.4](../m07-secure-coding-injection-and-the-browser/7-4-cross-site-scripting-xss.md)).

## 1 · The idea

A cloakroom gives you a numbered ticket. Whoever holds the ticket gets the coat. The attendant doesn't check your face, so a copy of the ticket is as good as the original. If you want the old ticket to stop working, the cloakroom has to cross its number off. Tearing up your own copy does nothing about the other one.

After sign-in, a **session** is how the server recognises the next request as yours. The browser sends a **cookie** (a small value the server set) with every request. Whoever has the cookie is you, until the server says otherwise.

There are two designs. A **server-side session** puts a long random identifier in the cookie and keeps the facts in the server's database. Ending it means deleting a row. A **self-contained** session puts the facts in the cookie or token itself, signed so that nobody can change them. The server stores nothing, which is convenient, and it can't easily take one back.

`helpdesk-lab` uses Flask's default, the second kind. The cookie is **signed, not encrypted**: anyone holding it can read the facts inside, here `{"user":"alice"}`, but can't change them without the server's secret key. Now look at sign-out:

```python
@app.post("/logout")
def logout():
    # PLANTED (Lesson 5.3): only this browser's cookie is cleared; a copied cookie keeps working
    session.clear()
    return jsonify(ok=True)
```

`session.clear()` tells this browser to drop its cookie. The server remembers nothing, so a copy taken earlier still carries a valid signature and the same name. It works on a shared computer's backup, in a log that recorded headers, or in the hands of malware. The person pressed sign out and believed it was over. This is **insufficient session expiration** (CWE-613).

**The fix** keeps the signed cookie and adds one number on the server. The users table has a column, `session_version`. Sign-in copies the number into the session. Every request compares the two. Sign-out adds one, and every older cookie stops matching. The trade-off: it signs the person out on **all** devices. To end one device only, you need server-side sessions with one row each.

**A new session at sign-in.** When someone signs in, issue a fresh identifier and throw away what came before. Otherwise an attacker who managed to set a victim's identifier in advance would share the session after sign-in, a trick called **session fixation**. The lab calls `session.clear()` before storing the name. With server-side sessions, generate a new identifier at sign-in and at any rise in privilege.

**Lifetimes.** An **idle lifetime** ends a session after a quiet period, which covers the forgotten browser. An **absolute lifetime** ends it a fixed time after sign-in, however busy it is, which covers the stolen cookie that someone keeps using. NIST's guidance suggests at most 24 hours overall and 1 hour idle for sign-ins with two factors, and 12 hours and 15 minutes for its strongest level. For the weakest level it suggests at most 30 days overall. Pick both numbers from how much harm a stolen session could do. The server must enforce them: a cookie's expiry date is only a request to the browser.

**Cookie attributes** limit where the cookie travels and who can read it:

- `HttpOnly`: page scripts can't read it. The lab sets this.
- `Secure`: sent only over HTTPS. The lab runs on plain HTTP on your own machine, so it doesn't set it. Your service should.
- `SameSite`: limits when other sites' requests carry it. The lab leaves it out until Lesson 7.5.
- The `__Host-` name prefix, with `Path=/`: the browser accepts the cookie only from HTTPS, for this exact host.

**Tokens** used by APIs follow the same rule. A signed token stays valid until it expires, so keep it short-lived, and keep a way to revoke the longer-lived **refresh token** that gets new ones. Ending a browser session does nothing to the lab's `/api/token` tokens, which live for 15 minutes.

## 2 · Why it matters

- **A session is the password after sign-in.** Stealing the cookie skips both the password and MFA.
- **"Sign out" is a promise.** Users act on it, especially on shared machines.
- **Incident response needs it.** When an account is taken over, you must be able to end its sessions now.
- **Lifetimes cap the damage.** Without an absolute limit, one theft can last for months.

## 3 · Try it

Twenty minutes on your own lab, under the [rules of engagement](../m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md). The "stolen" cookie is your own, copied to a second file.

1. In the first terminal, start the lab:

```bash
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py
```

2. In the second terminal, sign in as alice and copy the cookie file:

```bash
cd ~/security-practice/helpdesk-lab
curl -s -c jar.txt -d name=alice -d password=alice-practice-pw http://127.0.0.1:5050/login
cp jar.txt copy.txt
```

3. Read what the cookie holds, without any key:

```bash
awk '/session/{print $7}' copy.txt | cut -d. -f1 | python3 -c 'import base64,sys; s=sys.stdin.read().strip(); print(base64.urlsafe_b64decode(s+"="*(-len(s)%4)).decode())'
```

4. Sign out with the original:

```bash
curl -s -b jar.txt -c jar.txt -X POST http://127.0.0.1:5050/logout
```

5. Ask for alice's tickets with the original, then with the copy:

```bash
curl -s -o /dev/null -w "%{http_code}\n" -b jar.txt http://127.0.0.1:5050/api/tickets
curl -s -b copy.txt http://127.0.0.1:5050/api/tickets
```

6. Fix it in `app.py`. First, in `login`, add this line directly under `session["user"] = name`:

```python
        session["version"] = row["session_version"]
```

Second, add this function directly above `def current_user():`. It runs before every request, so it also covers pages that read the session without `current_user`:

```python
    @app.before_request
    def end_old_sessions():
        user = session.get("user")
        if user:
            row = user_row(user)
            if row is None or session.get("version") != row["session_version"]:
                session.clear()
```

Third, in `logout`, replace the comment and `session.clear()` with:

```python
        user = session.get("user")
        if user:
            db().execute("UPDATE users SET session_version = session_version + 1 WHERE name = ?", (user,))
            db().commit()
        session.clear()
```

7. Restart the lab (Ctrl+C, then `.venv/bin/python app.py`). Repeat steps 2, 4 and 5 with new cookies. A restart also makes a new signing key, so your old files are useless either way.

8. Check your work and commit:

```bash
node ~/security-course/practice/check.mjs 5.3
git commit -am "End sessions on the server at sign-out"
```

**What you should see:** (2) `{"ok":true,"user":"alice"}`. (3) `{"user":"alice"}`. (4) `{"ok":true}`. (5) `401` for the original, then `{"limit":20,"tickets":[...]}` with alice's two tickets for the copy: the bug. (7) The same, except that the copy now gets an "Unauthorized" page. (8) Three ✓ lines and `3 of 3 checks pass.` The checker starts its own copy of your lab, keeps a cookie, signs out and tries it again. One file changes in the commit.

## 4 · On your service

Read-only first, using a test account.

1. Find which session design you use, and where sign-out, password change and account disable are handled.
2. In your own browser, note the session cookie's attributes in the developer tools. Don't paste its value anywhere.
3. Test sign-out: copy your own test session, sign out, and send it again. Do this on a test system, or agree it first.
4. Find the idle and absolute lifetimes, and where the server enforces them.
5. Check that a password reset ends existing sessions. The lab's reset route does not yet raise the version; that would be a one-line improvement.

Questions to bring to the team: Can we end all sessions of one user right now? How long does a stolen session last? Do any logs record cookie or `Authorization` headers?

## 5 · Check yourself

1. Why does a copied cookie survive a sign-out that only clears the browser? **The server stored nothing to say it ended, and the copy's signature is still valid.**
2. What does `session_version` let the server do? **Refuse every cookie issued before the last sign-out, by comparing the number on each request.**
3. What is the difference between idle and absolute lifetime? **Idle ends after a quiet period; absolute ends a fixed time after sign-in, however active the session is.**
4. Is Flask's default session cookie secret? **No. It is signed, so it can't be changed without the key, but it can be read.**
5. Why issue a new session at sign-in? **So an identifier planted before sign-in can't be used to share the signed-in session.**

## 6 · Record note

In section 5 of your [Security record](../../kit/security-record.md), write your session design, its idle and absolute lifetimes, the cookie attributes, and what ends a session (sign-out, password change, account disable). Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- NIST SP 800-63B-4, session management and reauthentication: https://pages.nist.gov/800-63-4/sp800-63b/session/ (checked 2026-12-22).
- MITRE CWE-613, Insufficient Session Expiration: https://cwe.mitre.org/data/definitions/613.html
- MDN, using HTTP cookies (attributes and prefixes): https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies
- Flask documentation, sessions: https://flask.palletsprojects.com/en/stable/quickstart/#sessions

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A cloakroom gives you a ticket, and whoever holds it gets the coat. Tearing up your copy does nothing about a second copy. The cloakroom has to cross the number off.

A session cookie is that ticket. A session is how the server recognises your next request. After you sign in, whoever has the cookie is you. Some servers keep a list of sessions and delete a row to end one. Others put the facts inside a signed cookie and keep nothing. Our lab does the second. The cookie can be read by anyone who has it, but not changed. That's because it's signed, not encrypted.

Here's the bug. Sign out only tells this browser to forget its cookie. A copy taken earlier still works. The server stored nothing to say the session ended. The person pressed sign out and believed it was over. In the lab, you sign in as alice, copy your own cookie, sign out, and ask for tickets with the copy. You get them.

The fix is one number per user. Sign in stores it in the session. Every request compares it. Sign out adds one, so every older cookie stops matching. That signs you out on all devices, which is the price of this design. If you need to end one device only, keep one row per session on the server.

Three more habits. Give a new session at sign in, so nobody can plant one beforehand. Set two clocks: an idle lifetime for the forgotten browser, and an absolute lifetime for the stolen cookie that stays busy. NIST suggests at most twenty-four hours overall and one hour idle for two factor sign ins. And set the cookie flags: HttpOnly so scripts can't read it, Secure so it only travels over HTTPS. The lab runs on plain HTTP on your own machine, so it doesn't set that one. Your service should. The SameSite flag gets its own lesson.

Then prove it. The checker starts your lab, keeps a cookie, signs out, and tries the cookie again. It must be refused, and a fresh sign in must still work.

On your service, ask one question: can we end all of a person's sessions right now? Then find out how long a stolen session would last, whether a password reset ends it, and whether any log records the cookie.

</details>
