# Key points · 9.1 What counts as a secret, and where secrets leak

## What this lesson covers
at: what makes a value a secret
What makes a value a secret, how it differs from configuration and identifiers, where secrets leak, and redacting and sorting your own values.

## Three kinds of value
at: A hotel key card, a room number
A **secret** gives power to whoever holds it: passwords, API keys, tokens, signing keys. **Configuration** changes behaviour and gives no access, such as a port or a log level.

## The test
at: the client ID of an OAuth app
An **identifier** names something and may be private without being secret. Ask: can a stranger with this value do something they could not do before? A connection string with a password is a secret.

## Where they leak
at: everyone with a clone, also after deletion
Repositories, logs, image layers, tickets, CI output, chat and client-side bundles. Code that runs in a browser or app is readable by its user, so keys stay on your server.

## The log
at: Logs are the quietest leak
The lab's sign-in route logs the password. **Redaction** replaces secrets with a placeholder, but knows only the shapes you taught it. Better not to log the secret at all.

## Why it matters
at: One secret skips your other controls
A valid key passes your other controls, copies travel far, an unlisted secret can't be revoked, and a log stripped of every name is useless in an incident.

## On your service
at: List the values your service needs to start
List names, never values: mark each secret, configuration or identifier, list every copy, and search logs and client bundles where you are allowed to.
