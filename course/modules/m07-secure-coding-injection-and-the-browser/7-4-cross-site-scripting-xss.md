# Lesson 7.4 · Cross-site scripting (XSS)

**Covers:** what cross-site scripting is and what an injected script can do; the three kinds, stored, reflected and DOM-based; how template autoescaping prevents it and how one `safe` filter undoes it; safe and unsafe browser APIs; user-written HTML and links; proving the fix with a harmless probe on your own lab. **Does not cover:** encoding for attributes, URLs and JavaScript, and Content Security Policy ([Lesson 7.6](7-6-output-encoding-and-content-security-policy.md)); forged requests from other sites ([Lesson 7.5](7-5-cross-site-request-forgery-csrf.md)); cookie attributes in general (the API Design course, [Lesson 1.5](https://naguipinetta.github.io/api-design-course/learn/modules/m01-http-essentials/1-5-cookies-and-cors)).

## 1 · The idea

Picture a noticeboard where staff pin notes, and a new colleague who does whatever any note on the board says. A note that reads "lunch at noon" is information. A note that reads "take the petty cash to room 4" gets obeyed, because it is on the company board.

A browser trusts a page in the same way. Any script in a page from your service runs as your service. **Cross-site scripting (XSS)** means that someone else's text arrived in your page as markup, and the browser ran it. The name is old and a little misleading: what matters is that a stranger's code runs on your **origin** (the scheme, host and port of your site).

`helpdesk-lab` shows each comment like this, in `templates/ticket.html`:

```html
<li><b>{{ c.author }}</b>: {{ c.body|safe }}</li>
```

The template engine, Jinja, normally **escapes** values: `<` is written as `&lt;`, so the browser shows a less-than sign and does not start a tag. The `safe` filter says "this is already safe HTML, leave it". A comment is not. Post `<b>bold proof</b>` and it appears in bold. Post `<script>document.title = "XSS proof"</script>` and the tab's title changes for everyone who opens the ticket.

Our probe is harmless. A real script can read what the page shows, send requests as the signed-in user, change forms, and show a fake sign-in box. The lab's session cookie is `HttpOnly`, so a script can't read the cookie itself. That helps, and it does not stop the script from acting while the page is open.

**The three kinds** differ in how the text reaches the page:

- **Stored.** The text is saved, then shown to others. The lab's comment is this kind.
- **Reflected.** The text comes in the request and goes straight back in the response, for example a search page that prints "No results for ..." without escaping. The victim has to follow a crafted link.
- **DOM-based.** The server's page is fine; the page's own JavaScript takes text from the address bar or elsewhere and writes it into the page as HTML.

**The fix: escape on output.** Remove the filter:

```html
<li><b>{{ c.author }}</b>: {{ c.body }}</li>
```

The comment is stored as typed, and shown as typed. Escape when you write the page, not when you save: the same text may later go into an email, a CSV file or JSON, and each needs its own treatment.

**When users may write HTML**, for a rich text editor or Markdown, escaping would show the tags. Then pass the result through a maintained **sanitiser**, a library that keeps an allow-list of tags and attributes and drops the rest. Don't write your own with string replacing.

**Links are a special case.** Escaping does not stop `<a href="{{ url }}">` from holding a `javascript:` address. Accept only `http:`, `https:` or your own relative paths.

**In browser code**, `textContent` puts text on the page as text. `innerHTML`, `outerHTML`, `insertAdjacentHTML` and `document.write` parse it as HTML. Frameworks such as React and Vue escape by default and give the escape hatch a warning name (`dangerouslySetInnerHTML`, `v-html`).

**Spot it in browser code.** A results page runs this script:

```js
const params = new URLSearchParams(location.search);
const q = params.get('q') || '';
const heading = document.querySelector('#results-title');
document.title = 'Search: ' + q;
heading.innerHTML = 'Results for ' + q;
```

## 2 · Why it matters

- **The script is you.** It runs with your user's session, on your site, and your server sees ordinary requests.
- **It undoes other defences.** A script in your page can read a CSRF token and click buttons.
- **One exception is enough.** Autoescaping protects a thousand values, and one `safe` filter opens the hole.
- **Stored XSS finds its own victims.** The admin who reviews a ticket is often the most valuable one.

## 3 · Try it

Twenty-five minutes, on your own lab. Use two terminals and a browser.

1. Start the lab in the first terminal:

```bash
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py
```

2. In the second terminal, sign in as alice and post a comment with a tag in it:

```bash
cd ~/security-practice/helpdesk-lab
curl -s -c jar.txt -d name=alice -d password=alice-practice-pw http://127.0.0.1:5050/login
curl -s -b jar.txt -o /dev/null -d 'body=<b>bold proof</b>' http://127.0.0.1:5050/tickets/1/comments
curl -s -b jar.txt http://127.0.0.1:5050/tickets/1 | grep 'bold proof'
```

3. In your browser, open `http://127.0.0.1:5050/`, sign in as alice with the practice password above, and open ticket 1. In the comment box, post:

```html
<script>document.title = "XSS proof"</script>
```

4. Find the bug with the course's Semgrep rules:

```bash
node ~/security-course/practice/scan.mjs semgrep --only safe
```

5. Reload the ticket page and look at the tab's title once more.
6. In `templates/ticket.html`, remove `|safe` from the comment line.
7. Stop the lab (Ctrl+C), start it again, sign in again in both places, and reopen ticket 1.
8. Check your work, then commit:

```bash
node ~/security-course/practice/check.mjs 7.4
git commit -am "Escape ticket comments"
```

**What you should see:** (2) The last command prints `<li><b>alice</b>: <b>bold proof</b></li>`: your tag is part of the page. (3) The comment looks empty and the tab is now called `XSS proof`. (4) One finding, `templates/ticket.html:13  course.python.jinja-safe-filter`. (5) The title changes again, because the comment is stored. (7) The page shows both comments as text, angle brackets and all, and the title stays `helpdesk-lab`. In the page source they read `&lt;b&gt;` and `&lt;script&gt;`. (8) Three ✓ lines and `3 of 3 checks pass.`

## 4 · On your service

Read-only first. Test only on a system you are allowed to test ([Lesson 0.2](../m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md)).

1. Search templates for the ways to switch escaping off: `|safe`, `autoescape false`, `Markup(`, `dangerouslySetInnerHTML`, `v-html`, `innerHTML`.
2. For each hit, write down where the value comes from. Constant markup is fine; anything a person or another system wrote is not.
3. Check that templates in every engine you use escape by default. Some escape only for certain file extensions.
4. Check links and image addresses built from stored values.
5. On a test copy, post `<b>bold proof</b>` in each free-text field and look where it shows up, including admin pages and emails.

Questions to bring to the team: Where do we show one user's text to another? Which exceptions to escaping do we have, and why? Do admin tools get the same care as the public pages?

## 5 · Check yourself

1. What does escaping do to `<`? **Writes it as `&lt;`, so the browser shows the character instead of starting a tag.**
2. Which kind of XSS is the lab's comment bug? **Stored: the text is saved and shown to whoever opens the ticket.**
3. Does an `HttpOnly` cookie make XSS harmless? **No. The script can't read the cookie, but it can still act in the page as the user.**
4. Why escape on output and not when saving? **The same text goes to different places later, and each needs its own encoding.**
5. A user may write bold and links. What do you use? **A maintained sanitiser with an allow-list of tags, attributes and link schemes.**

## 6 · Record note

In section 7 of your [Security record](../../kit/security-record.md), list every place your service turns escaping off, with where its value comes from and the fix or the reason it stays. Mark each row decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- MITRE CWE-79, cross-site scripting: https://cwe.mitre.org/data/definitions/79.html
- OWASP Cheat Sheet Series, Cross Site Scripting Prevention and DOM based XSS Prevention: https://cheatsheetseries.owasp.org/
- MDN, cross-site scripting: https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/XSS
- Jinja documentation, HTML escaping: https://jinja.palletsprojects.com/

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

Picture a noticeboard at work, and a new colleague who does whatever any note on it says. A note about lunch is information. A note that says take the cash to room four gets obeyed, because it is on the company board.

A browser trusts your page like that. Any script in a page from your service runs as your service. Cross-site scripting means a stranger's text arrived in your page as markup, and the browser ran it.

Our lab shows comments with the safe filter, which switches escaping off. Post a comment with a bold tag, and it appears bold. Post a small script that changes the page title, and the tab is renamed for everyone who opens the ticket. Ours is harmless. A real one can read the page, send requests as your user, or show a fake sign-in box.

The lab's session cookie is marked so scripts cannot read it. That helps, and it does not stop a script from acting while the page is open.

There are three kinds. Stored, where the text is saved and shown to others. Reflected, where it comes in the request and goes straight back. And DOM based, where the page's own JavaScript writes text into the page as HTML.

The fix is to escape on output. Remove the safe filter, and a less than sign is written as a harmless code, so the comment shows as typed. Escape when you write the page, not when you save.

The same text may later go into an email or a file, and each place needs its own treatment.

If users may write rich text, use a maintained sanitiser with an allow-list. For links, escaping is not enough: accept only web addresses and your own paths. In browser code, use text content, not inner HTML.

In the lab, you post the harmless comments, watch the title change, remove the filter, restart, and see both comments shown as text. The course's scanner and checker confirm it.

Then, read only, search your own templates and browser code for every place that turns escaping off. For each one, ask where the value comes from. Constant markup is fine. Anything a person or another system wrote is not. And give admin pages the same care, because the admin who reviews a ticket is often the most valuable victim.

</details>
