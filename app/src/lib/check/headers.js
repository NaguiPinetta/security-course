// HTTP security headers and CORS: lint a raw HTTP response the learner pastes (for example the output of
// `curl -sI http://127.0.0.1:5050/`). Pure functions; nothing is fetched.
// Every validator returns { ok, messages: [{ level: 'error' | 'warn' | 'ok', text }] }.

const result = (messages) => ({ ok: !messages.some((m) => m.level === 'error'), messages });
const err = (text) => ({ level: 'error', text });
const warn = (text) => ({ level: 'warn', text });
const good = (text) => ({ level: 'ok', text });

/** Parse a raw response: optional status line, then "Name: value" lines. Repeated headers are kept in order. */
export function parseResponse(raw) {
	const lines = raw.replace(/\r/g, '').split('\n');
	let status = null;
	const headers = [];
	for (const line of lines) {
		if (!line.trim()) { if (headers.length) break; continue; }
		const s = line.match(/^HTTP\/[\d.]+\s+(\d{3})/i);
		if (s) { status = +s[1]; headers.length = 0; continue; } // a redirect chain: keep the last response
		const h = line.match(/^([A-Za-z0-9-]+):\s*(.*)$/);
		if (h) headers.push([h[1].toLowerCase(), h[2].trim()]);
	}
	const get = (n) => headers.filter(([k]) => k === n).map(([, v]) => v);
	return { status, headers, get, one: (n) => get(n)[0] };
}

/** Parse a CSP into { directive: [sources] }. Only the first policy header is used, as browsers combine strictly. */
export function parseCsp(value) {
	const out = {};
	for (const part of value.split(';')) {
		const [name, ...src] = part.trim().split(/\s+/);
		if (!name) continue;
		const d = name.toLowerCase();
		if (!(d in out)) out[d] = src; // a repeated directive is ignored by browsers
	}
	return out;
}

function cspMessages(value) {
	const m = [];
	const csp = parseCsp(value);
	const scripts = csp['script-src'] ?? csp['default-src'];
	if (!scripts) m.push(err('CSP has neither script-src nor default-src, so scripts from anywhere are allowed.'));
	else {
		if (scripts.includes("'unsafe-inline'") && !scripts.some((s) => /^'(nonce-|sha256-|sha384-|sha512-)/.test(s)))
			m.push(err("CSP allows 'unsafe-inline' scripts, which undoes most of its protection against XSS. Use nonces or hashes."));
		if (scripts.includes("'unsafe-eval'")) m.push(warn("CSP allows 'unsafe-eval'; remove it unless a library truly needs eval."));
		if (scripts.some((s) => s === '*' || s === 'http:' || s === 'https:' || s === 'data:'))
			m.push(err(`CSP script sources include ${scripts.filter((s) => ['*', 'http:', 'https:', 'data:'].includes(s)).join(' ')}, which lets scripts load from almost anywhere.`));
	}
	if (!csp['object-src'] && !(csp['default-src'] || []).includes("'none'")) m.push(warn("Add object-src 'none' (plugins are an old XSS route)."));
	if (!csp['base-uri']) m.push(warn("Add base-uri 'self' or 'none', so an injected <base> tag can't redirect relative script URLs."));
	if (!csp['frame-ancestors']) m.push(warn("Add frame-ancestors (for example 'none') to control who may frame the page."));
	if (!m.some((x) => x.level === 'error')) m.unshift(good('Content-Security-Policy restricts scripts.'));
	return m;
}

function cookieMessages(values, opts) {
	const m = [];
	for (const v of values) {
		const [pair, ...attrs] = v.split(';').map((s) => s.trim());
		const name = pair.split('=')[0];
		const a = attrs.map((x) => x.toLowerCase());
		const has = (k) => a.some((x) => x === k || x.startsWith(k + '='));
		const missing = [];
		if (!has('httponly')) missing.push('HttpOnly');
		if (!has('secure') && !opts.localHttp) missing.push('Secure');
		if (!has('samesite')) missing.push('SameSite');
		if (a.some((x) => x === 'samesite=none') && !has('secure')) m.push(err(`Cookie ${name}: SameSite=None needs Secure, or browsers drop it.`));
		if (missing.length) m.push(err(`Cookie ${name} is missing ${missing.join(', ')}.`));
		else m.push(good(`Cookie ${name} has HttpOnly${opts.localHttp ? '' : ', Secure'} and SameSite.`));
	}
	return m;
}

/**
 * Lint the security headers of one response.
 * @param {string} raw  pasted response headers
 * @param {{ html?: boolean, localHttp?: boolean, require?: string[] }} opts
 *   html: the response is a page (CSP and frame protection matter); localHttp: served over plain HTTP on
 *   localhost, so HSTS and the Secure flag are reported as reminders, not errors.
 */
export function securityHeaders(raw, opts = {}) {
	const r = parseResponse(raw);
	if (!r.headers.length) return result([err('Paste the response headers: a status line, then one "Name: value" per line.')]);
	const html = opts.html ?? /text\/html/i.test(r.one('content-type') || '');
	const m = [];
	const hsts = r.one('strict-transport-security');
	if (!hsts) m.push(opts.localHttp ? warn('No Strict-Transport-Security. Fine on plain-HTTP localhost; required once the service is on HTTPS.') : err('Add Strict-Transport-Security (for example max-age=31536000; includeSubDomains).'));
	else {
		const age = +(hsts.match(/max-age=(\d+)/i) || [])[1];
		if (!(age >= 15552000)) m.push(warn(`HSTS max-age is ${Number.isNaN(age) ? 'missing' : age}; six months (15552000) or more is usual.`));
		else m.push(good('Strict-Transport-Security is set.'));
	}
	if ((r.one('x-content-type-options') || '').toLowerCase() !== 'nosniff') m.push(err('Add X-Content-Type-Options: nosniff.'));
	else m.push(good('X-Content-Type-Options: nosniff.'));
	if (html) {
		const csp = r.one('content-security-policy');
		if (!csp) m.push(err('Add a Content-Security-Policy. It is the main browser-side defence against XSS.'));
		else m.push(...cspMessages(csp));
		const xfo = (r.one('x-frame-options') || '').toUpperCase();
		const fa = csp && parseCsp(csp)['frame-ancestors'];
		if (!fa && !['DENY', 'SAMEORIGIN'].includes(xfo)) m.push(err('Protect against clickjacking: frame-ancestors in the CSP, or X-Frame-Options: DENY.'));
	}
	const ref = (r.one('referrer-policy') || '').toLowerCase();
	if (!ref) m.push(warn('Add Referrer-Policy (strict-origin-when-cross-origin or no-referrer).'));
	else if (/unsafe-url|no-referrer-when-downgrade/.test(ref)) m.push(warn(`Referrer-Policy "${ref}" sends full URLs to other sites.`));
	const server = r.one('server') || '';
	const powered = r.one('x-powered-by');
	if (/\d/.test(server) || powered) m.push(warn(`Remove version details (${[server && 'Server: ' + server, powered && 'X-Powered-By: ' + powered].filter(Boolean).join(', ')}); they help attackers pick exploits.`));
	if (r.get('set-cookie').length) m.push(...cookieMessages(r.get('set-cookie'), opts));
	for (const h of opts.require || []) if (!r.one(h.toLowerCase())) m.push(err(`This exercise expects a ${h} header.`));
	return result(m);
}

/**
 * Lint a CORS response to a cross-origin request.
 * @param {string} raw  response headers
 * @param {{ origin?: string, trusted?: string[] }} opts origin: the Origin the request sent; trusted: origins the service should allow
 */
export function cors(raw, opts = {}) {
	const r = parseResponse(raw);
	if (!r.headers.length) return result([err('Paste the response headers, including the Access-Control-* lines.')]);
	const m = [];
	const acao = r.get('access-control-allow-origin');
	const creds = (r.one('access-control-allow-credentials') || '').toLowerCase() === 'true';
	const trusted = opts.trusted || [];
	if (!acao.length) return result([good('No Access-Control-Allow-Origin: the browser blocks other sites from reading this response.')]);
	if (acao.length > 1 || acao[0].includes(',')) m.push(err('Access-Control-Allow-Origin must hold exactly one origin (or *); lists are invalid.'));
	const v = acao[0];
	if (v === '*' && creds) m.push(err('"*" with Allow-Credentials: true is refused by browsers, and is a sign the server would reflect origins if it could.'));
	else if (v === '*') m.push(warn('"*" lets any site read this response. Fine for public, non-personal data only.'));
	if (v.toLowerCase() === 'null') m.push(err('Allowing the "null" origin trusts sandboxed iframes and local files, which any attacker can create.'));
	if (opts.origin && v === opts.origin && !trusted.includes(v)) m.push(err(`The server echoed back the untrusted origin ${v}${creds ? ' with credentials' : ''}: it reflects any Origin.`));
	if (v !== '*' && v.toLowerCase() !== 'null' && trusted.length && !trusted.includes(v) && v !== opts.origin) m.push(err(`${v} is not one of the trusted origins (${trusted.join(', ')}).`));
	if (v !== '*' && !r.get('vary').some((x) => /\borigin\b/i.test(x))) m.push(warn('Add "Vary: Origin" so caches don\'t serve one origin\'s answer to another.'));
	const methods = (r.one('access-control-allow-methods') || '').toUpperCase();
	if (/\*/.test(methods)) m.push(warn('Allow-Methods "*": list only the methods the API needs.'));
	if (!m.some((x) => x.level === 'error')) m.unshift(good(`CORS allows ${v}${creds ? ' with credentials' : ''}.`));
	return result(m);
}
