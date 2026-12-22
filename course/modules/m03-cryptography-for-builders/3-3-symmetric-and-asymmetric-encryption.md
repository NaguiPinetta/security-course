# Lesson 3.3 · Symmetric and asymmetric encryption

**Covers:** symmetric encryption and why it must be authenticated (AEAD: AES-GCM and ChaCha20-Poly1305); what a nonce is and why reusing one is serious; asymmetric encryption with RSA and elliptic curves; envelope encryption; where the keys live; trying a real envelope with OpenSSL. **Does not cover:** agreeing a key over a network and signing ([Lesson 3.4](3-4-key-exchange-and-signatures.md)), certificates ([Lesson 3.5](3-5-pki-and-the-certificate-lifecycle.md)), or a managed key service on a cloud (the AWS course, [Lesson 6.3](https://naguipinetta.github.io/aws-course/learn/modules/m06-s3-storage/6-3-versioning-and-encryption), shows a KMS key protecting a storage bucket).

## 1 · The idea

A house key locks and unlocks the same door: everyone who needs to get in needs a copy. A letterbox works differently: anyone can push a letter through the slot, and only the owner can open the box.

**Symmetric encryption** is the house key. One secret key both encrypts and decrypts. It is fast and suits large amounts of data. The hard part is getting the key to the other side, and keeping it.

Modern symmetric encryption should be **AEAD**, authenticated encryption with associated data. It gives two things: the contents are unreadable without the key, and any change to the ciphertext (the encrypted bytes) is detected, so decryption fails instead of returning altered data. **Associated data** is extra context, such as a record ID, that is not encrypted but is protected from change. The two common AEADs are **AES-GCM** and **ChaCha20-Poly1305**. AES is fast where the processor has hardware support for it; ChaCha20 is fast without it. Older modes without authentication, such as AES in CBC mode on its own, let an attacker alter data unnoticed.

**The nonce.** Both AEADs take a **nonce**, a "number used once", along with the key. It is not secret and is usually stored next to the ciphertext. The rule is strict: never encrypt two messages with the same key and the same nonce. In these two ciphers the key and nonce produce a stream of scrambling bytes. Use the pair twice and both messages were scrambled with the same stream, so combining the two ciphertexts reveals how the plaintexts differ, and an attacker may also be able to forge messages. Reuse happens through ordinary bugs: a counter that restarts at zero after a crash, a copied virtual machine, a constant written "for now". With 96-bit random nonces, NIST guidance limits one key to 2^32 encryptions for GCM.

**Asymmetric encryption** is the letterbox. You generate a **key pair**: a **public key** you can give to anyone and a **private key** you keep. What the public key encrypts, only the private key decrypts. The two families you will meet are **RSA**, which works with large numbers (use 3072 bits for new keys), and **elliptic curves**, such as P-256 and X25519, which get similar strength from much shorter keys. Curve keys are mostly used to agree keys and to sign (Lesson 3.4).

Asymmetric operations are slow and handle small inputs. So real systems combine both in **envelope encryption**:

1. Make a new random symmetric **data key**.
2. Encrypt the data with the data key, using an AEAD.
3. Encrypt ("wrap") the data key with the recipient's public key, or ask a key service to wrap it.
4. Store the wrapped key next to the ciphertext. Throw the plain data key away.

To read the data, unwrap the data key, then decrypt. TLS, encrypted backups, email encryption and cloud storage all use this shape in some form. It means you can give a second reader access by wrapping the small key again, without re-encrypting the data.

**Where the key lives is the real question.** Encrypting a column and keeping the key in the same database, or in the repository, protects very little. A **key management service** (KMS) or hardware module keeps the key inside and does the wrapping for you, with permissions and an audit log. Disk and database encryption "at rest" protect against stolen disks and discarded hardware. They do not protect against an attacker who reaches your running application, which reads plain data by design.

## 2 · Why it matters

- **Encryption without authentication surprises people.** Secret is not the same as unchanged.
- **Nonce reuse breaks a strong cipher.** The algorithm can be perfect and the program still leak.
- **Keys are what you manage.** Rotation, access and backups of keys are most of the work, and a lost key means lost data.
- **It answers a narrow threat.** Say which attacker a given encryption stops before you count it as a control.

## 3 · Try it

Fifteen minutes. This is real envelope encryption made by OpenSSL, on a sample file. You need OpenSSL 3 or newer: run `openssl version`. The LibreSSL that ships with macOS is not enough, so this part is optional if you have only that. Still do step 6.

1. Make a folder and a sample note:

```bash
mkdir -p ~/security-practice/crypto
cd ~/security-practice/crypto
printf 'sample customer note: call back on Friday\n' > note.txt
```

2. Make the recipient's RSA key pair, with a certificate that carries the public key:

```bash
openssl req -x509 -newkey rsa:3072 -noenc -keyout recipient-key.pem -out recipient-cert.pem -days 30 -subj "/CN=backup recipient"
```

3. Encrypt. OpenSSL makes a data key, encrypts with AES-256-GCM and wraps the data key with RSA:

```bash
openssl cms -encrypt -binary -aes-256-gcm -in note.txt -outform DER -out note.cms -recip recipient-cert.pem -keyopt rsa_padding_mode:oaep -keyopt rsa_oaep_md:sha256
openssl cms -cmsout -print -inform DER -in note.cms | grep -E "contentType|algorithm:"
```

4. Decrypt with the private key:

```bash
openssl cms -decrypt -binary -inform DER -in note.cms -inkey recipient-key.pem -recip recipient-cert.pem
```

5. Flip one bit near the end of the file, then try again:

```bash
python3 -c "b=bytearray(open('note.cms','rb').read()); b[-30]^=1; open('note-tampered.cms','wb').write(bytes(b))"
openssl cms -decrypt -binary -inform DER -in note-tampered.cms -inkey recipient-key.pem -recip recipient-cert.pem -out out.txt
```

6. Do the Python exercise on this page: find reused nonces in a list of stored records.

**What you should see:** (1) No output. (2) Progress characters while the key is generated. (3) Lines naming `id-smime-ct-authEnvelopedData` (the envelope), `rsaesOaep` (the wrapped key) and `aes-256-gcm` (the data). (4) `sample customer note: call back on Friday`. (5) The first command prints nothing; the second ends with `Error decrypting CMS structure` and a line mentioning `bad decrypt`. The change was detected. (6) All tests pass. The key in this folder is for practice only; don't reuse it.

## 4 · On your service

Read-only first.

1. List what your service encrypts itself, and what the platform encrypts for you (disks, database, object storage, TLS).
2. For your own encryption code, check: is the mode an AEAD? Where does the nonce come from? Can it repeat after a restart?
3. For each key, write where it is stored, who can use it, and how it would be rotated. Don't write the key.
4. Agree with your team before changing keys or re-encrypting data.

Questions to bring to the team: Which attacker does each encryption stop? What happens if we lose a key? Who is told when a key is used?

## 5 · Check yourself

1. What does AEAD add to plain encryption? **It detects any change to the ciphertext and associated data.**
2. Is a nonce secret? **No, but it must not repeat with the same key.**
3. Why use envelope encryption instead of RSA on the whole file? **RSA is slow and handles only small inputs, so it wraps a data key that encrypts the file.**
4. Which key do you hand out in asymmetric encryption? **The public key.**
5. Does database encryption at rest stop SQL injection from reading data? **No. The database decrypts for the running application.**

## 6 · Record note

In section 3 of your [Security record](../../kit/security-record.md), write each encryption in use: what it protects, the algorithm, where the key lives and who can use it. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- NIST SP 800-38D, Galois/Counter Mode (GCM): https://csrc.nist.gov/pubs/sp/800/38/d/final
- RFC 8439, ChaCha20 and Poly1305: https://www.rfc-editor.org/rfc/rfc8439
- RFC 5083 and RFC 5084, CMS authenticated-enveloped data with AES-GCM: https://www.rfc-editor.org/rfc/rfc5083
- OWASP Cryptographic Storage Cheat Sheet: https://cheatsheetseries.owasp.org/
- OpenSSL 4.1.0 was used for the commands (2026-12-22).

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A house key locks and unlocks the same door. A letterbox is different: anyone can push a letter in, and only the owner can open it. Those are the two kinds of encryption.

Symmetric encryption is the house key. One secret key encrypts and decrypts. It is fast, and the hard part is sharing and keeping that key. Use an authenticated kind, such as AES G C M or ChaCha twenty with Poly thirteen oh five. It hides the contents, and it detects any change.

These need a nonce, a number used once. It isn't secret, but it must never repeat with the same key. If it does, the two messages were scrambled the same way, and comparing them reveals how they differ. It can also let someone forge messages. It happens through ordinary bugs, like a counter that restarts after a crash.

Asymmetric encryption is the letterbox. You have a public key to give away and a private key to keep. RSA and elliptic curves are the two families. These operations are slow and handle small inputs.

So real systems combine them in envelope encryption. Make a random data key. Encrypt the data with it. Then encrypt that small key with the recipient's public key, and store the two together. In the lesson you do exactly this with OpenSSL, flip one bit, and watch decryption refuse.

Envelope encryption has a useful side effect. To give a second reader access, you wrap the small key again, without encrypting the data again. TLS, encrypted backups and cloud storage all use this shape in some form.

The harder question is where the key lives. A key kept beside the data protects very little. A key management service keeps the key inside, with permissions and a log. And encryption at rest protects against a stolen disk, not against someone who gets into your running application.

Two warnings. Secret is not the same as unchanged, so encryption without authentication surprises people. And keys are what you actually manage: rotation, access and backups are most of the work, and a lost key means lost data.

On your service, list what is encrypted, check the mode and the nonce, and write where each key lives and who can use it. Never write the key itself. That goes in section three of your security record.

</details>
