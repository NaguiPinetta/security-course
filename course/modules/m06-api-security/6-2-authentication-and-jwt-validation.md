# Lesson 6.2 · Authentication and JWT validation

**Covers:** what a server has to verify before it trusts a token: the signature, with an algorithm the server chooses, the expiry, the issuer and the audience; two faults in the lab's verifier, the fix and the tests that keep it fixed. **Does not cover:** what a JWT is for and how it is built (the API Design course, [Lesson 6.2](https://naguipinetta.github.io/api-design-course/learn/modules/m06-authentication/6-2-tokens-and-jwt)); how a client gets a token (the same course, [Lesson 6.3](https://naguipinetta.github.io/api-design-course/learn/modules/m06-authentication/6-3-oauth-2-0)); sessions and passwords ([Module 5](../m05-identity-and-access/README.md)).

## 1 · The idea

A theatre usher checks a ticket. They check that it was printed by this theatre, that it is for this show, and that the date is today. A real ticket for last week's show gets you nowhere. Neither does a slip of paper that says "no need to check me".

A **JWT** (JSON Web Token) is a signed note with three parts joined by dots: a **header** (how it was signed), a **payload** of **claims** (statements such as who it is for and when it expires) and a **signature**. A JWT is encoded, not encrypted: anyone holding it can read the header and payload, and anyone can write new ones. Only the signature check makes them trustworthy.

Here is the end of `verify()` in the lab's `tokens.py`:

```python
    # PLANTED (Lesson 6.2): the token's own header chooses the algorithm, and "none" is accepted
    if header.get("alg") != "none":
        if not hmac.compare_digest(signature.encode(), _sign(head + "." + body, key).encode()):
            return None
    # PLANTED (Lesson 6.2): exp, iss and aud are never checked
    return claims
```

**Fault one: the token chooses the check.** `alg` comes from the header, and the sender writes the header. A sender who writes `"alg": "none"` and leaves the signature empty skips the check completely, and can claim to be any user. The rule is that the server decides which algorithms it accepts, from its own settings, and refuses everything else.

A related mistake appears in services that use public keys. If a verifier lets the token pick `HS256` (a shared secret) where it expected `RS256` (a public and private key pair), some libraries or home-made code use the public key, which is not secret, as the shared secret. One algorithm family per key closes it.

**Fault two: the claims are decoration.** A correct signature proves that the holder of the key made this note. It does not prove the note is still valid, or meant for you:

- **`exp`** is the expiry time, in seconds. Without the check, a token copied from a log works for ever. A token with no `exp` must be refused too.
- **`iss`** is the issuer: who made the token. It must be the one you trust.
- **`aud`** is the audience: which service the token is for. Without the check, a token made for another service that shares the key or the issuer is accepted here.

**The fix** replaces those lines:

```python
    if not isinstance(header, dict) or header.get("alg") != "HS256":
        return None
    if not hmac.compare_digest(signature.encode(), _sign(head + "." + body, key).encode()):
        return None
    if claims.get("iss") != ISSUER or claims.get("aud") != AUDIENCE:
        return None
    if not isinstance(claims.get("exp"), (int, float)) or claims["exp"] <= time.time():
        return None
    return claims
```

The lab writes this by hand so you can see it. In your service, use a maintained library and give it explicit settings. In Python's PyJWT that looks like this:

```python
claims = jwt.decode(token, key, algorithms=["HS256"], issuer="helpdesk-lab",
                    audience="helpdesk-api", options={"require": ["exp", "iss", "aud"]})
```

Write the rules down as settings, separate from the code, so a reviewer can see them at a glance: the algorithms, the issuer, the audience, the required claims, the longest lifetime and where the key comes from.

**What this does not do.** A verified token is still a **bearer** token: whoever holds it can use it until it expires. Keep lifetimes short (the lab uses 900 seconds), send tokens only over TLS, keep them out of URLs and logs, and use a long random key. Verification also says nothing about what the user may do. That is [Lesson 6.3](6-3-access-control-object-function-and-field-level.md).

## 2 · Why it matters

- **One accepted forgery is every account.** If the verifier takes unsigned tokens, anyone who can reach the API can name any user.
- **The bug passes normal tests.** Real tokens verify correctly. Only a test with a bad token shows the gap.
- **The fix is a few lines.** RFC 8725, the best current practice for JWTs, asks for exactly this: verify the algorithm, and validate the issuer and audience.

## 3 · Try it

Twenty minutes, against your own lab on `127.0.0.1`, under the [rules of engagement](../m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md). The unsigned token you make here works only because your own lab has the bug.

1. Start the lab in the first terminal:

```bash
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py
```

2. In the second terminal, get a real token for alice, keep it in a variable and use it:

```bash
cd ~/security-practice/helpdesk-lab
TOKEN=$(curl -s -H "Content-Type: application/json" -d '{"name":"alice","password":"alice-practice-pw"}' http://127.0.0.1:5050/api/token | .venv/bin/python -c 'import json,sys; print(json.load(sys.stdin)["token"])')
curl -s -H "Authorization: Bearer $TOKEN" http://127.0.0.1:5050/api/whoami
```

3. Make an unsigned token that claims to be carol, and send it:

```bash
FORGED=$(.venv/bin/python -c 'import json, tokens; print(".".join(tokens._b64(json.dumps(p).encode()) for p in ({"alg": "none"}, {"sub": "carol"})) + ".")')
curl -s -H "Authorization: Bearer $FORGED" http://127.0.0.1:5050/api/whoami
```

4. Ask `verify()` directly about a token issued in 1970 (`now=0`):

```bash
.venv/bin/python -c 'import tokens; print(tokens.verify(tokens.issue("alice", "test-key", now=0), "test-key"))'
```

5. Fix it. In `tokens.py`, replace the last lines of `verify()`, from the first `PLANTED` comment to `return claims`, with the fixed block from section 1.

6. Stop the lab (Ctrl+C), start it again, and repeat the `curl` of step 3 and the command of step 4.

7. Check your work, then commit:

```bash
node ~/security-course/practice/check.mjs 6.2
git commit -am "Verify JWTs: fixed algorithm, expiry, issuer and audience"
```

**What you should see:** (2) `{"user":"alice"}`. (3) `{"user":"carol"}`: no password, no key, and the server believes you. (4) The claims are printed, `'iat': 0, 'exp': 900` among them, so a long-expired token passes. (6) `{"error":"invalid token"}`, then `None`. (7) Six ✓ lines and `6 of 6 checks pass.` The checker starts its own copy of your lab and sends tokens that are unsigned, expired, without expiry, for another audience and from another issuer. Then one file changed. Restarting the lab makes a new signing key, so your old `TOKEN` no longer works.

## 4 · On your service

Read-only first.

1. Find every place that reads a token: the API, the gateway, background workers, internal services. Note the library and the settings at each.
2. For each, answer: which algorithms are allowed, and where is that set? Are `exp`, `iss` and `aud` checked? Is any call a "decode" that does not verify?
3. In a test copy, add tests that send an unsigned token, an expired one and one for another audience, and expect 401.
4. Before changing a shared verifier, agree with your team first: a stricter check can reject callers that send the wrong audience today.

Questions to bring to the team: How long do our tokens live? How would we stop accepting a stolen one before it expires? Who can rotate the signing key, and have they tried?

## 5 · Check yourself

1. Who should decide which algorithm verifies a token? **The server, from its own settings. The header is written by the sender.**
2. The signature is correct but `aud` names another service. What do you do? **Refuse it.**
3. Why refuse a token with no `exp`? **It would never expire.**
4. Is a JWT's payload secret? **No. It is only encoded; anyone holding the token can read it.**
5. Does verification make a stolen token useless? **No. A bearer token works for whoever holds it until it expires.**

## 6 · Record note

In section 6 of your [Security record](../../kit/security-record.md), write for each service that reads tokens: the allowed algorithms, whether expiry, issuer and audience are checked, the token lifetime and the test that proves a bad token is refused. Mark each entry decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- RFC 7519, JSON Web Token: https://www.rfc-editor.org/rfc/rfc7519
- RFC 8725, JSON Web Token Best Current Practices: https://www.rfc-editor.org/rfc/rfc8725. A revision is with the RFC Editor (checked 2026-12-22): https://datatracker.ietf.org/doc/draft-ietf-oauth-rfc8725bis/
- MITRE CWE-347, Improper Verification of Cryptographic Signature: https://cwe.mitre.org/data/definitions/347.html
- PyJWT documentation: https://pyjwt.readthedocs.io/

All text, code and examples in this lesson are original. roadmap.sh (API Security Best Practices) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A theatre usher checks that your ticket was printed by this theatre, is for this show and is dated today. A real ticket for last week's show gets you nowhere. Neither does a slip of paper saying no need to check me.

A JSON Web Token is a signed note in three parts: a header that says how it was signed, a payload of claims, and a signature. It is encoded, not encrypted. Anyone can read it, and anyone can write a new one. Only the signature check makes it trustworthy.

Our lab's verifier has two faults. First, the token chooses the check. The server reads the algorithm from the header, and the sender writes the header. Write "none", leave the signature empty, and the check is skipped. You can claim to be anyone. The server must decide which algorithms it accepts, and refuse the rest.

Second, the claims are never checked. A correct signature only proves who made the note. It doesn't prove the note is still valid, or meant for you. So check the expiry, and refuse a token that has none. Check the issuer, who made it. And check the audience, which service it is for.

The fix is a few lines: require the one algorithm, verify the signature, compare issuer and audience, and reject anything expired. In your own service, use a maintained library with those settings written out, where a reviewer can see them.

A verified token is still a bearer token: whoever holds it can use it until it expires. So keep lifetimes short, keep tokens out of logs, and use a long random key.

Now try it on your own lab. Get a real token for alice and use it. Then build an unsigned token that says carol. The lab answers, carol. No password, no key. Next, ask the verifier about a token issued in nineteen seventy. It accepts that too. Apply the fix, restart, and send the same things again. The forged token gets invalid token, and the old one gets nothing. The checker then sends unsigned, expired, wrong audience and wrong issuer tokens. Six checks should pass.

On your service, find every place that reads a token, including workers and internal services. Ask which algorithms are allowed, and whether expiry, issuer and audience are checked. Add tests that send bad tokens and expect a four oh one. Agree with your team before tightening a shared verifier, because some callers may be sending the wrong audience today. Then write the answers in section six of your security record.

</details>
