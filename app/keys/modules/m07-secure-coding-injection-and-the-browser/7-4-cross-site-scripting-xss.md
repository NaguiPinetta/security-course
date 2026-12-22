# Key points · 7.4 Cross-site scripting (XSS)

## What this lesson covers
at: what cross-site scripting is and what an injected script can do
XSS and its three kinds, escaping and the `safe` filter, browser APIs, rich text and links, and a harmless proof.

## A stranger's script on your site
at: Picture a noticeboard
Any script in your page runs as your service. XSS is someone else's text arriving as markup and running on your origin.

## One filter opens the hole
at: shows each comment like this
Jinja escapes by default. `|safe` turns that off, so a comment can carry tags and scripts. `HttpOnly` does not stop a script acting as the user.

## Three kinds, one fix
at: differ in how the text reaches the page
**Stored**, **reflected** and **DOM-based**. Fix server pages by removing `|safe`, so Jinja escapes on output.

## Three kinds
at: **Stored.** The text is saved
**Stored** text is saved and shown to others, **reflected** text comes straight back from the request, and **DOM-based** bugs are written by the page's own JavaScript.

## Rich text and links
at: When users may write HTML
Use a maintained allow-list sanitiser for user HTML. Allow only http, https or your own paths in links. In browsers, use `textContent`.

## Why it matters
at: The script is you.
An injected script acts with the user's session, can read CSRF tokens, and stored XSS often reaches admins.

## On your service
at: Search templates for the ways to switch escaping off
Find every escape switch and `innerHTML`, trace where its value comes from, and test with a bold tag on a test copy.
