# Lesson 3.4 · Key exchange and signatures

**Covers:** how two sides agree a key over an open network (ECDHE) and what forward secrecy gives; why a key exchange needs authentication; digital signatures compared with message authentication codes; verifying a webhook signature in constant time; post-quantum key exchange in two sentences. **Does not cover:** certificates, which tie a public key to a name ([Lesson 3.5](3-5-pki-and-the-certificate-lifecycle.md)), replay as a network attack ([Lesson 2.6](../m02-networks-and-protocols-for-builders/2-6-network-attacks-spoofing-man-in-the-middle-replay-and-dos.md)), webhook delivery and retries (the API Design course, [Lesson 9.3](https://naguipinetta.github.io/api-design-course/learn/modules/m09-real-time-and-async/9-3-webhooks-and-polling)), or SSH keys and host keys (the Linux course, [Lesson 13.8](https://naguipinetta.github.io/linux-course/learn/modules/m13-networking/13-8-ssh)).

## 1 · The idea

Two people shouting across a crowded room want to end up with a password that nobody else in the room knows. It sounds impossible. **Key exchange** does it with arithmetic.

Each side makes a key pair and sends only the public half. Each then combines its own private key with the other's public key. Both arrive at the same **shared secret**. A listener sees both public keys and can't compute it. This is **Diffie-Hellman**; done on elliptic curves it is **ECDH**.

The extra E in **ECDHE** means **ephemeral**: a fresh pair for each connection, thrown away afterwards. That gives **forward secrecy**: if the server's long-term private key is stolen next year, traffic recorded today still can't be decrypted with it. TLS 1.3 uses ephemeral exchange for its ordinary handshakes ([Lesson 2.3](../m02-networks-and-protocols-for-builders/2-3-tls-what-it-guarantees-and-what-it-does-not.md)).

Exchange alone does not say **who** you agreed the secret with. Someone in the middle can do one exchange with you and another with the server. So the server also proves its identity with a signature.

**A digital signature** is made with a private key and checked with the matching public key. A good signature shows that the holder of the private key signed exactly these bytes. Anyone can verify, and nobody who only has the public key can sign. Common ones are Ed25519, ECDSA and RSA-PSS. Signatures protect software releases, tokens, certificates and commits.

**A message authentication code** (MAC) answers a similar question with one shared secret. **HMAC** builds a MAC from a hash function. Both sides hold the same key, so either could have made the code: it shows the message came from someone who has the key, not which of the two.

| | HMAC | Digital signature |
|---|---|---|
| Keys | One shared secret | Private to sign, public to verify |
| Who can create it | Every holder of the secret | Only the private key holder |
| Proves to a third party who sent it | No | Yes, as far as the key was kept private |
| Typical use | Webhooks, cookies, internal APIs | Releases, certificates, tokens read by many services |

Neither one hides the message.

**Webhooks** are the everyday case. Another service calls your URL to say something happened. Anyone who finds the URL can call it too, so the sender signs each request with a shared secret, often as HMAC-SHA256 over a timestamp and the raw body. Your handler must:

1. Compute the HMAC over the **raw bytes received**, before parsing. Re-serialised JSON may differ by a space and fail.
2. Compare with `hmac.compare_digest`, which does not stop at the first different character. A plain `==` can, and the time taken hints at how much matched.
3. Refuse old timestamps, so a captured request can't be replayed next week. The timestamp must be inside the signed data, or an attacker just changes it.

A real service also records delivery IDs it has seen, because a replay inside the time window still passes.

**Post-quantum, in two sentences.** A large enough quantum computer would break RSA and elliptic-curve exchange and signatures; none that can do so is publicly known today, but traffic recorded now could be decrypted later. NIST standardised a replacement key exchange mechanism, ML-KEM, as FIPS 203 in 2024, and TLS 1.3 has hybrid groups such as X25519MLKEM768 (RFC 10024) that combine it with a classical exchange, so an attacker would have to break both.

## 2 · Why it matters

- **An unverified webhook is a public write API.** Anyone can tell your service that an order was paid.
- **The details break it.** Parsing before verifying, `==` instead of a constant-time compare, or no timestamp each leave a gap.
- **Shared secrets spread.** Each receiver that can verify an HMAC can also forge it. Use one secret per sender and receiver, or signatures.
- **Forward secrecy limits a key theft.** Old traffic stays closed.

## 3 · Try it

Twenty minutes with OpenSSL 3 or newer (`openssl version`). macOS's LibreSSL lacks these algorithms, so steps 1 to 3 are optional there. Do step 4 either way.

1. Two sides exchange keys. Each derives from its own private key and the other's public key:

```bash
mkdir -p ~/security-practice/crypto
cd ~/security-practice/crypto
openssl genpkey -algorithm X25519 -out alice.pem
openssl genpkey -algorithm X25519 -out bob.pem
openssl pkey -in alice.pem -pubout -out alice-pub.pem
openssl pkey -in bob.pem -pubout -out bob-pub.pem
openssl pkeyutl -derive -inkey alice.pem -peerkey bob-pub.pem | openssl sha256
openssl pkeyutl -derive -inkey bob.pem -peerkey alice-pub.pem | openssl sha256
```

2. Sign a release note and verify it:

```bash
openssl genpkey -algorithm ED25519 -out signer.pem
openssl pkey -in signer.pem -pubout -out signer-pub.pem
printf 'release 1.4.0 of sample-service\n' > release.txt
openssl pkeyutl -sign -inkey signer.pem -rawin -in release.txt -out release.sig
openssl pkeyutl -verify -pubin -inkey signer-pub.pem -rawin -in release.txt -sigfile release.sig
```

3. Verify the same signature against a changed file:

```bash
printf 'release 1.4.1 of sample-service\n' > changed.txt
openssl pkeyutl -verify -pubin -inkey signer-pub.pem -rawin -in changed.txt -sigfile release.sig
```

4. Do the Python exercise on this page: verify a webhook signature.

**What you should see:** (1) The last two commands print the same line, `SHA2-256(stdin)=` and 64 hex characters. Your value differs on each new pair of keys, and the two lines always match each other. (2) `Signature Verified Successfully`. (3) `Signature Verification Failure`, after an error line. One changed character was enough. (4) All tests pass.

## 4 · On your service

Read-only first.

1. List every incoming webhook and callback. For each: is the signature checked, over the raw body, with a constant-time compare and a time limit?
2. List what your service signs or verifies, and with which algorithm. For tokens, see [Lesson 6.2](../m06-api-security/6-2-authentication-and-jwt-validation.md).
3. Check where each shared secret is stored and who else holds it.
4. To test a handler, send it a changed body in your own test environment, never to someone else's system.

Questions to bring to the team: Which endpoints trust a caller only because they know the URL? How would we rotate a webhook secret without losing deliveries?

## 5 · Check yourself

1. What does ephemeral key exchange protect against? **Later theft of the long-term key being used to read recorded traffic.**
2. Why does a key exchange need a signature or certificate? **Without one, someone in the middle can exchange keys with each side.**
3. Who can create a valid HMAC? **Anyone who holds the shared secret.**
4. Why put the timestamp inside the signed data? **So nobody can change it to make an old request look new.**
5. Why compare with `hmac.compare_digest`? **Its timing does not reveal how much of the signature matched.**

## 6 · Record note

In section 3 of your [Security record](../../kit/security-record.md), list each webhook or signature your service checks, the algorithm, and whether it has a time limit. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- RFC 8446, TLS 1.3: https://www.rfc-editor.org/rfc/rfc8446
- RFC 7748, X25519: https://www.rfc-editor.org/rfc/rfc7748
- RFC 8032, Ed25519: https://www.rfc-editor.org/rfc/rfc8032
- RFC 2104, HMAC: https://www.rfc-editor.org/rfc/rfc2104
- NIST FIPS 203, ML-KEM, published 2024-08-13: https://csrc.nist.gov/pubs/fips/203/final
- RFC 10024, hybrid ECDHE-MLKEM key agreement for TLS 1.3 (checked 2026-12-22): https://www.rfc-editor.org/rfc/rfc10024

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

Two people shout across a crowded room and end up with a secret nobody else knows. Key exchange does that. Each side sends a public key and keeps a private one. Combining its own private key with the other's public key, both get the same result. A listener can't.

The short name E C D H E means elliptic curve Diffie-Hellman with fresh keys for each connection. That gives forward secrecy: a server key stolen next year does not open traffic recorded today. But exchange alone doesn't say who you're talking to, so the server also signs.

A digital signature is made with a private key and checked with a public one. A message authentication code, such as H mac, uses one shared secret. So anyone who can check it can also create it. Neither one hides the message.

Webhooks are where you meet this. Another service calls your address to say something happened, and anyone who finds the address can call too. So check the signature. Compute it over the raw bytes you received, before parsing. Compare in constant time, not with a plain equals sign. And refuse old timestamps, with the timestamp inside what was signed. A real service also remembers delivery numbers, to stop quick replays.

A word on quantum computers. A large enough one would break today's RSA and elliptic curve methods, and recorded traffic could be read later. The new standard is called M L K E M, FIPS two hundred and three, and TLS can combine it with the classical exchange, so an attacker would have to break both.

Shared secrets have a cost. Every receiver that can verify an H mac can also forge one, so use one secret per sender and receiver, or use signatures. Signatures protect software releases, tokens and certificates, where many people need to check and only one may create.

In the lesson you do both with OpenSSL. Two key pairs arrive at the same secret, a signature verifies, and after one changed character, it fails.

On your service, list every incoming webhook. For each one, ask whether the signature is checked over the raw body, in constant time, with a time limit. Test only in your own environment. Then record it in section three.

</details>
