# Lesson 5.4 · Credential attacks: stuffing, spraying, pass-the-hash and replay

**Covers:** credential stuffing, password spraying, brute force, pass-the-hash and replay, explained for the defender with the signal each leaves and the control that answers it; telling stuffing from spraying in sign-in events; what a sign-in log needs to record. **Does not cover:** how to carry out any of these attacks; password and MFA rules ([Lesson 5.1](5-1-proving-who-you-are-passwords-mfa-and-passkeys.md)); replay on the network ([Lesson 2.6](../m02-networks-and-protocols-for-builders/2-6-network-attacks-spoofing-man-in-the-middle-replay-and-dos.md)); adding rate limits to the lab ([Lesson 6.6](../m06-api-security/6-6-abuse-rate-limits-resource-limits-and-monitoring.md)); writing security logs and alerts ([Module 13](../m13-logging-and-detection/13-1-what-to-log-for-security.md)).

## 1 · The idea

Picture a building with many doors and a guard at each. One thief tries every key on one door. Another tries one very common key on every door. A third found a bunch of keys that fell out of someone's pocket in another town, and tries each on the door with the same name. A guard who only counts failures at their own door notices the first thief and misses the other two.

**Brute force** is many guesses against one account. The signal is a burst of failures on one name. The control is a limit on failed attempts per account, with growing delays, plus long passwords. A hard lockout has a cost: someone can lock other people out on purpose.

**Password spraying** is a few common passwords tried against many accounts. Each account sees one or two failures, under any per-account limit. The signal is visible only across accounts: many different names failing from one source, or a rise in failures overall. The controls are a blocklist, MFA, and counting by source and in total.

**Credential stuffing** is trying username and password pairs leaked from other services. It works because people reuse passwords. The signal is many names, often ones that don't exist at your service, one try each, from many addresses, with an unusual success here and there. The controls are MFA or passkeys, blocking leaked passwords, and limits that don't rely on one address.

Without the passwords, stuffing and spraying can look alike in a log, and you must **never** log passwords to tell them apart. Unknown names are a useful hint, not proof. Treat the label as a first guess that a person confirms. Either way, the line that matters is a **success** from an attacking source: that account is taken over until you act.

**Pass-the-hash** happens inside a network, mostly Windows. The older NTLM sign-in accepts a proof made from the password's **hash** (its stored fingerprint), so someone who steals the hash from a compromised machine can sign in without ever knowing the password. The signal is an NTLM sign-in from a machine where that account doesn't normally work. The controls are to reduce NTLM in favour of Kerberos, give each machine a different local administrator password, never sign in to ordinary machines with domain administrator accounts, and use the operating system's protection for stored credentials.

**Replay** is capturing something that proves identity, such as a signed message, a token or a cookie, and sending it again. The signal is the same token or message twice, or one session used from two places at once. The controls are TLS so it can't be captured on the way, short lifetimes, a one-time value (a **nonce**) or timestamp that the server refuses to accept twice, and tokens bound to the client's key so that a copy is useless.

**What the log must hold.** All four need the same raw material: time, account name, source address, success or failure, and method. Never the password. Look at what the lab writes:

```python
# PLANTED (Lesson 8.5): the log keeps the password
log.info("login attempt name=%s password=%s", name, pw)
```

It records the secret, and it records no result and no source. A failed sign-in leaves no security event at all, which you fix in Lesson 13.1.

These map to entries in MITRE ATT&CK, the catalogue from [Lesson 1.5](../m01-security-concepts/1-5-threats-and-attackers-kill-chain-attandck-and-the-diamond-model.md): T1110 Brute Force, with sub-entries for spraying (T1110.003) and stuffing (T1110.004), and T1550 for using stolen hashes or session material.

| Attack | Signal | First control |
|---|---|---|
| Brute force | failures pile on one account | attempt limit per account |
| Spraying | many accounts, few failures each | blocklist, MFA, counts by source |
| Stuffing | many names, unknown ones too | MFA or passkeys, leaked-password block |
| Pass-the-hash | NTLM sign-in from an odd machine | less NTLM, separate admin accounts |
| Replay | same token twice, or two places | nonce, short lifetime, TLS |

## 2 · Why it matters

- **No bug is needed.** These attacks use your sign-in exactly as designed, so scanners of your code won't find them.
- **One success is a breach.** A thousand failures are noise next to the one that worked.
- **Per-account limits miss the quiet ones.** Spraying is designed to stay under them.
- **Detection depends on logs you write now.** You can't count what you never recorded.

## 3 · Try it

Fifteen minutes on your own lab, under the [rules of engagement](../m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md). You type a handful of wrong passwords by hand on your own test accounts. No attack tool is used.

1. In the first terminal, start the lab:

```bash
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py
```

2. In the second terminal, make one shape of each: three wrong tries on alice, then one each on bob and carol:

```bash
curl -s -o /dev/null -w "%{http_code}\n" -d name=alice -d password=wrong-1 http://127.0.0.1:5050/login
curl -s -o /dev/null -w "%{http_code}\n" -d name=alice -d password=wrong-2 http://127.0.0.1:5050/login
curl -s -o /dev/null -w "%{http_code}\n" -d name=alice -d password=wrong-3 http://127.0.0.1:5050/login
curl -s -o /dev/null -w "%{http_code}\n" -d name=bob -d password=wrong-1 http://127.0.0.1:5050/login
curl -s -o /dev/null -w "%{http_code}\n" -d name=carol -d password=wrong-1 http://127.0.0.1:5050/login
```

3. Read what the application logged:

```bash
tail -n 5 ~/security-practice/helpdesk-lab/helpdesk.log
```

4. Look at the request lines in the first terminal. Then stop the lab.

5. A log that could answer the question would hold source, account and result. Save this sample as `count.py` in `~/security-practice/` and run it:

```python
from collections import Counter

# Sample events: (source address, account, signed in?)
events = [("192.0.2.10", "alice", False)] * 12
events += [("192.0.2.20", f"user{i}", False) for i in range(12)]
events += [("192.0.2.30", "bob", False), ("192.0.2.30", "bob", True)]

for source in sorted({e[0] for e in events}):
    failed = Counter(account for s, account, ok in events if s == source and not ok)
    print(source, "failures:", sum(failed.values()), "accounts:", len(failed), "most on one:", max(failed.values()))
```

```bash
python3 ~/security-practice/count.py
```

6. Do the exercise on this page: turn those counts into a label.

**What you should see:** (2) `401` five times. The lab never slows down or stops you. (3) Five lines like `INFO login attempt name=alice password=wrong-1`: the password is there, the outcome and source are not. (4) Lines like `127.0.0.1 - - [...] "POST /login HTTP/1.1" 401 -`: source and result, but no account name. Neither log alone can tell these shapes apart. (5) `192.0.2.10 failures: 12 accounts: 1 most on one: 12`, then `192.0.2.20 failures: 12 accounts: 12 most on one: 1`, then `192.0.2.30 failures: 1 accounts: 1 most on one: 1`. The first looks like brute force, the second like spraying or stuffing, the third like a typing mistake. (6) The exercise passes when it also lists the accounts that got in.

## 4 · On your service

Read-only. Don't generate failed sign-ins on a shared system without agreement: you may lock people out or wake someone up.

1. Find where sign-ins are logged, both your application's and your identity provider's. Check for the five fields: time, account, source, result, method. Search for passwords or tokens in logs, and treat any find as a leak.
2. Write down the current limits: per account, per source, in total.
3. On Linux hosts, the Linux course shows [where sign-ins are recorded](https://naguipinetta.github.io/linux-course/learn/modules/m14-server-review/14-4-authentication-logs).
4. Ask which accounts still have no second factor, including old mail or API access that skips it.

Questions to bring to the team: Would we notice one failure on each of 500 accounts? Who acts on a success after a burst of failures? Do any of our systems still use NTLM?

## 5 · Check yourself

1. Why does a per-account limit not stop spraying? **Each account sees only one or two failures, so no single account reaches the limit.**
2. What makes credential stuffing work? **People reuse passwords, so pairs leaked elsewhere still sign in.**
3. What does an attacker need for pass-the-hash? **The password's hash from a compromised machine; the password itself is not needed.**
4. Name two controls against replay. **A nonce or timestamp the server accepts once, short lifetimes, TLS, or tokens bound to the client's key.**
5. Which event in an attack burst needs action first? **A successful sign-in from the attacking source: that account is taken over.**

## 6 · Record note

In section 5 of your [Security record](../../kit/security-record.md), write your sign-in limits, which fields your sign-in logs hold, and who looks at them. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- MITRE ATT&CK, T1110 Brute Force: https://attack.mitre.org/techniques/T1110/
- MITRE ATT&CK, T1550.002 Pass the Hash: https://attack.mitre.org/techniques/T1550/002/
- NIST SP 800-63B-4, rate limiting and replay resistance: https://pages.nist.gov/800-63-4/sp800-63b.html (checked 2026-12-22).
- RFC 9449, proof-of-possession for OAuth tokens (DPoP): https://www.rfc-editor.org/rfc/rfc9449

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

One thief tries every key on one door. Another tries one common key on every door. A third tries keys that fell out of someone's pocket elsewhere. A guard watching only one door notices the first and misses the other two.

Brute force is many guesses on one account. Limit attempts per account. But a hard lockout lets someone lock others out on purpose. Spraying is a few common passwords across many accounts, so each account sees almost nothing. You have to count across accounts, and block common passwords. Stuffing uses pairs leaked from other services, because people reuse passwords. It often includes names you've never heard of. Multi-factor sign in, or passkeys, is the strongest answer. From a log alone, stuffing and spraying can look alike, so treat any label as a guess.

Inside Windows networks there's pass the hash: a stolen password fingerprint signs in without the password. Cut back on the old NTLM method and keep administrator accounts off ordinary machines. Give each machine its own local administrator password. Replay is sending a captured proof again. Short lifetimes, one time values and TLS stop it. Tokens tied to the client's own key make a copy useless.

All of these need a good log: time, account, source, result and method. Never the password. A thousand failures are noise next to the one success that worked, and you can't count what you never recorded.

In the lab you type five wrong passwords on your own test accounts. Nothing slows you down. Then you read the logs. The application log keeps the password but not the result or the source. The request log has source and result but no name. Neither can tell you what happened.

So you count sample events instead: twelve failures on one account, twelve accounts with one failure each, and one person who mistyped once. Three different shapes. The exercise turns them into labels, and lists who got in.

Treat the label as a first guess. The success inside a burst is what you act on first. On your service, check the fields, the limits, and who is looking. Don't make failed sign-ins on a shared system without agreement, because you may lock people out. And ask whether you'd notice one failure on each of five hundred accounts.

</details>
