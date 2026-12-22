# Lesson 9.4 · Rotation and revocation

**Covers:** the difference between rotating and revoking; an overlap window with two valid keys; the order of the steps; planned and emergency rotation; owners and rotation periods; testing a rotation; trying the overlap in a few lines of Python; writing your rotation policy as a file. **Does not cover:** rotating a password on a Kubernetes service while requests keep flowing (the Running services in production course, [Lesson 12.5](https://naguipinetta.github.io/production-course/learn/modules/m12-secrets/12-5-rotation-and-the-leaked-secret-drill)), rotating signing keys for tokens ([Lesson 6.2](../m06-api-security/6-2-authentication-and-jwt-validation.md)) or running the whole leak response ([Lesson 9.5](9-5-a-leaked-secret-drill.md)).

## 1 · The idea

When a shop changes its door lock, there is a morning when some staff still hold only the old key. You can let the door take both keys for that morning, or you can lock people out. Software has the same choice.

**Rotation** means replacing a secret with a new one. **Revocation** means making a value stop working, at the system that accepts it. Rotation without revocation leaves two working secrets. Revocation without rotation leaves a service that cannot sign in.

A secret has two sides. The **sender** presents it (your service calling a mail provider). The **acceptor** checks it (the provider, a database, your own code checking a signature). You rarely change both in the same instant: servers restart one by one, and jobs are queued.

So the safe pattern is an **overlap window**: a period in which the acceptor takes both the old and the new value. The order is:

1. Make the new value. Keep the old one.
2. Teach every **acceptor** to take both.
3. Move every **sender** to the new value.
4. Check that nothing uses the old one any more.
5. **Revoke** the old value, and test that it is refused.

For a signing key, each message can carry a **key ID**, an identifier that says which key signed it, so the acceptor picks the right one. For a database password, many teams keep two accounts and switch between them.

Some systems allow only one value at a time. Then there is no window: plan a short interruption, or put something in front that can hold two.

**Planned and emergency.** A planned rotation can take days, and step 4 can be patient. After a leak, the old value is the danger, so revocation moves to the front, even if that breaks something. How much it may break is a decision to make before the day.

**Owners and periods.** Each secret needs one named owner who can make the new value and switch off the old one. A **rotation period** says how often it changes when nothing has happened. The period is your team's choice: shorter limits how long an unnoticed copy works, and costs more work and more chances to break something. A rotation that is automatic and tested can be short. A manual one that nobody has tried is a risk whatever the number says.

**Testing it.** A rotation is tested when you have run it, seen requests keep succeeding during the window, and seen the old value refused afterwards. The last part is the one people skip.

**The policy as a file.** Keep the list of secrets next to the code, without any values:

```yaml
secrets:
  - name: mail API key
    kind: API key
    owner: alice
    store: cloud secret manager
    rotate_days: 90
    revoke: delete the old key in the mail provider's console
    used_by: [helpdesk api, nightly digest job]
```

`used_by` is the line that prevents outages. A rotation that forgets one user of the secret breaks it at step 5.

## 2 · Why it matters

- **An old key that still works is still a key.** The leak is over only when the value is refused.
- **The first rotation should not happen during an incident.** Calm runs find the missing permission and the forgotten job.
- **Order prevents outages.** Acceptors first, senders second, revocation last.
- **Rotation has a price.** It takes time and can fail, which is why periods are a decision and not a slogan.

## 3 · Try it

Twenty-five minutes. No lab needed: the script signs a sample message with random keys that exist only while it runs.

1. Make a folder and write the script:

```bash
mkdir -p ~/security-practice/rotation
cd ~/security-practice/rotation
cat > overlap.py <<'PY'
import hashlib, hmac, secrets

def sign(message, key):
    return hmac.new(key, message, hashlib.sha256).hexdigest()

def accepts(message, signature, accepted):
    return any(hmac.compare_digest(sign(message, k), signature) for k in accepted)

old, new = secrets.token_bytes(32), secrets.token_bytes(32)
message = b"ticket 7 closed"
queued = sign(message, old)  # signed before the rotation, not delivered yet

stages = [("1 before", old, [old]), ("2 accept both", old, [old, new]),
          ("3 sign with new", new, [old, new]), ("4 old revoked", new, [new])]
for name, signing_key, accepted in stages:
    fresh = accepts(message, sign(message, signing_key), accepted)
    print(f"{name:16} fresh: {fresh!s:6} queued: {accepts(message, queued, accepted)}")

print("sender moved first:", accepts(message, sign(message, new), [old]))
PY
```

2. Run it:

```bash
python3 overlap.py
```

3. Read the last line of output. It shows the sender moving to the new key before the acceptor knows it.
4. Do the exercise after the steps: an acceptor that knows which key signed, and stops taking a retired one.
5. Write `secrets.yaml` for `helpdesk-lab`: its session key, the mail key from `secrets-lab` and the token from `notify.py`. Give each an owner, a store, a period, a revoke step and `used_by`. Paste it into the check card.

**What you should see:** (2) Four stages: `fresh: True` in all of them, and `queued: True` in stages 1 to 3, then `queued: False` in stage 4. Then `sender moved first: False`. (3) That `False` is the outage you avoid by teaching acceptors first. Stage 4 shows the cost of revoking: anything still signed with the old key is refused, so step 4 of the order comes before it. (4) All tests pass. (5) The card reports no errors.

## 4 · On your service

Read-only first: this is planning.

1. Pick one secret. Write its acceptors, its senders and its `used_by` list.
2. Does the acceptor take two values at once? Check the provider's or database's documentation, not your memory.
3. Write the five steps for that secret, with the command or screen for each and who has permission to run it.
4. Start your own policy from the kit's [ready file](../../kit/secrets-rotation-policy.md).

Run a real rotation only after agreeing it with your team, with a way back and someone watching errors. Questions to bring to the team: Which secret has no owner? Which one could we not revoke within an hour?

## 5 · Check yourself

1. What is the difference between rotating and revoking? **Rotating introduces a new value; revoking makes the old one stop working.**
2. In an overlap window, who changes first? **The acceptors, so that they take both values before any sender uses the new one.**
3. Why check for use before revoking? **A forgotten sender or queued job would break when the old value is refused.**
4. What changes after a leak? **Revocation moves to the front, even at the cost of an interruption.**
5. When is a rotation tested? **When it has been run, requests kept succeeding and the old value was then refused.**

## 6 · Record note

In section 9 of your [Security record](../../kit/security-record.md), add for each secret its owner, rotation period and revoke step, and the date of the last real rotation (or "never"). Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- NIST SP 800-57 Part 1 Rev. 5, Recommendation for Key Management: https://csrc.nist.gov/pubs/sp/800/57/pt1/r5/final
- OWASP Cheat Sheet Series, Secrets Management and Key Management: https://cheatsheetseries.owasp.org/
- Python documentation, `hmac`: https://docs.python.org/3/library/hmac.html

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

When a shop changes its lock, some staff still hold only the old key. Either the door takes both for a morning, or people are locked out.

Rotation means replacing a secret with a new one. Revocation means the old value stops working, at the system that accepts it. You need both.

A secret has a sender, who presents it, and an acceptor, who checks it. They rarely change at the same instant. So you use an overlap window, where the acceptor takes old and new.

The order is five steps. Make the new value and keep the old. Teach every acceptor to take both. Move every sender to the new one. Check that nothing uses the old one. Then revoke it, and test that it is refused.

In the lesson, a short script runs those stages with random keys. A message signed before the rotation is still accepted while both keys are valid, and refused once the old key is revoked. Then it moves the sender first, before the acceptor knows the new key, and the message is rejected. That is the outage that the order prevents.

Some systems allow only one value at a time. Then there is no window, and you plan a short interruption, or put something in front that can hold two. A signing key can also send a key I D with each message, so the acceptor picks the right one, and the exercise asks you to write that check.

After a leak, the order changes. The old value is the danger, so you revoke first, even if something breaks. Decide before that day how much may break.

Each secret needs one owner and a rotation period. The period is your team's choice. Shorter limits how long an unnoticed copy works, and costs more work.

Write the policy as a file next to the code: name, kind, owner, store, period, how to revoke, and what uses it. Never a value. The list of users is the part that prevents outages, because a forgotten job breaks on revocation day. In the lesson you write this file for the lab's three secrets and check it in the card.

A rotation is tested when you have run it, watched requests keep succeeding, and then watched the old value fail. Run a real one only after your team has agreed, with a way back.

</details>
