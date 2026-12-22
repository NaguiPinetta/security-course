# Lesson 5.1 · Proving who you are: passwords, MFA and passkeys

**Covers:** the three kinds of proof a person can give; password rules that follow current NIST guidance (length, blocklists, no composition rules, no forced changes); the kinds of multi-factor authentication ranked by how well they resist phishing; passkeys and WebAuthn in plain words; account recovery as the weak door; a password policy written and tested in Python. **Does not cover:** storing passwords ([Lesson 3.2](../m03-cryptography-for-builders/3-2-storing-passwords-salts-bcrypt-and-argon2.md)); single sign-on ([Lesson 5.2](5-2-single-sign-on-and-directories-sso-ldap-kerberos-and-radius.md)); choosing an authentication method for an API (the API Design course, [Lesson 6.6](https://naguipinetta.github.io/api-design-course/learn/modules/m06-authentication/6-6-choosing-an-auth-method)); rate limits on sign-in ([Lesson 6.6](../m06-api-security/6-6-abuse-rate-limits-resource-limits-and-monitoring.md)).

## 1 · The idea

Think of getting a parcel from a locker. You might type a code you remember, show the phone the courier registered, or press your thumb on a reader. Those are three different kinds of proof, and a thief needs a different trick to steal each one.

**Authentication** is checking that someone is who they claim to be. The proof is called an **authenticator**, and there are three kinds: something you **know** (a password), something you **have** (a phone or a security key), and something you **are** (a fingerprint). **Multi-factor authentication (MFA)** asks for two different kinds. A password plus a second password is not MFA.

**Passwords.** NIST, the US standards institute, publishes the guidance many teams follow, SP 800-63B-4. Its main points are short:

- **Length matters most.** A password used on its own needs at least 15 characters. One used as part of MFA needs at least 8. Allow at least 64, and count spaces and non-English characters.
- **No composition rules.** Don't demand a capital, a digit or a symbol. People answer such rules with `Password1!`.
- **A blocklist.** Refuse passwords that are common, expected or already leaked, including words from your context such as the service name or the user name. Compare the whole password, not pieces of it.
- **No forced changes on a calendar.** Force a change when there is evidence the password was compromised.
- **Help password managers.** Allow autofill and paste. Don't cut long passwords short. Don't offer hints or security questions.
- **Limit guessing.** The guidance allows no more than 100 failed attempts in a row on one account. Most services can be far stricter.

Each rule you drop or add changes what people type. Composition rules make passwords harder to remember and not much harder to guess.

**MFA, ranked by phishing resistance.** **Phishing** is tricking a person into handing a secret to a fake site. Ask of each second factor: if the user is on a convincing copy of our sign-in page, what can the copy collect and pass on?

1. **Passkeys and security keys (WebAuthn).** The fake site gets nothing it can use. This is **phishing-resistant**.
2. **Authenticator apps**, either one-time codes or a push where you type the number shown on the sign-in page. Much better than a password alone, but a fake page can ask for the code and use it at once.
3. **Push with only "Approve".** An attacker who has the password can send prompts until a tired person taps yes.
4. **Codes by SMS or voice.** The same phishing problem, plus the phone number can be moved to another SIM card. NIST marks this method as restricted and does not allow email for it.

**Passkeys in plain words.** When you register, your device makes a **key pair**: a private key that stays with you and a public key that the service stores. To sign in, the service sends a fresh random **challenge**, and the device signs it after you unlock it with a fingerprint, face or PIN. The signature includes the address of the site that asked. **WebAuthn** is the browser standard that does this, and the browser only offers a passkey to the site it was made for. So a look-alike domain gets no signature, and the service's database holds only public keys, which don't let anyone sign in. A passkey can live on one security key, or be synced between your devices by a password manager. Synced ones are easier to keep, and are only as safe as that account.

**Recovery is the weak door.** Every account needs a way back after a lost phone, and that way is an authenticator too. If a help desk resets MFA for anyone who sounds worried, or an email link alone restores the account, your strong sign-in is only as strong as that path. Good recovery uses **recovery codes** given at enrolment and stored hashed, or a second registered authenticator, and it **notifies** the owner every time it is used.

Here is the reset route in `helpdesk-lab`, the course's practice service from [Lesson 0.4](../m00-orientation-and-the-lab/0-4-setting-up-the-lab-and-the-scanners.md):

```python
if row is None or not secrets.compare_digest(row["code"].encode(), code.encode()) or len(new) < 12:
    return jsonify(error="wrong code, or a password under 12 characters"), 400
```

The only rule for the new password is 12 characters. No blocklist, and nobody is told that the password changed.

## 2 · Why it matters

- **Passwords are reused.** A leak somewhere else becomes a sign-in at your service unless you block leaked passwords or add a second factor ([Lesson 5.4](5-4-credential-attacks-stuffing-spraying-pass-the-hash-and-replay.md)).
- **Not all MFA is equal.** "We have MFA" can mean a passkey or a text message, and only one of them survives a convincing fake page.
- **Recovery bypasses everything.** Attackers choose the easiest door, and the help desk is often it.
- **Authentication failures are a named risk.** They are A07 in the OWASP Top 10:2025.

## 3 · Try it

Fifteen minutes on your own lab, under the [rules of engagement](../m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md). You use a throwaway database, so your normal lab accounts stay as they are.

1. In the first terminal, start the lab with a new database file:

```bash
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py --db ~/security-practice/lab51.db
```

2. In the second terminal, ask for a password reset for alice. The lab prints the code in the first terminal instead of sending a message:

```bash
curl -s -d name=alice http://127.0.0.1:5050/reset/request
```

3. Try a short password. Replace `<code>` with the code you see:

```bash
curl -s -d name=alice -d code=<code> -d password=short-one http://127.0.0.1:5050/reset/confirm
```

4. Now try one of the most guessable 16-character passwords there is:

```bash
curl -s -d name=alice -d code=<code> -d password=passwordpassword http://127.0.0.1:5050/reset/confirm
```

5. Sign in with it:

```bash
curl -s -d name=alice -d password=passwordpassword http://127.0.0.1:5050/login
```

6. Stop the lab with Ctrl+C. Then do the exercise on this page: write the policy that would have refused step 4.

**What you should see:** (1) The lab's two address lines, followed by Flask's start-up notes. (2) `{"ok":true}`, and in the first terminal `reset code for alice:` followed by a code. (3) `{"error":"wrong code, or a password under 12 characters"}`. (4) `{"ok":true}`: the lab accepted it. (5) `{"ok":true,"user":"alice"}`. (6) The exercise's tests all pass when your policy checks length by whether MFA is used, blocks listed and context words as whole passwords, and cuts nothing off.

## 4 · On your service

Read and ask first. Changing sign-in rules affects everybody, so agree it with your team.

1. Find the password rules in your code or identity provider's settings. Note the minimum, the maximum, composition rules, expiry and the blocklist.
2. List who has MFA and which kind. Start with administrators, the cloud account (the AWS course shows the [root user and MFA](https://naguipinetta.github.io/aws-course/learn/modules/m01-introduction-to-aws/1-4-a-safe-account-root-user-mfa-and-budgets)) and your source code host (the Git and GitHub course, [two-factor and passkeys](https://naguipinetta.github.io/git-github-course/learn/modules/m05-github-essentials/5-1-your-github-account)).
3. Walk the recovery path on a test account. Count what a caller needs to know to get in.
4. Plan passkeys for administrators first.

Questions to bring to the team: Who can reset another person's MFA, and how do they check who is asking? Is the account owner told? Would we notice a hundred failed sign-ins on one account?

## 5 · Check yourself

1. Under NIST SP 800-63B-4, how long must a password be when it is the only factor? **At least 15 characters; 8 when it is part of multi-factor authentication.**
2. Why is a passkey phishing-resistant? **The browser offers it only to the site it was made for, and the signature covers that site's address and a fresh challenge.**
3. Should you force a password change every 90 days? **No. Force a change when there is evidence of compromise.**
4. Which is stronger against a fake sign-in page, an app code or a security key? **The security key: a code can be typed into the fake page and passed on.**
5. Why does account recovery matter as much as sign-in? **It is another way to prove who you are, so the account is only as strong as the weakest path.**

## 6 · Record note

In section 5 of your [Security record](../../kit/security-record.md), write your service's password rules, which MFA kind protects which accounts, and how recovery works. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- NIST SP 800-63B-4, Authentication and Authenticator Management: https://pages.nist.gov/800-63-4/sp800-63b.html (checked 2026-12-22).
- CISA, multi-factor authentication guidance: https://www.cisa.gov/mfa
- W3C Web Authentication (WebAuthn): https://www.w3.org/TR/webauthn-3/
- OWASP Top 10:2025, A07 Authentication Failures: https://owasp.org/Top10/2025/

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

Think of a parcel locker. You can open it with a code you know, a phone you have, or your thumb. A thief needs a different trick for each. That's authentication: proving who you are. Using two different kinds is called multi-factor authentication.

Start with passwords. The current NIST guidance says length matters most. At least fifteen characters when the password stands alone, at least eight when there's a second factor, and allow at least sixty-four. Drop the rules that demand capitals and symbols. Refuse common and leaked passwords, and words like your service's name. Don't force changes on a calendar; force them when something leaked. Let password managers paste. Limit guessing. Each extra rule changes what people type, and rules about symbols give you passwords that are hard to remember and not much harder to guess.

Next, not all second factors are equal. Ask what a fake copy of your sign-in page could collect. With a passkey or security key, nothing useful. With an app code, the code, which can be passed on at once. With a simple approve button, a tired person may just tap yes. Text message codes have the same problem, and the phone number can be moved to another SIM. So the order is: passkeys first, then authenticator apps, then the approve button, then text messages.

A passkey is a key pair. Your device keeps the private key, the service stores the public one. To sign in, the device signs a fresh challenge, together with the site's address. The browser only offers that passkey to the site it was made for, so a look-alike site gets nothing. The service only holds public keys, which don't let anyone sign in. A passkey can stay on one security key, or be synced by a password manager, and then it's as safe as that account.

Now the weak door: recovery. If a help desk resets your second factor for anyone who sounds worried, that's your real security level. Use recovery codes or a second authenticator, and tell the owner every time.

In the lab you reset alice's password on a throwaway database. A short one is refused. Then you set it to "passwordpassword", and the lab accepts it, because it only checks for twelve characters. No blocklist, no notice. In the exercise you write the policy that would have said no.

On your own service, check the rules, find out who has which kind of second factor, and try your own recovery path on a test account. Then write it down.

</details>
