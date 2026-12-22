# Lesson 5.2 · Single sign-on and directories: SSO, LDAP, Kerberos and RADIUS

**Covers:** what single sign-on is and what a builder gains from it; SAML, OpenID Connect, LDAP, Kerberos and RADIUS, one paragraph each with what you must get right; the checks on a signed sign-in statement (issuer, audience, time); offboarding as the main security gain, and what single sign-on does not switch off. **Does not cover:** OpenID Connect in detail (the API Design course, [Lesson 6.4](https://naguipinetta.github.io/api-design-course/learn/modules/m06-authentication/6-4-openid-connect)) or the OAuth flows under it (its [Lesson 6.3](https://naguipinetta.github.io/api-design-course/learn/modules/m06-authentication/6-3-oauth-2-0)); passwords and MFA ([Lesson 5.1](5-1-proving-who-you-are-passwords-mfa-and-passkeys.md)); validating your own API tokens ([Lesson 6.2](../m06-api-security/6-2-authentication-and-jwt-validation.md)).

## 1 · The idea

A conference gives you one badge at the front desk. Each room checks the badge instead of asking for your passport again. The desk did the hard check once, and the rooms trust the desk. They should still look at the badge: is it from this conference, is it for this room, is it for today?

**Single sign-on (SSO)** is that arrangement. One service, the **identity provider (IdP)**, signs the person in. Your application, the **service provider** or **relying party**, accepts the provider's signed statement instead of holding its own password. A **directory** is the database of people and groups that usually sits behind the provider.

**SAML 2.0** is the older web standard, common in company software. The provider sends an XML document called an **assertion**, signed, through the user's browser to your service. A builder must use a maintained library, check the signature against the provider's known key, check the audience and the time window, and refuse an assertion seen before. Hand-written XML signature checking is a classic source of bypasses.

**OpenID Connect (OIDC)** is the newer standard, built on OAuth 2.0, using JSON. The provider returns an **ID token**, a signed statement about the sign-in, which your server validates: signature, issuer, audience, expiry. Don't use the access token as proof of who the person is. The API Design course's lesson covers the parts.

**LDAP** is a protocol for reading and changing a directory, such as looking up a user or their groups. Some applications also check passwords with it, by trying to **bind** (sign in to the directory) as that user. Three things to get right: use an encrypted connection (LDAPS or StartTLS); refuse an empty password before binding, because some servers treat a name with an empty password as an anonymous bind that succeeds; and escape user text that goes into a search filter, or you have LDAP injection, a cousin of the problem in [Lesson 7.3](../m07-secure-coding-injection-and-the-browser/7-3-command-injection-and-other-interpreters.md).

**Kerberos** is how Windows domains and many Unix estates sign people in on a network. A trusted server, the **key distribution centre**, gives you a **ticket-granting ticket** when you sign in. You exchange it for a **service ticket** for each service, and the service checks the ticket without ever seeing your password. Tickets expire, and clocks must agree. A builder mostly needs two habits: give service accounts long random passwords or managed ones, because a service ticket can be attacked offline to guess a weak one; and protect the machines where tickets sit in memory.

**RADIUS** is the protocol behind much of company Wi-Fi and VPN sign-in: the access point or VPN server asks a central server whether to let someone in. It is old, usually runs over UDP, and relies on a shared secret. A 2024 weakness called Blast-RADIUS showed that replies could be forged on the path. Patch both ends, require the Message-Authenticator attribute, or carry RADIUS inside TLS.

**The checks.** A valid signature only says who wrote the statement. It does not say the statement is for you, or for now. So after the library verifies the signature, check three things:

- **Issuer:** exactly the provider you configured.
- **Audience:** your application. A statement made for the wiki must not open the help desk.
- **Time:** not expired, not from the future, with a small allowance for clock drift.

**Offboarding is the real gain.** With one provider, disabling one account on the last day stops new sign-ins everywhere that uses it. That is worth more than the saved typing. It has holes, and a builder must close them: sessions already open in your application stay open until they end; **local accounts** created before SSO still accept passwords; API keys and tokens the person made keep working. **Provisioning** with a standard called SCIM lets the provider tell your application to create and disable accounts, so the leaver doesn't stay in your user table.

## 2 · Why it matters

- **One place to protect.** Put strong MFA on the provider and every connected application gets it. The provider also becomes the thing an attacker most wants.
- **Leavers are a common hole.** An account that nobody remembers is one nobody watches.
- **A missed check is a full bypass.** Skipping the audience check can let a token from another application sign in to yours.
- **You often don't write it, you configure it.** Wrong settings, such as an allow-everyone sign-up, are the usual failure.

## 3 · Try it

Fifteen minutes on your own lab, under the [rules of engagement](../m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md). The lab has no identity provider, but its `/api/token` route issues a token with the same kind of claims as an ID token, so you can practise the checks.

1. In the first terminal, start the lab:

```bash
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py
```

2. In the second terminal, get a token for alice and keep it in a file. It works for 15 minutes and only in your lab:

```bash
cd ~/security-practice
curl -s -H 'Content-Type: application/json' -d '{"name":"alice","password":"alice-practice-pw"}' -o token.json http://127.0.0.1:5050/api/token
```

3. Save this as `claims.py` in `~/security-practice/`:

```python
import base64, json, sys, time

token = json.load(open("token.json"))["token"]
body = token.split(".")[1]
claims = json.loads(base64.urlsafe_b64decode(body + "=" * (-len(body) % 4)))

audience = sys.argv[1]
later = int(sys.argv[2]) if len(sys.argv) > 2 else 0

print("iss:", claims["iss"], "| aud:", claims["aud"], "| lifetime:", claims["exp"] - claims["iat"], "seconds")
print("issuer ok:", claims["iss"] == "helpdesk-lab")
print("audience ok:", claims["aud"] == audience)
print("in time:", time.time() + later < claims["exp"])
```

4. Check it as the help desk, then as a different application, then as if it arrived an hour from now:

```bash
python3 claims.py helpdesk-api
python3 claims.py wiki-api
python3 claims.py helpdesk-api 3600
```

5. Stop the lab, then do the exercise on this page.

**What you should see:** (1) The lab's two address lines. (2) Nothing printed; `token.json` now exists. (4) First run: `iss: helpdesk-lab | aud: helpdesk-api | lifetime: 900 seconds`, then `issuer ok: True`, `audience ok: True`, `in time: True`. Second run: `audience ok: False`. Third run: `in time: False`. (5) The exercise passes when the audience is matched exactly, not by containment. The script only reads the claims. It does **not** verify the signature, so it proves nothing about who made the token. Real code verifies the signature first, with a library. The lab's own verifier skips these checks, and you fix that in Lesson 6.2.

## 4 · On your service

Read-only first.

1. List every application your team signs in to, including admin panels, databases, the cloud console, Wi-Fi and VPN. Mark each one: SSO, local password, or both.
2. For any SAML or OIDC code you own, find where issuer, audience and expiry are checked. If a library does it, find the setting.
3. Disable a **test** account at the provider, then see what still works: an open browser session, a local password, an API key. Agree the test with whoever runs the provider.
4. Cloud access is often its own world. The AWS course shows [roles and temporary credentials](https://naguipinetta.github.io/aws-course/learn/modules/m02-iam-access-control/2-7-assuming-roles) instead of long-lived users.

Questions to bring to the team: How long after someone leaves can they still do something? Which systems are not behind SSO, and why? Who can change the provider's settings, and is that logged?

## 5 · Check yourself

1. What does an application hold when it uses SSO? **No password for that user: it accepts a signed statement from the identity provider.**
2. Why check the audience of a signed token? **The signature shows who made it, not who it was for; without the check a token for another application may work on yours.**
3. Why refuse an empty password before an LDAP bind? **Some servers treat it as an anonymous bind, which succeeds, so anyone could appear to be that user.**
4. What does disabling an account at the provider not stop? **Sessions already open, local passwords, and API keys or tokens the person created.**
5. What does SCIM add to SSO? **It lets the provider create and disable accounts inside your application.**

## 6 · Record note

In section 5 of your [Security record](../../kit/security-record.md), list the systems behind single sign-on, those with their own passwords, and how long a leaver's access can survive. Mark each line decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- OpenID Connect Core 1.0: https://openid.net/specs/openid-connect-core-1_0.html
- OASIS SAML 2.0: https://docs.oasis-open.org/security/saml/v2.0/
- RFC 4513, LDAP authentication methods (the unauthenticated bind): https://www.rfc-editor.org/rfc/rfc4513
- RFC 4120, Kerberos V5: https://www.rfc-editor.org/rfc/rfc4120
- RFC 2865, RADIUS, and RFC 6614, RADIUS over TLS: https://www.rfc-editor.org/rfc/rfc2865 and https://www.rfc-editor.org/rfc/rfc6614
- RFC 7644, SCIM protocol: https://www.rfc-editor.org/rfc/rfc7644

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

At a conference you show your passport once, at the front desk, and get a badge. Every room trusts the badge. But a good doorkeeper still looks: is it from this conference, for this room, for today?

That's single sign-on. An identity provider signs the person in, and your application accepts its signed statement instead of keeping a password. The database of people and groups behind the provider is called a directory.

You'll meet a few names. SAML sends a signed XML document, and you let a maintained library check it. OpenID Connect is the newer one, with a signed ID token in JSON. LDAP reads the directory of people: encrypt it, refuse empty passwords, and escape search input. Kerberos hands out tickets so services never see your password: give service accounts long random passwords. RADIUS sits behind Wi-Fi and VPN sign-in: it's old, so patch it, require the message authenticator, or put it inside TLS.

The key habit is three checks. A signature only says who wrote the statement. It doesn't say it's for you, or for now. Check the issuer is your provider, the audience is your application, and the time is right.

In the lab, you take a token alice was given and read its claims. As the help desk it passes. Pretend you're the wiki, and the audience check fails. Pretend it's an hour later, and it has expired. Your script doesn't check the signature, so real code does that first.

The biggest gain is offboarding. Disable one account, and new sign-ins stop everywhere connected. That's worth more than the typing you save. But it has holes. Open sessions stay open, old local passwords still work, and API keys the person made carry on. A standard called SCIM can push the removal into your application.

Remember the other side too. The provider is now one place to protect with strong multi-factor sign in, and it's the thing an attacker most wants. And often you don't write any of this, you configure it, so check the settings, such as whether just anyone can sign up.

So on your service, list what's behind single sign-on and what isn't. Then disable a test account, with permission, and see what still works. Ask how long after someone leaves they can still do something, and who can change the provider's settings.

</details>
