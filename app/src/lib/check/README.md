# Checks component

Automatic checks for hands-on exercises, at three levels. Self-contained: nothing here imports the rest of the
app, so this folder can move into a shared engine for all courses. Same layout and interfaces as the Git and
GitHub course, plus the Python course's in-browser runner.

| File | Level | What it does |
|---|---|---|
| `validators.js` | 1 · browser | The registry: a card's `validator` names one of these. |
| `text.js` | 1 · browser | YAML, workflow shape and Markdown sections (from the Git course). |
| `headers.js` | 1 · browser | Security headers (CSP, HSTS, nosniff, framing, referrer, cookies, banners) and CORS, from a pasted response. |
| `jwt.js` | 1 · browser | JWT verification settings (JSON) and decoding a token without trusting it. |
| `actions.js` | 1 · browser | GitHub Actions security: SHA pins, permissions, script injection, secrets in logs, PR-target checkout, OIDC. |
| `spot.js` | 1 · browser | Spot the bug: "line N: class" against a fixed snippet, with the why and the fix. |
| `docs.js` | 1 · browser | Kit documents: threat model and rotation policy (YAML), incident runbook (Markdown). |
| `runner.js`, `worker.js`, `harness.py`, `format.js`, `node.js` | 1 · browser | Python in the browser (Pyodide 314.0.8), from python-developer-course, unchanged. See its README there. |
| `modules/mNN.js` | 1 and 2 | The exercises of one module: `local` (run by `practice/check.mjs`) and `browser` (cards in the app). |
| `index.js` | | Collects the modules and runs a local exercise (`runLocal(id, ctx)`, async). |

The local side lives in `practice/`: `check.mjs` (the learner's command), `lib/context.mjs` (builds `ctx`),
`lib/scanners.mjs` (Semgrep, gitleaks, OSV-Scanner, Trivy, always offline), `lib/lab.mjs` (starts helpdesk-lab on
a free loopback port), `lib/net.mjs` (the only HTTP function: loopback only), `lib/fixtures.mjs` (good and bad
fixtures for tests).

## A local exercise (`modules/mNN.js`)

```js
export const local = {
	'7.2': {
		title: 'Lesson 7.2 · SQL injection: fix the ticket search',
		dir: 'helpdesk-lab',                       // folder under ~/security-practice/
		checks: [
			{ name: 'Semgrep finds no SQL built from strings in app.py',
			  test: (ctx) => ctx.semgrep({ only: ['course.python.sql-built-from-strings'] }).length === 0,
			  hint: 'Step 6: ...' },
			{ name: 'The injection probe returns only alice\'s tickets',
			  test: async (ctx) => { const lab = await ctx.lab(); await lab.login('alice', '...'); ... },
			  hint: '...' }
		],
		fixtures: {
			good: (fx) => { fx.setup('helpdesk-lab'); fx.replace('app.py', AS_SHIPPED, FIXED); },
			bad: (fx) => { fx.setup('helpdesk-lab'); }
		}
	}
};
```

`ctx` gives `dir`, `exists(p)`, `readFile(p)`, `semgrep({ only, rules })`, `gitleaks({ history })`, `osv()`,
`trivy(kind, target)` and `lab()` (one started lab per run: `get`, `post`, `login`). Keep each check to one fact,
and give a hint that says which step to redo.

## A browser exercise

```js
export const browser = {
	'modules/m07-secure-coding-injection-and-the-browser/7-2-sql-injection': [
		{ after: 'Spot it in another language.', k: 'input', title: 'Check: spot the injection',
		  prompt: 'Which line ... is injectable?', validator: 'spotBug', code: ORDERS,
		  args: { line: 4, cls: 'sql-injection', why: '...', fix: '...' },
		  sample: 'line 4: SQL injection', wrong: 'line 5: sql injection' }
	]
};
```

`sample` passes and `wrong` fails (the tests check both, and that an empty answer fails). `code`, when present,
is shown with line numbers and must appear word for word in the lesson. Python exercises live in
`exercises/<lesson path>/<n>-<name>.md` (format in `format.js`).
