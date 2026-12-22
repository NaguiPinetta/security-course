# Lesson 3.1 · Encoding, hashing, encryption and obfuscation

**Covers:** what separates encoding, hashing, encryption and obfuscation; which of them can be reversed, and by whom; why base64 protects nothing; reading your own lab session cookie; how to pick the right one for a job. **Does not cover:** storing passwords ([Lesson 3.2](3-2-storing-passwords-salts-bcrypt-and-argon2.md)), the two families of encryption ([Lesson 3.3](3-3-symmetric-and-asymmetric-encryption.md)), signatures and message authentication ([Lesson 3.4](3-4-key-exchange-and-signatures.md)), or the claims a JWT must carry (the API Design course, [Lesson 6.2](https://naguipinetta.github.io/api-design-course/learn/modules/m06-authentication/6-2-tokens-and-jwt)).

## 1 · The idea

Think of four things you can do to a letter. Write it in Morse code: anyone with the chart reads it. Take its fingerprint, so that you can tell later whether a copy is the same: you can't rebuild the letter from the fingerprint. Lock it in a box: only a key opens it. Write it backwards in tiny handwriting: annoying to read, and anyone who tries will manage.

Those are the four operations programmers mix up.

**Encoding** changes the shape of data so that it can travel or be stored. Base64, URL encoding and UTF-8 are encodings. The rule for reversing it is public, and there is no key.

**Hashing** turns any input into a short, fixed-size value called a **digest**. A cryptographic hash function such as SHA-256 gives the same digest for the same input, a very different one for a changed input, and is built so that you can't work backwards from the digest. It answers "is this the same data?".

**Encryption** scrambles data with a **key**, a secret value, so that only a holder of the right key can get it back. The method is public and well studied. The secrecy is all in the key.

**Obfuscation** makes something hard to read without a key: minified JavaScript, a renamed variable, a password XORed with a constant that ships in the same file. It slows a reader down. It does not stop one.

| Operation | Reversible? | Needs a key? | Use it for |
|---|---|---|---|
| Encoding | Yes, by anyone | No | Carrying bytes through text |
| Hashing | No | No | Detecting changes, looking things up |
| Encryption | Yes, with the key | Yes | Keeping contents secret |
| Obfuscation | Yes, with effort | No real one | Making copying a little harder |

**Base64 in practice.** HTTP Basic authentication sends `name:password` in base64. For a sample account that is `YWxpY2U6YWxpY2UtcHJhY3RpY2UtcHc=`. It looks scrambled. One line of Python turns it back into the password. Basic authentication is only acceptable inside TLS ([Lesson 2.3](../m02-networks-and-protocols-for-builders/2-3-tls-what-it-guarantees-and-what-it-does-not.md)), which does the encrypting.

The same applies to tokens. The session cookie of `helpdesk-lab` (the course's practice service) is made by Flask. It is **signed**, so the server notices if you change it, but it is not encrypted: whoever holds the cookie can read what is inside. A signed JSON Web Token (JWT) behaves the same way. So never put a secret, or data the user must not see, into either.

**A hash is not always a secret keeper.** You can't compute backwards from a digest, but you can guess forwards. If the input comes from a small set, such as a phone number or a six-digit code, an attacker hashes every possibility and compares. Hashing an email address does not make it anonymous.

Here is a toy, labelled as a toy, that shows obfuscation:

```python
# TOY: this is obfuscation, not encryption. Never use it to protect anything.
hidden = bytes(b ^ 42 for b in b"practice-value")
```

The "key" 42 sits next to the data, and there are only 256 choices anyway. Real code has the same smell when it "encrypts" a setting with a constant from its own repository.

## 2 · Why it matters

- **Base64 in a config file is plain text.** Kubernetes Secret values are base64, so anyone who can read the object can read the secret.
- **The word "encrypted" ends discussions.** If someone says a field is encrypted, ask which algorithm and who holds the key. No key means no encryption.
- **Signed is not secret.** Data in cookies and tokens is readable by its holder, and often by logs and browser extensions.
- **The wrong choice is hard to undo.** Data that was only encoded has been exposed to everyone who saw it.

## 3 · Try it

Fifteen minutes, against your own lab on `127.0.0.1`. Use two terminals.

1. If you don't have the lab yet, make it ([Lesson 0.4](../m00-orientation-and-the-lab/0-4-setting-up-the-lab-and-the-scanners.md)), then start it in the first terminal:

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

3. Read what is inside your cookie, without any key:

```bash
python3 -c "import base64; c=open('jar.txt').read().split()[-1]; p=c.split('.')[0]; print(base64.urlsafe_b64decode(p + '=' * (-len(p) % 4)).decode())"
```

4. Reverse a base64 "protected" password:

```bash
python3 -c "import base64; s=base64.b64encode(b'alice:alice-practice-pw').decode(); print(s); print(base64.b64decode(s).decode())"
```

5. Hash two inputs that differ by one character:

```bash
python3 -c "import hashlib; print(hashlib.sha256(b'ticket 1 closed').hexdigest()); print(hashlib.sha256(b'ticket 2 closed').hexdigest())"
```

6. Do the Python exercise on this page: it reads the data part of a token.

**What you should see:** (2) `{"ok":true,"user":"alice"}`. (3) `{"user":"alice"}`: the cookie's contents, read with no key. (4) Two lines, `YWxpY2U6YWxpY2UtcHJhY3RpY2UtcHc=` and then `alice:alice-practice-pw`. (5) `84e50e47feb14959de2893da8ca945533f580c3e943024c26a7318e8fa02b88f` and `6531df58783bef7d3c689bc0c2999317e379e86f74088c7f21dbacb4a8738e47`. One changed character changes the whole digest. (6) All tests pass.

## 4 · On your service

Read-only first, on the service you chose in [Lesson 0.3](../m00-orientation-and-the-lab/0-3-your-service-and-the-security-record.md).

1. Search your code and configuration for `base64`, `b64`, `encrypt`, `obfuscat` and `xor`. For each hit, write down which of the four operations it really is.
2. Decode one of your own cookies or tokens, from your own test account. List what a holder can read. Do the decoding on your machine, and don't paste real tokens into websites.
3. Find every place where someone calls a hash "anonymised", and ask how large the set of possible inputs is.
4. If something that should be encrypted is only encoded, treat the values as already exposed, and agree with your team how to replace them.

Questions to bring to the team: What do our tokens reveal to their holders? Where do we rely on something being unreadable, and what makes it so?

## 5 · Check yourself

1. Which of the four operations needs a secret key to reverse? **Encryption.**
2. Is base64 a form of protection? **No. It is an encoding with a public rule and no key.**
3. A signed session cookie holds the user's internal notes. What is wrong? **Signing stops changes, not reading, so the holder can see the notes.**
4. Why can a hashed phone number often be recovered? **There are few enough phone numbers to hash them all and compare.**
5. What is the difference between obfuscation and encryption? **Obfuscation only slows a reader; encryption depends on a secret key held apart from the data.**

## 6 · Record note

In section 3 of your [Security record](../../kit/security-record.md), list each place your service encodes, hashes, encrypts or obfuscates sensitive data, and what each one is for. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- RFC 4648, The Base16, Base32, and Base64 Data Encodings: https://www.rfc-editor.org/rfc/rfc4648
- RFC 7617, The 'Basic' HTTP Authentication Scheme: https://www.rfc-editor.org/rfc/rfc7617
- NIST FIPS 180-4, Secure Hash Standard: https://csrc.nist.gov/pubs/fips/180-4/upd1/final
- Python documentation, `base64` and `hashlib`: https://docs.python.org/3/library/

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

Four words get mixed up all the time: encoding, hashing, encryption and obfuscation. Picture a letter. You can write it in Morse code, and anyone with the chart reads it. You can take its fingerprint, to check later that a copy matches. You can lock it in a box that needs a key. Or you can write it backwards, which is only annoying.

Encoding changes the shape of data so it can travel. Base sixty-four is the classic case. The rule to reverse it is public, and there is no key.

Hashing turns any input into a short value of fixed size, called a digest. You can't work backwards from it. It answers one question: is this the same data?

Encryption scrambles data with a key. The method is public. The secrecy is all in the key.

Obfuscation makes something hard to read, with no real key. It slows a reader down, and that's all.

The lesson has a small table to keep. Encoding is reversible by anyone, and it carries bytes through text. Hashing is not reversible, and it detects changes. Encryption is reversible with the key, and it keeps contents secret. Obfuscation is reversible with effort, and it only makes copying a little harder.

Here is why this matters. Basic authentication sends a name and password in base sixty-four. It looks scrambled, and one line of Python turns it back. Only the encrypted connection around it protects it.

Cookies and tokens work similarly. Our lab's session cookie is signed, so the server notices changes, but it is not encrypted. In the lesson you decode your own cookie and read the user name, with no key at all. So never put anything in there that the holder must not see.

Hashes have a trap too. You can't compute backwards, but you can guess forwards. A phone number or a six digit code comes from a small set, so someone can hash every possibility and compare. Hashing an email address does not make it anonymous.

The wrong choice is hard to undo. If something was only encoded, everyone who saw it could read it, so treat those values as exposed and agree with your team how to replace them.

Now try it on your own service. Search for base sixty-four, encrypt and xor. For each hit, say which of the four it really is. When someone tells you a field is encrypted, ask two questions: which algorithm, and who holds the key? If there is no key, there is no encryption. Write what you find in section three of your security record.

</details>
