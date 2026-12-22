// Checks for Module 7 · Secure coding: injection and the browser. Format: see ../README.md.
import { parseResponse, parseCsp } from '../headers.js';

const SLUG = 'modules/m07-secure-coding-injection-and-the-browser/';

// The vulnerable search in helpdesk-lab as shipped, and the fix Lesson 7.2 asks for.
export const SEARCH_AS_SHIPPED = `        sql = f"SELECT id, title, status FROM tickets WHERE owner = '{user}' AND title LIKE '%{q}%' ORDER BY id"
        rows = db().execute(sql).fetchall()`;
export const SEARCH_FIXED = `        sql = "SELECT id, title, status FROM tickets WHERE owner = ? AND title LIKE ? ORDER BY id"
        rows = db().execute(sql, (user, f"%{q}%")).fetchall()`;

// The Node handler from the lesson's "Spot it in another language." block (same text, so the line numbers match).
const ORDERS = `app.get('/orders', async (req, res) => {
  const status = req.query.status || 'open';
  const userId = req.session.userId;
  const sql = \`SELECT id, total FROM orders WHERE user_id = $1 AND status = '\${status}'\`;
  const { rows } = await pool.query(sql, [userId]);
  res.json(rows);
});`;

const PROBE = "%' OR owner='bob' --";

// Lesson 7.3: the shell command in archive.py as shipped, and the fix (argument list plus an allow-list).
export const ARCHIVE_AS_SHIPPED = `    return subprocess.run(f"tar -czf archive-{label}.tar.gz attachments", shell=True).returncode`;
export const ARCHIVE_FIXED = `    if not re.fullmatch(r"[A-Za-z0-9 _-]{1,60}", label):
        print("label: use 1 to 60 letters, digits, spaces, - or _", file=sys.stderr)
        return 2
    return subprocess.run(["tar", "-czf", f"archive-{label}.tar.gz", "attachments"]).returncode`;

// Lesson 7.4: the comment line in templates/ticket.html.
export const COMMENT_AS_SHIPPED = '{{ c.body|safe }}';
export const COMMENT_FIXED = '{{ c.body }}';

// Lesson 7.5: the cookie setting, the token check, and the hidden field every POST form needs.
export const SAMESITE_AS_SHIPPED = 'app.config["SESSION_COOKIE_SAMESITE"] = None';
export const SAMESITE_FIXED = 'app.config["SESSION_COOKIE_SAMESITE"] = "Lax"';
export const CSRF_AFTER = `        lab_guard.check_host(request.host)  # lab safety, not a planted bug: leave it in place
`;
export const CSRF_FIXED = `
    @app.before_request
    def csrf_protect():
        if request.method in ("GET", "HEAD", "OPTIONS") or request.path == "/login" or request.path.startswith("/api/"):
            return
        if "user" not in session:
            return  # no session, so there is nothing for a forged request to borrow
        sent = request.form.get("csrf_token", "")
        if not sent or not secrets.compare_digest(sent.encode(), session.get("csrf_token", "").encode()):
            abort(400, "missing or wrong CSRF token")

    @app.context_processor
    def csrf_value():
        if "user" in session:
            session.setdefault("csrf_token", secrets.token_urlsafe(32))
        return {"csrf_token": session.get("csrf_token", "")}
`;
export const TOKEN_FIELD = '<input type="hidden" name="csrf_token" value="{{ csrf_token }}">';
export const SIGN_OUT_FORM = `<form action="/logout" method="post">${TOKEN_FIELD} <button>Sign out</button></form>`;

// Lesson 7.6: one header, added in the after_request function. The hash is of the <style> block in base.html.
export const CSP_AFTER = `    def response_headers(resp):
`;
export const CSP_FIXED = `        resp.headers["Content-Security-Policy"] = (
            "default-src 'none'; style-src 'sha256-uVShzIqOy4hJpCER2Um1COZBz4WNExHFwM++2jxvtEI='; "
            "form-action 'self'; base-uri 'none'; frame-ancestors 'none'")
`;

// The snippets on the check cards of Lessons 7.3, 7.4 and 7.6 (same text as in the lessons).
const EXPORT = `const { exec } = require('node:child_process');

app.post('/reports/export', (req, res) => {
  const format = req.body.format === 'csv' ? 'csv' : 'json';
  const name = req.body.name;
  exec(\`./export-report --format \${format} --out reports/\${name}\`, (err) => {
    res.sendStatus(err ? 500 : 201);
  });
});`;

const DOM = `const params = new URLSearchParams(location.search);
const q = params.get('q') || '';
const heading = document.querySelector('#results-title');
document.title = 'Search: ' + q;
heading.innerHTML = 'Results for ' + q;`;

const WEAK = `HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'`;

/** Run archive.py with one label in a fresh folder under .check/, so the learner's files are left alone. */
function runArchive(ctx, label) {
	const node = (m) => globalThis.process.getBuiltinModule('node:' + m); // no import: the app bundles this file
	const fs = node('fs'), path = node('path');
	fs.mkdirSync(path.join(ctx.dir, '.check'), { recursive: true });
	const dir = fs.mkdtempSync(path.join(ctx.dir, '.check', 'archive-'));
	fs.mkdirSync(path.join(dir, 'attachments'));
	fs.writeFileSync(path.join(dir, 'attachments', 'note.txt'), 'sample\n');
	const r = node('child_process').spawnSync('python3', [path.resolve(ctx.dir, 'archive.py'), label], { cwd: dir, encoding: 'utf8', timeout: 20000, env: { ...globalThis.process.env, PYTHONDONTWRITEBYTECODE: '1' } });
	if (r.error) throw new Error(`Could not run archive.py: ${r.error.message}`);
	return { status: r.status, has: (name) => fs.existsSync(path.join(dir, name)) };
}

/** The lab, signed in as alice. Signs in once per run, so a later rate limit does not trip the checks. */
async function asAlice(ctx) {
	const lab = await ctx.lab();
	if (!lab.alice) lab.alice = await lab.login('alice', 'alice-practice-pw');
	return lab;
}

const statusOf = async (lab, id) => (await lab.get('/api/tickets')).json?.tickets?.find((t) => t.id === id)?.status;

async function cspOf(ctx, path) {
	const lab = await asAlice(ctx);
	const r = await lab.get(path);
	const value = r.headers.get('content-security-policy');
	return { csp: value ? parseCsp(value) : null, text: r.text };
}

/** Scripts are limited: a source list exists and holds nothing that lets injected script run. */
const scriptsLimited = (csp) => {
	const list = csp && (csp['script-src'] ?? csp['default-src']);
	return !!list && !list.some((s) => ["'unsafe-inline'", "'unsafe-eval'", '*', 'http:', 'https:', 'data:'].includes(s));
};

/** The page's own <style> block is still allowed by the policy (hash, nonce, 'unsafe-inline', or no style rule). */
async function styleAllowed(csp, html) {
	const tag = html.match(/<style([^>]*)>([\s\S]*?)<\/style>/);
	const list = csp['style-src'] ?? csp['default-src'];
	if (!tag || !list) return true;
	if (list.includes("'unsafe-inline'")) return true;
	const nonce = (tag[1].match(/nonce="([^"]+)"/) || [])[1];
	if (nonce && list.includes(`'nonce-${nonce}'`)) return true;
	const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(tag[2]));
	return list.includes(`'sha256-${btoa(String.fromCharCode(...new Uint8Array(digest)))}'`);
}

export const local = {
	'7.2': {
		title: 'Lesson 7.2 · SQL injection: fix the ticket search',
		dir: 'helpdesk-lab',
		needs: ['semgrep', 'lab'],
		checks: [
			{
				name: 'Semgrep finds no SQL built from strings in app.py',
				test: (ctx) => ctx.semgrep({ only: ['course.python.sql-built-from-strings'] }).filter((f) => f.path.endsWith('app.py')).length === 0,
				hint: 'Step 6: put ? placeholders in the SQL and pass the values as a tuple, second argument to execute().'
			},
			{
				name: 'The injection probe returns only alice\'s tickets',
				test: async (ctx) => {
					const lab = await ctx.lab();
					await lab.login('alice', 'alice-practice-pw');
					const r = await lab.get('/tickets/search?q=' + encodeURIComponent(PROBE));
					if (r.status !== 200 || !r.json) throw new Error(`The search answered HTTP ${r.status}; it should answer 200 with an empty list.`);
					return r.json.tickets.every((t) => t.id === 1 || t.id === 2);
				},
				hint: 'The probe from step 4 still reaches bob\'s tickets, so the text is still part of the SQL. Redo step 6, then restart the lab.'
			},
			{
				name: 'A normal search still finds the printer ticket',
				test: async (ctx) => {
					const lab = await ctx.lab();
					await lab.login('alice', 'alice-practice-pw');
					const r = await lab.get('/tickets/search?q=printer');
					return r.status === 200 && r.json?.tickets?.length === 1 && r.json.tickets[0].id === 1;
				},
				hint: 'The fix must keep search working: the LIKE pattern is "%" + q + "%", passed as a parameter.'
			}
		],
		fixtures: {
			good: (fx) => { fx.setup('helpdesk-lab'); fx.replace('app.py', SEARCH_AS_SHIPPED, SEARCH_FIXED); },
			bad: (fx) => { fx.setup('helpdesk-lab'); }
		}
	},
	'7.3': {
		title: 'Lesson 7.3 · Command injection: fix the archive tool',
		dir: 'helpdesk-lab',
		needs: ['semgrep'],
		checks: [
			{
				name: 'Semgrep finds no shell command in archive.py',
				test: (ctx) => ctx.semgrep({ only: ['course.python.shell-command'] }).filter((f) => f.path.endsWith('archive.py')).length === 0,
				hint: 'Step 4: pass tar a list of arguments, and remove shell=True.'
			},
			{
				name: 'A label that contains a command does not run it',
				test: (ctx) => ['x$(touch proof73)', 'x; touch proof73; #'].every((label) => !runArchive(ctx, label).has('proof73')),
				hint: 'The label still reaches a shell. Step 4: no shell=True, no os.system, and the label stays one item of the list.'
			},
			{
				name: 'A label with a colon is refused',
				test: (ctx) => { const r = runArchive(ctx, 'host:file'); return r.status !== 0 && !r.has('archive-host:file.tar.gz'); },
				hint: 'Step 5: allow only letters, digits, spaces, - and _ in a label, and return a non-zero exit code otherwise.'
			},
			{
				name: 'A normal label still makes the archive',
				test: (ctx) => { const r = runArchive(ctx, 'printer check'); return r.status === 0 && r.has('archive-printer check.tar.gz'); },
				hint: 'python archive.py "printer check" must still write archive-printer check.tar.gz. Allow spaces in the label.'
			}
		],
		fixtures: {
			good: (fx) => { fx.setup('helpdesk-lab'); fx.replace('archive.py', 'import subprocess', 'import re\nimport subprocess'); fx.replace('archive.py', ARCHIVE_AS_SHIPPED, ARCHIVE_FIXED); },
			bad: (fx) => { fx.setup('helpdesk-lab'); }
		}
	},
	'7.4': {
		title: 'Lesson 7.4 · Cross-site scripting: fix the ticket comments',
		dir: 'helpdesk-lab',
		needs: ['semgrep', 'lab'],
		checks: [
			{
				name: 'Semgrep finds no |safe filter in the templates',
				test: (ctx) => ctx.semgrep({ only: ['course.python.jinja-safe-filter'] }).length === 0,
				hint: 'Step 6: remove |safe from the comment line in templates/ticket.html.'
			},
			{
				name: 'A comment with a tag reaches the page as text, not as a tag',
				test: async (ctx) => {
					const lab = await asAlice(ctx);
					await lab.post('/tickets/1/comments', { body: '<b>probe74</b>' });
					const r = await lab.get('/tickets/1');
					if (r.status !== 200) throw new Error(`The ticket page answered HTTP ${r.status}.`);
					return !r.text.includes('<b>probe74</b>') && r.text.includes('&lt;b&gt;probe74&lt;/b&gt;');
				},
				hint: 'The tag must arrive escaped, as &lt;b&gt;. Step 6, then restart the lab.'
			},
			{
				name: 'An ordinary comment still shows',
				test: async (ctx) => {
					const lab = await asAlice(ctx);
					await lab.post('/tickets/1/comments', { body: 'toner replaced74' });
					return (await lab.get('/tickets/1')).text.includes('toner replaced74');
				},
				hint: 'The ticket page must still list comments. Keep {{ c.body }} inside the loop.'
			}
		],
		fixtures: {
			good: (fx) => { fx.setup('helpdesk-lab'); fx.replace('templates/ticket.html', COMMENT_AS_SHIPPED, COMMENT_FIXED); },
			bad: (fx) => { fx.setup('helpdesk-lab'); }
		}
	},
	'7.5': {
		title: 'Lesson 7.5 · CSRF: require a token, set SameSite=Lax',
		dir: 'helpdesk-lab',
		needs: ['lab'],
		checks: [
			{
				name: 'The session cookie says SameSite=Lax or Strict',
				test: async (ctx) => /samesite=(lax|strict)/i.test((await asAlice(ctx)).alice.headers.get('set-cookie') || ''),
				hint: 'Step 4: set SESSION_COOKIE_SAMESITE to "Lax", then restart the lab.'
			},
			{
				name: 'A status change with no token is refused and changes nothing',
				test: async (ctx) => {
					const lab = await asAlice(ctx);
					const before = await statusOf(lab, 2);
					const r = await lab.post('/tickets/2/status', { status: before === 'open' ? 'closed' : 'open' }, { csrf: false });
					return [400, 403].includes(r.status) && (await statusOf(lab, 2)) === before;
				},
				hint: 'Step 5: a before_request function that rejects a POST whose csrf_token is missing or wrong.'
			},
			{
				name: 'A made-up token is refused',
				test: async (ctx) => {
					const lab = await asAlice(ctx);
					const r = await lab.post('/tickets/1/comments', { body: 'forged75', csrf_token: 'made-up' }, { csrf: false });
					return [400, 403].includes(r.status);
				},
				hint: 'Compare the sent token with the one stored in the session; checking only that a field exists is not enough.'
			},
			{
				name: 'The home page and the ticket page send the token in every POST form, and the forms work',
				test: async (ctx) => {
					const lab = await asAlice(ctx);
					for (const path of ['/', '/tickets/1']) {
						const html = (await lab.get(path)).text;
						const forms = html.match(/<form[^>]*method="post"[\s\S]*?<\/form>/gi) || [];
						if (!forms.length || !forms.every((f) => /name="csrf_token" value="[^"]{20,}"/.test(f))) return false;
					}
					return (await lab.post('/tickets/1/status', { status: 'closed' })).status === 302
						&& (await lab.post('/tickets/1/comments', { body: 'token works75' })).status === 302;
				},
				hint: 'Step 6: add the hidden csrf_token field to both forms in ticket.html, and the sign-out form to index.html.'
			},
			{
				name: 'The JSON API still accepts its own requests',
				test: async (ctx) => {
					const lab = await asAlice(ctx);
					return (await lab.json('/api/tickets/1', { status: 'open' }, { method: 'PATCH' })).status === 200;
				},
				hint: 'Leave paths that start with /api/ out of the form-token check, as in step 5.'
			}
		],
		fixtures: {
			good: (fx) => {
				fx.setup('helpdesk-lab');
				fx.replace('app.py', SAMESITE_AS_SHIPPED, SAMESITE_FIXED);
				fx.replace('app.py', CSRF_AFTER, CSRF_AFTER + CSRF_FIXED);
				fx.replace('templates/ticket.html', 'method="post">\n  <select', `method="post">\n  ${TOKEN_FIELD}\n  <select`);
				fx.replace('templates/ticket.html', '<textarea name="body">', `${TOKEN_FIELD}<textarea name="body">`);
				fx.replace('templates/index.html', '<h1>Tickets for {{ user }}</h1>', `<h1>Tickets for {{ user }}</h1>\n${SIGN_OUT_FORM}`);
			},
			bad: (fx) => { fx.setup('helpdesk-lab'); }
		}
	},
	'7.6': {
		title: 'Lesson 7.6 · Content Security Policy: add one to the lab',
		dir: 'helpdesk-lab',
		needs: ['lab'],
		checks: [
			{
				name: 'The home page and the ticket page send a policy that limits scripts',
				test: async (ctx) => scriptsLimited((await cspOf(ctx, '/')).csp) && scriptsLimited((await cspOf(ctx, '/tickets/1')).csp),
				hint: "Step 5: set Content-Security-Policy on every response, starting from default-src 'none', with no 'unsafe-inline' for scripts."
			},
			{
				name: 'The policy also sets base-uri, form-action and frame-ancestors',
				test: async (ctx) => {
					const { csp } = await cspOf(ctx, '/tickets/1');
					return !!csp && ['base-uri', 'form-action', 'frame-ancestors'].every((d) => csp[d]?.length && csp[d].every((s) => s === "'self'" || s === "'none'"));
				},
				hint: "These three do not fall back to default-src. Give each one 'self' or 'none'."
			},
			{
				name: "The page's own style sheet is still allowed",
				test: async (ctx) => { const { csp, text } = await cspOf(ctx, '/tickets/1'); return !!csp && styleAllowed(csp, text); },
				hint: 'Step 4: the hash in style-src must match the text between <style> and </style> in templates/base.html.'
			}
		],
		fixtures: {
			good: (fx) => { fx.setup('helpdesk-lab'); fx.replace('app.py', CSP_AFTER, CSP_AFTER + CSP_FIXED); },
			bad: (fx) => { fx.setup('helpdesk-lab'); }
		}
	}
};

export const browser = {
	[SLUG + '7-2-sql-injection']: [
		{
			after: 'Spot it in another language.',
			k: 'input',
			title: 'Check: spot the injection',
			prompt: 'Which line of the orders handler is injectable, and what kind of bug is it? Answer like "line 3: xss".',
			validator: 'spotBug',
			code: ORDERS,
			args: {
				line: 4,
				cls: 'sql-injection',
				why: 'status comes from the query string and is pasted into the SQL text with ${...}. Only userId travels as a parameter ($1).',
				fix: 'Make status a parameter too: "... AND status = $2", with [userId, status]. Better still, check it against the allowed values first.'
			},
			placeholder: 'line N: kind of bug',
			sample: 'line 4: SQL injection',
			wrong: 'line 5: sql injection'
		}
	],
	[SLUG + '7-3-command-injection-and-other-interpreters']: [
		{
			after: 'Spot it in another language.',
			k: 'input',
			title: 'Check: spot the injection',
			prompt: 'Which line of the export handler is injectable, and what kind of bug is it? Answer like "line 3: xss".',
			validator: 'spotBug',
			code: EXPORT,
			args: {
				line: 6,
				cls: 'command-injection',
				why: 'exec runs its string through a shell, and name comes straight from the request body. format is safe: the code picks it from two fixed values.',
				fix: "Use execFile('./export-report', ['--format', format, '--out', path], ...) with no shell, and build path from a name you have checked."
			},
			placeholder: 'line N: kind of bug',
			sample: 'line 6: command injection',
			wrong: 'line 5: command injection'
		}
	],
	[SLUG + '7-4-cross-site-scripting-xss']: [
		{
			after: 'Spot it in browser code.',
			k: 'input',
			title: 'Check: spot the DOM bug',
			prompt: 'Which line lets the address bar put markup into the page, and what kind of bug is it? Answer like "line 3: sql injection".',
			validator: 'spotBug',
			code: DOM,
			args: {
				line: 5,
				cls: 'xss',
				why: 'q comes from the URL and innerHTML parses it as HTML. Line 4 is safe: a title is plain text.',
				fix: "Set heading.textContent = 'Results for ' + q, which never parses HTML."
			},
			placeholder: 'line N: kind of bug',
			sample: 'line 5: XSS',
			wrong: 'line 4: xss'
		}
	],
	[SLUG + '7-6-output-encoding-and-content-security-policy']: [
		{
			after: 'Repair a weak policy.',
			k: 'input',
			title: 'Check: repair the policy',
			prompt: "Paste the response below, changed so that injected inline script can't run. Keep a status line and one header per line, and add the nosniff header from Lesson 6.5.",
			validator: 'securityHeaders',
			code: WEAK,
			args: { html: true, localHttp: true },
			placeholder: 'HTTP/1.1 200 OK',
			sample: "HTTP/1.1 200 OK\nContent-Type: text/html; charset=utf-8\nX-Content-Type-Options: nosniff\nContent-Security-Policy: default-src 'none'; script-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
			wrong: WEAK
		}
	]
};
