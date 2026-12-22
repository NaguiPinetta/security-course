# Lesson 3.6 · Randomness and choosing a crypto library

**Covers:** why ordinary random numbers are predictable; the secure generator of your language; how long a token should be; fixing the guessable password reset code in the lab, with a Semgrep rule and a check; the other limits a reset needs; how to choose a cryptography library and not write your own. **Does not cover:** storing API keys and other secrets ([Module 9](../m09-secrets/9-3-storing-secrets-stores-vaults-and-environment-variables.md)), rate limits in general ([Lesson 6.6](../m06-api-security/6-6-abuse-rate-limits-resource-limits-and-monitoring.md)), or how to judge a Python package in general (the Python developer course, [Lesson 8.6](https://naguipinetta.github.io/python-developer-course/learn/modules/m08-packaging-and-environments/8-6-common-packages)).

## 1 · The idea

A shuffled deck is only secret if nobody knows how you shuffle. If your shuffle is a fixed procedure starting from a number, then whoever learns or guesses the number knows every card.

Ordinary random functions are like that. Python's `random` module, `Math.random()` in JavaScript and their relatives are **pseudo-random generators**: fast, well spread, and computed from an internal state. They are right for simulations and games. Python's documentation says `random` is not for security. After enough outputs, the state of its generator can be worked out and the next values predicted.

A **cryptographically secure** generator is built so that past outputs don't help predict future ones. It gets its seed from the operating system. In Python it is the `secrets` module; in JavaScript `crypto.getRandomValues` or Node's `crypto.randomBytes`. Use it for anything that grants access: session IDs, reset links, API keys, invitation codes, keys and nonces.

**Length matters as much as the source.** A six-digit code has a million possibilities. If nothing limits guesses, a script gets through them. 32 random bytes are 256 bits: `secrets.token_urlsafe(32)` returns them as 43 URL-safe characters, far beyond guessing.

**The planted bug.** `helpdesk-lab` makes its password reset code like this:

```python
code = str(random.randint(0, 999999))
```

It has three problems. The generator is predictable. There are at most a million values. And there is no zero padding, so some codes are shorter than six digits. The lab prints the code to its own output in place of sending an email; a real service never logs it.

**A real reset needs more than a good code.** Expire it after a short time, for example 15 to 60 minutes. Make it single-use (the lab already deletes it after success). Limit attempts, especially if the code is short enough to type. Answer the same way whether or not the account exists. Store only a hash of the token, so that a copied database can't reset accounts; for a long random token a fast hash such as SHA-256 is fine, because there is nothing to guess. The lab has no expiry and no attempt limit, and this lesson fixes only the code.

**Choosing a library.** Don't write your own cryptography: not a cipher, not a "small" scheme that combines hashes, not your own token format. Code like that passes its tests and fails in ways tests don't look for. The toys in this module are toys.

Pick in this order:

1. **What the platform already does:** TLS in your proxy, a managed key service, your framework's password hashing and sessions, an identity provider.
2. **A high-level library** whose functions are named after the job and have safe defaults: for example libsodium (PyNaCl in Python), or the Fernet recipe in the Python `cryptography` package.
3. **Low-level primitives** only if a standard or partner requires them, with review by someone who knows them.

Before you depend on one, ask: Is it maintained and widely used? Does it publish security advisories and fix them? Is the safe way the easy way? Can you update it quickly? Can you change algorithm later, because stored data says which one it used?

## 2 · Why it matters

- **A guessable reset code is account takeover.** The password can be strong and it doesn't matter.
- **It looks random.** No test of the feature fails, so only review or a scanner finds it.
- **One import decides it.** `random` and `secrets` sit side by side and read alike.
- **Home-made cryptography is costly to replace.** By the time a flaw shows, data is already stored in its format.

## 3 · Try it

Twenty minutes, against your own lab on `127.0.0.1`. Use two terminals.

1. Start the lab in the first terminal:

```bash
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py
```

2. In the second terminal, ask for a reset. Then read the code in the first terminal:

```bash
curl -s -d name=alice http://127.0.0.1:5050/reset/request
```

3. See what "predictable" means: the same starting number gives the same "random" values.

```bash
python3 -c "import random
for _ in range(2):
    random.seed(1234); print(random.randint(0, 999999), random.randint(0, 999999))"
```

4. Find the bug with the course's Semgrep rules:

```bash
cd ~/security-practice/helpdesk-lab
node ~/security-course/practice/scan.mjs semgrep --only weak-random
```

5. Before fixing, run the check to see it fail:

```bash
node ~/security-course/practice/check.mjs 3.6
```

6. Fix it. In `app.py`, in `reset_request`, replace the line that makes the code with:

```python
            code = secrets.token_urlsafe(32)
```

`secrets` is already imported.

7. Restart the lab (Ctrl+C, then `.venv/bin/python app.py`), ask for a reset again, and use the new code. Replace `<code>` with the code from the first terminal:

```bash
curl -s -d name=alice http://127.0.0.1:5050/reset/request
curl -s -d name=alice -d code=<code> -d password=a-new-practice-password http://127.0.0.1:5050/reset/confirm
```

8. Check and commit. The last command puts the fix in the lab's own repository:

```bash
node ~/security-course/practice/check.mjs 3.6
git commit -am "Make reset codes unguessable"
```

**What you should see:** (2) `{"ok":true}`, and in the first terminal `reset code for alice:` followed by up to six digits. (3) Two identical lines, `815965 462141`. (4) One finding, `app.py:220  course.python.weak-random-for-secrets`; your line number may differ. (5) Two ✗ and one ✓: `1 of 3 checks pass.` (7) The code is now 43 characters, and the confirm prints `{"ok":true}`. Sending the same confirm again prints an error, because the code is used up. alice's password in your lab is now `a-new-practice-password`, and later lessons expect `alice-practice-pw`. To put it back, stop the lab, run `mv helpdesk.db helpdesk.db.old` and start it again: it makes a fresh database. (8) `3 of 3 checks pass.` and one file changed.

## 4 · On your service

Read-only first.

1. Search for `random.`, `Math.random`, `rand(` and `uuid` near the words token, code, key, password and session. Ask what each value protects. A random UUID from a secure source has plenty of randomness, but check what your library uses.
2. Check your reset and invitation flows for expiry, single use and attempt limits.
3. List the cryptography libraries you depend on and their versions.
4. Changing a token format can sign users out. Agree it with your team.

Questions to bring to the team: What can someone do with one guessed token? Do we have home-made cryptography, and who owns replacing it?

## 5 · Check yourself

1. Why is `random` wrong for a reset code? **Its outputs can be predicted from its state, and it is not designed for security.**
2. What should you use in Python? **The `secrets` module.**
3. Is a long random code enough for a safe reset? **No. It also needs expiry, single use and attempt limits.**
4. Why can a long random token be stored as a fast hash? **There are too many possible values to guess.**
5. When should you write your own encryption? **Not for real data; use a maintained library or the platform.**

## 6 · Record note

In section 3 of your [Security record](../../kit/security-record.md), write where your service makes tokens and codes, which generator it uses, how long they live, and which cryptography libraries you rely on. Mark each line decided, guess (?) or open. Then fill in the [Crypto choices card](../../kit/crypto-choices.md).

<details>

<summary>Sources and further reading</summary>

- Python documentation, `secrets` and `random` (including its security warning): https://docs.python.org/3/library/secrets.html
- MITRE CWE-338, weak pseudo-random number generator: https://cwe.mitre.org/data/definitions/338.html
- OWASP Cheat Sheet Series, Forgot Password: https://cheatsheetseries.owasp.org/
- MDN, `Crypto.getRandomValues`: https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A shuffled deck is only secret if nobody knows how you shuffled. Ordinary random functions follow a fixed procedure from an internal state. They're fine for games and simulations. They're wrong for anything that grants access, because the next value can be worked out.

A secure generator is made so earlier outputs don't help predict later ones. In Python, that's the secrets module. Use it for session numbers, reset links, keys and invitation codes.

Length matters too. Six digits give only a million choices.

Our lab has this bug. Its password reset code comes from the ordinary random module, has at most a million values, and is sometimes shorter than six digits. In the lesson you find it with a Semgrep rule, replace one line with a secure token of thirty-two random bytes, which is forty-three characters, and run the check.

A good code is only part of a reset. It should expire, work once, and limit attempts. The answer should look the same whether the account exists or not. Store only a hash of the token. The lab still has no expiry and no attempt limit.

Now libraries. Don't write your own cryptography, not even a small clever scheme. It passes its tests and fails where nobody looked. Use what your platform already does first: TLS, a key service, your framework. Next, a high level library with safe defaults, such as libsodium. Low level building blocks come last, with expert review.

Before you depend on a library, ask whether it's maintained, whether it publishes advisories, and whether you can update it quickly.

Why does this matter? A guessable reset code means someone can take over an account, however strong the password is. And it looks random. No test of the feature fails, so only a review or a scanner finds it. Random and secrets sit side by side and read alike.

The predictable part is easy to see. Give the ordinary generator the same starting number twice, and it gives the same values twice.

Home-made cryptography is costly to replace, because by the time a flaw shows, data is already stored in its format.

On your service, search for ordinary random calls near tokens and passwords, check your reset flow, and list your crypto libraries. Record it in section three, then fill in the crypto choices card.

</details>
