# Key points · 7.5 Cross-site request forgery (CSRF)

## What this lesson covers
at: what cross-site request forgery is and why cookies make it possible
CSRF, `SameSite`, anti-forgery tokens, APIs, and adding both to your lab with proof.

## The stamp on every letter
at: Picture a signature stamp
The browser attaches your session cookie by itself. CSRF is another site making your browser send a request. CORS does not stop a form post.

## SameSite
at: A cookie attribute that says when the browser attaches the cookie
`Strict`, `Lax` or `None`. Setting nothing leaves it to the browser. Set `Lax`; a GET must still change nothing, and subdomains share a site.

## A token
at: The server creates a random value
A random value kept in the session and sent back by each form. Another site cannot read it. Use your framework's built-in protection.

## APIs and limits
at: A client that sends a token in an `Authorization` header
Header credentials are not exposed to CSRF; cookie-based APIs are. A script in your own page defeats tokens, so fix XSS too.

## Why it matters
at: The logs look normal.
Forged changes come from the real user's browser. Defaults differ between browsers, and the fix is cheap.

## On your service
at: Look at the `Set-Cookie` header of your sign-in response
Check the cookie, the framework protection, exempt routes and GET changes. Agree a rollout with your team.
