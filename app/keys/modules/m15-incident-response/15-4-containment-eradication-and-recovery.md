# Key points · 15.4 Containment, eradication and recovery

## What this lesson covers
at: containing a leaked admin password
A leaked admin password on the lab: evidence, new password, ending sessions, a new secret key, checking what was read, and recovery.

## More than one door
at: You lose the key to a shared office.
Contain stops harm, eradicate removes the cause, recover restores and proves it. Keep evidence first. A stolen password may leave sessions and tokens behind.

## What ends each thing
at: | Held by the intruder |
Password: change it. Cookie: raise `session_version` or change the key. API token: change the key or wait. Reset code: delete it. A new key signs everyone out.

## The script
at: **Why a script.**
One transaction changes the password, raises `session_version` and deletes reset codes. The password comes from a prompt, never the command line.

## Remove the cause
at: **Eradication** asks how the password got out
Close the way it leaked, look for new accounts, roles and data, then prove old access fails and keep watching.

## Why it matters
at: **One revoked thing is rarely enough.**
Sessions outlive passwords, a new key is fast and blunt, early cleaning hides the story, and a fix needs a test.

## On your service
at: Do not revoke or restart anything
Write every step that ends a stolen admin account, who runs it and what it breaks. Practise on a test system.
