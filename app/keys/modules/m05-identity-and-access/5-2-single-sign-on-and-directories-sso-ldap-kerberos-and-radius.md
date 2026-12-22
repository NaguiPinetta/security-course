# Key points · 5.2 Single sign-on and directories: SSO, LDAP, Kerberos and RADIUS

## What this lesson covers
at: what single sign-on is and what a builder gains from it
Single sign-on, SAML, OIDC, LDAP, Kerberos and RADIUS for builders, the checks on a signed statement, and offboarding.

## One sign-in, many apps
at: A conference gives you one badge at the front desk
The identity provider signs the person in; your application accepts its signed statement. A directory holds people and groups.

## SAML and OIDC
at: **SAML 2.0** is the older web standard
SAML sends a signed XML assertion: use a maintained library. OIDC returns a signed ID token: check signature, issuer, audience and expiry.

## LDAP
at: **LDAP** is a protocol for reading and changing a directory
Encrypt the connection, refuse empty passwords before a bind, and escape user text in search filters.

## Kerberos and RADIUS
at: A trusted server, the **key distribution centre**
Kerberos gives tickets, so services never see passwords; use strong service account secrets. RADIUS is old: patch it, require Message-Authenticator or use TLS.

## Checks and offboarding
at: It does not say the statement is for you, or for now
Check issuer, audience and time. Disabling one account stops new sign-ins, not open sessions, local passwords or API keys. SCIM can remove accounts.

## Why it matters
at: Put strong MFA on the provider
One place to protect, fewer forgotten accounts. A missed check or a loose setting is a full bypass.

## On your service
at: List every application your team signs in to
List systems and how each signs in, find the claim checks, disable a test account and see what still works.
