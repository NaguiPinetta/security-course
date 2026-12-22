# Lesson 15.4 · Containment, eradication and recovery

**Covers:** containing a leaked admin password on your own lab: keeping quick evidence first, changing the password, ending sessions with the session version, rotating the secret key, checking what was read, removing the cause and verifying recovery. **Does not cover:** careful evidence handling ([Lesson 15.5](15-5-evidence-and-forensics-basics.md)), rotating provider keys ([Lesson 9.4](../m09-secrets/9-4-rotation-and-revocation.md) and the [leaked-secret drill](../m09-secrets/9-5-a-leaked-secret-drill.md)) or rolling back a bad release (the Production course, [Lesson 15.4](https://naguipinetta.github.io/production-course/learn/modules/m15-on-call-and-incidents/15-4-incident-response-roles-updates-timeline)).

## 1 · The idea

You lose the key to a shared office. You change the lock. But someone who already walked in is still inside, and someone who took a copy of the alarm code still has it. Changing one thing closes one door.

**Containment** stops the harm from growing. **Eradication** removes the cause and anything the intruder left. **Recovery** returns the service to normal and proves it. The order matters: keep evidence, contain, eradicate, recover. Wiping or rebuilding first destroys the record of what happened.

The story for this lesson: **carol**, the lab's admin, finds their password pasted into a team chat. Someone may have used it. What can that person now hold?

| Held by the intruder | What ends it |
|---|---|
| the password | a new password |
| a session cookie from signing in | raising carol's `session_version` (needs the [Lesson 5.3](../m05-identity-and-access/5-3-sessions-and-tokens-keeping-someone-signed-in.md) fix), or a new secret key |
| an API token from `/api/token` | a new secret key, or waiting for it to expire |
| a pending password reset code | deleting it |
| anything changed or created | finding it and undoing it |

A new password alone leaves three of these alive. On a real service, add the admin's second factor, their other accounts with the same password, and every secret that account could read.

**The secret key** signs the lab's session cookies and API tokens. Replace it and every one of them stops working, for every user. That is blunt, and sometimes blunt is right. The cost is that everyone signs in again. Decide who may make that call before the day comes.

**Why a script.** Changing rows by hand under pressure invites mistakes. A short script does the three database changes in one transaction, so they happen together or not at all. It reads the new password from a prompt, never from the command line, where it would land in your shell history.

```python
"""Contain a leaked password: set a new one, end the user's sessions, drop pending reset codes."""
import argparse
import getpass
import sqlite3
import sys

from werkzeug.security import generate_password_hash


def main():
    p = argparse.ArgumentParser()
    p.add_argument("name")
    p.add_argument("--db", default="helpdesk.db")
    a = p.parse_args()
    # Never take the password as an argument: arguments show up in shell history and process lists.
    new = getpass.getpass("New password: ") if sys.stdin.isatty() else sys.stdin.readline().rstrip("\n")
    if len(new) < 12:
        sys.exit("Use at least 12 characters. Nothing was changed.")
    db = sqlite3.connect(a.db)
    with db:  # one transaction: all three changes, or none
        changed = db.execute("UPDATE users SET pw_hash = ?, session_version = session_version + 1 WHERE name = ?",
                             (generate_password_hash(new), a.name)).rowcount
        db.execute("DELETE FROM reset_codes WHERE name = ?", (a.name,))
    db.close()
    if changed != 1:
        sys.exit(f"No user called {a.name} in {a.db}.")
    print(f"{a.name}: password changed, session version raised, reset codes removed")


if __name__ == "__main__":
    main()
```

**Eradication** asks how the password got out, and closes that way. Here it was a chat message. In the lab there may be another: the shipped application writes every password into its log ([Lesson 8.5](../m08-secure-coding-the-server-side/8-5-errors-logs-and-information-leaks.md)). Also look for new accounts, changed roles and changed data.

**Recovery** means users can work, the old access is refused, and you keep watching. If data was changed, you restore it from a backup you have tested and compare.

## 2 · Why it matters

- **One revoked thing is rarely enough.** Sessions and tokens outlive passwords unless you end them.
- **Blunt tools are fast.** A new signing key ends everything at once, at the price of signing everyone out.
- **Cleaning too early hides the story.** You then can't say what was read or changed.
- **"It's fixed" needs a test.** Try the old access and watch it fail.

## 3 · Try it

Thirty minutes, on your own lab on `127.0.0.1`, under the [rules of engagement](../m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md). You play the intruder for one minute, then the responder. The drill uses its own database, so your other lab data is untouched.

1. In the first terminal, start the lab. If `drill` exists from an earlier try, use `drill2` everywhere:

```bash
mkdir -p ~/security-practice/ir/drill
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py --db ~/security-practice/ir/drill/helpdesk.db 2>&1 | tee -a ~/security-practice/ir/drill/server.log
```

2. In the second terminal, play the intruder. Sign in with the leaked password, list the users and get an API token:

```bash
cd ~/security-practice/ir/drill
curl -s -c stranger.txt -d name=carol -d password=carol-practice-pw http://127.0.0.1:5050/login
curl -s -b stranger.txt http://127.0.0.1:5050/api/admin/users
TOKEN=$(curl -s -H "Content-Type: application/json" -d '{"name":"carol","password":"carol-practice-pw"}' http://127.0.0.1:5050/api/token | python3 -c 'import json,sys; print(json.load(sys.stdin)["token"])')
curl -s -H "Authorization: Bearer $TOKEN" http://127.0.0.1:5050/api/whoami
```

3. You are now the responder. Keep quick copies and their hashes before you change anything. A **hash** is a short fingerprint of a file's content:

```bash
mkdir quick-copy
cp -p helpdesk.db helpdesk.log server.log quick-copy/
shasum -a 256 quick-copy/*
```

4. In the lab folder, save the script above as `contain.py`.

5. Run it on the drill database. At the prompt, type the throwaway password `drill-new-passphrase-15` (nothing shows as you type):

```bash
~/security-practice/helpdesk-lab/.venv/bin/python ~/security-practice/helpdesk-lab/contain.py --db helpdesk.db carol
```

6. Test what the intruder still holds: the old password, the copied cookie, the token:

```bash
curl -s -o /dev/null -w "%{http_code}\n" -d name=carol -d password=carol-practice-pw http://127.0.0.1:5050/login
curl -s -o /dev/null -w "%{http_code}\n" -b stranger.txt http://127.0.0.1:5050/api/admin/users
curl -s -o /dev/null -w "%{http_code}\n" -H "Authorization: Bearer $TOKEN" http://127.0.0.1:5050/api/whoami
```

7. Rotate the secret key. Stop the lab with Ctrl+C and repeat step 1's last command. With no `HELPDESK_SECRET_KEY` set, the lab makes a new random key at every start. If your shell still has one from Lesson 9.3, set a new value. Then run the last two commands of step 6 again.

8. Check what was read and whether anything changed. Then confirm that the real admin can sign in:

```bash
grep "HTTP/1.1" server.log
python3 -c 'import sqlite3; q="SELECT * FROM tickets ORDER BY id"; a,b=[sqlite3.connect(f).execute(q).fetchall() for f in ("quick-copy/helpdesk.db","helpdesk.db")]; print("tickets unchanged" if a==b else "tickets differ")'
python3 -c 'import sqlite3; [print(r) for r in sqlite3.connect("helpdesk.db").execute("SELECT name, role, session_version FROM users ORDER BY name")]'
curl -s -d name=carol -d password=drill-new-passphrase-15 http://127.0.0.1:5050/login
```

9. Stop the lab, check your script and commit it:

```bash
node ~/security-course/practice/check.mjs 15.4
cd ~/security-practice/helpdesk-lab
git add contain.py
git commit -m "Add a containment script for a leaked password"
```

**What you should see:** (2) The sign-in answer, three users, and `{"user":"carol"}`. (3) Three lines, each 64 characters and a file name. Your values will differ. (5) `carol: password changed, session version raised, reset codes removed`. (6) `401` for the password. The cookie gets `401` if you fixed Lesson 5.3, and `200` if not: a new password did not end that session. The token gets `200` either way. (7) `401` and `401`. (8) The request lines show what was asked for and when, including `/api/admin/users`: assume the user list was read. The server lines don't name the account. `tickets unchanged`, then carol with role `admin` and version `2`, alice and bob at `1`, and a successful sign-in. If you did Lesson 13.1, `helpdesk.log` also has security events for the sign-ins. (9) `4 of 4 checks pass.` The checker runs your script on a throwaway database.

## 4 · On your service

Do not revoke or restart anything on a shared system as practice. Write the steps, and agree them with your team.

1. For your admin accounts, list what a stolen password could leave behind: sessions, API tokens, personal access keys, linked apps, second factors the intruder added.
2. For each, write the exact step that ends it, who can do it and what it breaks.
3. Find out how to see what an account read or changed, and how far back.
4. Test one step on a test system, with a test account.

Questions to bring to the team: Can we sign out one person everywhere in a minute? Can we rotate the signing key without downtime? Who accepts that everyone is signed out?

## 5 · Check yourself

1. Why is a new password not enough? **Existing sessions, API tokens and reset codes can keep working without it.**
2. What does rotating the signing key cost? **Every cookie and token stops working, so all users sign in again.**
3. Why copy logs and data before containing? **Later steps change or overwrite them, and you need them to see what happened.**
4. Why does the script read the password from a prompt? **Command line arguments are saved in shell history and visible in process lists.**
5. When is recovery done? **When users can work, the old access is refused when you test it, and someone keeps watching.**

## 6 · Record note

In section 15 of your [Security record](../../kit/security-record.md), write the containment steps for a stolen admin account on your service, in order, with who may run each and what it breaks. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- NIST SP 800-61 Rev. 3, the Respond and Recover functions: https://csrc.nist.gov/pubs/sp/800/61/r3/final (checked 2026-12-22).
- Python documentation, `getpass`: https://docs.python.org/3/library/getpass.html
- MITRE CWE-613, Insufficient Session Expiration: https://cwe.mitre.org/data/definitions/613.html

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

You lose the key to a shared office, so you change the lock. But someone who already walked in is still inside. Changing one thing closes one door. Someone with a copy of the alarm code still has it too.

Containment stops the harm from growing. Eradication removes the cause and anything left behind. Recovery returns the service to normal and proves it. Keep evidence first, because wiping or rebuilding destroys the record.

The story: the lab's admin finds their password pasted into a team chat. Someone who used it may hold a session cookie, an API token, a pending reset code, or may have changed things. A new password alone leaves most of that alive.

So the lesson gives you a short script. In one transaction it sets a new password, raises the admin's session version, which ends their sessions if you fixed Lesson five point three, and deletes reset codes. It reads the new password from a prompt, so it never lands in your shell history. The secret key is the blunt tool. It signs every session cookie and API token, so replacing it stops all of them, for every user. Decide beforehand who may make that call.

Play the intruder first: sign in, list the users and get an API token. Then respond. Copy the logs and database and take their hashes. Run the script. Test the old access. The old password is refused. On a lab without the session fix, the copied cookie still works. The token still works either way, until you rotate the secret key by restarting the lab with a new one. Now both are refused. The price is that everyone has to sign in again.

Then check what was read. The server lines show the users list was requested, so assume it was read, although they do not name the account. Compare the tickets with your copy, check the roles, and let the real admin sign in.

Eradication asks how it got out. A chat message here, and on the shipped lab the application log holds passwords too. Also look for new accounts and changed roles. Recovery means users can work, the old access is refused when you try it, and someone keeps watching. If data changed, you restore it from a tested backup and compare. A check command then runs your script on a throwaway database.

On your service, write every step that ends a stolen admin's access, who may run it and what it breaks, and agree it before you need it. Do not revoke or restart anything shared as practice. And find out how far back you can see what an account read or changed.

</details>
