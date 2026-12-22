# Lesson 3.2 · Storing passwords: salts, bcrypt and Argon2

**Covers:** why a service stores a password hash and never the password; salts; why password hashes must be slow; Argon2id, scrypt, bcrypt and its 72-byte limit, and PBKDF2 where FIPS is required; current OWASP parameters; reading the stored format in the lab; upgrading old hashes. **Does not cover:** multi-factor sign-in and passkeys ([Lesson 5.1](../m05-identity-and-access/5-1-proving-who-you-are-passwords-mfa-and-passkeys.md)), guessing attacks against the login form ([Lesson 5.4](../m05-identity-and-access/5-4-credential-attacks-stuffing-spraying-pass-the-hash-and-replay.md)), or how Linux stores account passwords (the Linux course, [Lesson 9.5](https://naguipinetta.github.io/linux-course/learn/modules/m09-user-management/9-5-passwords-locking-and-account-files)).

## 1 · The idea

A cloakroom does not need to know what your coat looks like in order to check your ticket. A login does not need to keep your password in order to check it either. The service stores a **password hash**: the result of running the password through a one-way function. At sign-in it runs the typed password through the same function and compares.

The danger is a copied database. Then nobody has to ask your login form anything. The attacker guesses on their own hardware: hash a likely password, compare, repeat. Two things decide how far they get.

**A salt** is a random value, different for every user, stored next to the hash and mixed into it. It is not secret. Its job is to make every user a separate problem. Without salts, two people with the same password have the same hash, and one precomputed table of common passwords cracks the whole database at once. With salts, each account has to be attacked on its own.

**Slowness** is the second thing. SHA-256 is designed to be fast, which is good for files and bad for passwords: a graphics card computes billions per second. A **password hashing function** is deliberately expensive, and you can raise the cost as hardware improves. The better ones also need a lot of memory, which makes guessing on graphics cards harder.

The choices, as the OWASP Password Storage Cheat Sheet ranked them when checked in December 2026:

- **Argon2id** is the preferred choice. Its minimum: 19 MiB of memory, 2 iterations, parallelism 1. In Python the usual library is `argon2-cffi`.
- **scrypt**, if Argon2id is not available. Minimum: N=2^17, r=8, p=1, about 128 MiB. The sheet lists lower-memory sets with more parallelism, for example N=2^15 with p=3.
- **bcrypt**, for existing systems. Work factor 10 or more. Most implementations read only the first **72 bytes** of the password, so enforce a maximum of 72 bytes (bytes, not characters).
- **PBKDF2**, when you need FIPS-140, a United States government standard for validated cryptography. Use HMAC-SHA-256 with 600,000 iterations or more.

A **pepper** is an extra secret, the same for all users, kept outside the database, for example in a secrets manager. It helps if only the database leaks. It adds key management, and changing it usually forces password resets. Treat it as optional.

**What the lab does.** `helpdesk-lab` uses `generate_password_hash` from Werkzeug, the library under Flask. A stored value looks like this:

```
scrypt:32768:8:1$<salt>$<128 hex characters>
```

Read it left to right: the function, N=32768 (that is 2^15), r=8, p=1, then the salt, then the hash. Keeping the parameters in the stored string matters: you can raise the cost for new passwords, and old ones still verify.

Now compare with the list above. N=2^15 with p=1 is less work than the OWASP minimum, which asks p=3 at that memory size. A trusted library with sensible defaults is far better than your own scheme, and its defaults can still lag behind current advice. `generate_password_hash` accepts a method, for example `"scrypt:131072:8:1"`. Measure how long sign-in takes on your server before choosing.

**Comparing.** Use the library's verify function. If you must compare digests yourself, use `hmac.compare_digest`, which takes about the same time whether the first byte or the last differs. A plain `==` can stop early and leak a little through timing.

**Upgrading.** You can't rehash what you don't have. At a successful sign-in you do have the password, briefly: if the stored parameters are old, hash it again with the new ones and save.

## 2 · Why it matters

- **Databases get copied.** Backups, an injection bug or a lost laptop hand over every row. The hash function decides what that costs your users.
- **People reuse passwords.** A cracked one from your service opens accounts elsewhere.
- **Fast hashes fail quietly.** Sign-in works the same with a single SHA-256, so no test notices.
- **Slow costs you too.** Each sign-in spends the memory and time you chose, so limit sign-in attempts ([Lesson 6.6](../m06-api-security/6-6-abuse-rate-limits-resource-limits-and-monitoring.md)).

## 3 · Try it

Fifteen minutes, on your own lab.

1. Start the lab once so it creates its database, then stop it with Ctrl+C:

```bash
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py
```

2. Look at what is stored (the sample users only):

```bash
python3 -c "import sqlite3; [print(r) for r in sqlite3.connect('helpdesk.db').execute('select name, pw_hash from users')]"
```

3. Hash the same password twice:

```bash
.venv/bin/python -c "from werkzeug.security import generate_password_hash as g, check_password_hash as c; a=g('correct horse battery'); b=g('correct horse battery'); print(a[:45]); print(b[:45]); print(c(a,'correct horse battery'), c(a,'wrong'))"
```

4. Time a fast hash against a slow one:

```bash
.venv/bin/python -c "import hashlib,os,time; s=os.urandom(16); t=time.perf_counter(); hashlib.sha256(s+b'pw').digest(); a=time.perf_counter()-t; t=time.perf_counter(); hashlib.scrypt(b'pw',salt=s,n=2**15,r=8,p=1,maxmem=2**26); b=time.perf_counter()-t; print(f'sha256: {a*1000:.3f} ms  scrypt: {b*1000:.0f} ms')"
```

5. Do the Python exercise on this page: store and verify with PBKDF2.

**What you should see:** (1) The lab starts and prints its address. (2) Three rows, for alice, bob and carol, each starting `scrypt:32768:8:1$`, followed by a different salt and hash. Yours differ from anyone else's. (3) Two lines that start `scrypt:32768:8:1$` and then differ, because each has a new salt, followed by `True False`. (4) Something like `sha256: 0.004 ms  scrypt: 49 ms`. Your numbers depend on your machine; the gap is about a factor of ten thousand. (5) All tests pass.

## 4 · On your service

Read-only first.

1. Find where passwords are stored and which function makes the hash. If sign-in is handled by an identity provider, write that down: it is a good answer.
2. Read the parameters from the code, or from the format prefix of a test account's hash. Never copy real users' hashes anywhere.
3. Compare with the list above. If you use bcrypt, check what happens to a password over 72 bytes.
4. If you find plain text, reversible encryption or a single fast hash, raise it with your team before changing anything: a migration touches every account.

Questions to bring to the team: How would we raise the cost later? Who can read the users table, including backups? What would we tell users if it leaked?

## 5 · Check yourself

1. What does a salt do? **It makes each user's hash separate, so one table or one guess can't serve for many accounts.**
2. Why is SHA-256 alone a poor password hash? **It is very fast, so an attacker can try enormous numbers of guesses.**
3. What is bcrypt's surprising limit? **Most implementations use only the first 72 bytes of the password.**
4. When would you choose PBKDF2? **When FIPS-140 compliance requires it.**
5. How do you move old hashes to stronger parameters? **Rehash at the user's next successful sign-in.**

## 6 · Record note

In section 3 of your [Security record](../../kit/security-record.md), write the password hashing function and parameters your service uses, or the provider that does it for you, and any change you propose. Mark it decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- OWASP Password Storage Cheat Sheet, parameters as quoted above (checked 2026-12-22): https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
- RFC 9106, Argon2: https://www.rfc-editor.org/rfc/rfc9106
- RFC 7914, scrypt: https://www.rfc-editor.org/rfc/rfc7914
- RFC 8018, PKCS #5 (PBKDF2): https://www.rfc-editor.org/rfc/rfc8018
- Werkzeug 3.1 `generate_password_hash`: the default shown was read from the version installed in the lab (3.1.9, 2026-12-22).

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A cloakroom can check your ticket without knowing what your coat looks like. A login can check a password without keeping it. The service stores a password hash, the result of a one-way function, and at sign-in it runs what you typed through the same function and compares.

The danger is a copied database. Then the attacker doesn't touch your login form. They guess on their own machines: hash a likely password, compare, repeat.

Two things slow them down. First, a salt: a random value, different for every user, stored beside the hash. It isn't secret. It makes every account a separate problem. Second, slowness. A normal hash like SHA two fifty-six is built to be fast, and that's exactly wrong here. Password hashing functions are expensive on purpose, and you can raise the cost later.

According to the OWASP password storage sheet, checked in December twenty twenty-six, the preferred choice is Argon two i d. If you can't use it, use scrypt. Bcrypt is for existing systems, and most versions read only the first seventy-two bytes of a password. If you need FIPS compliance, use P B K D F two with six hundred thousand iterations or more.

There is also a pepper: an extra secret, the same for all users, kept outside the database. It helps if only the database leaks, and it adds work, so treat it as optional.

Our lab uses Werkzeug, which stores the function, its cost settings, the salt and the hash in one string. Because the settings are stored, old passwords keep working when you raise the cost. And there is an honest surprise: the lab's default, scrypt with two to the fifteen and parallelism one, is below the OWASP minimum. A good library still needs checking.

To compare digests yourself, use a constant time comparison. To upgrade old hashes, rehash when the user next signs in.

Why care so much? Backups, an injection bug or a lost laptop can hand over every row. People reuse passwords, so a cracked one opens accounts elsewhere. And a fast hash fails quietly: sign-in works just the same, so no test notices. Slowness costs you too, so limit sign-in attempts.

On your service, find which function and which settings you use, or which provider handles sign-in. Don't copy real hashes anywhere. Then write it in section three of your security record.

</details>
