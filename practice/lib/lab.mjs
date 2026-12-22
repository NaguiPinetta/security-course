// Start helpdesk-lab from a practice folder on a free loopback port, talk to it, stop it.
// The lab gets a fresh database file inside the folder's .check/ directory each time, so a check never
// depends on what you clicked earlier.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync } from 'node:fs';
import { request } from 'node:http';
import { createServer } from 'node:net';
import { dirname, join } from 'node:path';
import { localFetch } from './net.mjs';

function freePort() {
	return new Promise((resolve, reject) => {
		const s = createServer();
		s.unref();
		s.on('error', reject);
		s.listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => resolve(port)); });
	});
}

/** The Python that runs the lab: the folder's own .venv, or $HELPDESK_PYTHON. */
export function labPython(dir) {
	const own = join(dir, '.venv', 'bin', 'python');
	if (existsSync(own)) return own;
	if (process.env.HELPDESK_PYTHON && existsSync(process.env.HELPDESK_PYTHON)) return process.env.HELPDESK_PYTHON;
	return null;
}

/** Ask the lab's own address check, without starting a server: does it refuse `host`? */
export function labRefuses(dir, host) {
	const py = labPython(dir);
	if (!py) throw new Error(`No Python environment for the lab in ${dir}.`);
	const code = 'import sys, app\napp.create_app = lambda *a: sys.exit(99)\nsys.exit(app.main(["--host", sys.argv[1]]))';
	return spawnSync(py, ['-c', code, host], { cwd: dir, stdio: 'ignore', timeout: 20000, env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } }).status === 2;
}

export async function startLab(dir) {
	const py = labPython(dir);
	if (!py) throw new Error(`No Python environment for the lab in ${dir}. Run: node practice/setup.mjs --venv ${dir}`);
	if (!existsSync(join(dir, 'app.py'))) throw new Error(`${dir} has no app.py; is this the helpdesk-lab folder?`);
	const port = await freePort();
	mkdirSync(join(dir, '.check'), { recursive: true });
	const db = join(mkdtempSync(join(dir, '.check', 'run-')), 'helpdesk.db');
	const proc = spawn(py, ['app.py', '--host', '127.0.0.1', '--port', String(port), '--db', db], { cwd: dir, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, HELPDESK_LOG: '', PYTHONDONTWRITEBYTECODE: '1' } });
	let log = '';
	proc.stdout.on('data', (b) => (log += b));
	proc.stderr.on('data', (b) => (log += b));
	const base = `http://127.0.0.1:${port}`;
	const t0 = Date.now();
	for (;;) {
		if (proc.exitCode !== null) throw new Error(`The lab stopped while starting:\n${log.trim().split('\n').slice(-8).join('\n')}`);
		try { if ((await localFetch(base + '/health')).ok) break; } catch { /* not up yet */ }
		if (Date.now() - t0 > 15000) { proc.kill(); throw new Error(`The lab did not answer within 15 seconds:\n${log.trim().split('\n').slice(-8).join('\n')}`); }
		await new Promise((r) => setTimeout(r, 150));
	}
	return new Lab(base, proc, () => log, join(dirname(db), 'helpdesk.log'));
}

class Lab {
	constructor(base, proc, log, logFile) { this.base = base; this.proc = proc; this.log = log; this.logFile = logFile; this.cookie = ''; }
	/** Status of a GET to this lab that carries another Host header (fetch does not allow setting it). */
	statusForHost(path, host) {
		return new Promise((resolve, reject) => {
			const u = new URL(this.base);
			request({ host: '127.0.0.1', port: u.port, path, headers: { host } }, (r) => { r.resume(); resolve(r.statusCode); }).on('error', reject).end();
		});
	}
	/** What the app wrote to its log file so far. */
	appLog() { return existsSync(this.logFile) ? readFileSync(this.logFile, 'utf8') : ''; }
	/** The port of the lab's fake internal service (Lesson 8.1). */
	internalPort() { return +(this.log().match(/internal metadata service on http:\/\/127\.0\.0\.1:(\d+)/) || [])[1]; }
	/** The CSRF token of the current session once Lesson 7.5's fix is in, else ''. */
	async csrfToken() { return ((await this.req('/')).text.match(/name="csrf_token" value="([^"]+)"/) || [])[1] || ''; }
	async req(path, { method = 'GET', form, body, headers = {} } = {}) {
		const init = { method, headers: { ...headers }, follow: false };
		if (this.cookie) init.headers.cookie = this.cookie;
		if (form) { init.body = new URLSearchParams(form).toString(); init.headers['content-type'] = 'application/x-www-form-urlencoded'; }
		if (body !== undefined) init.body = body;
		const r = await localFetch(this.base + path, init);
		const set = r.headers.getSetCookie?.() || [];
		if (set.length) this.cookie = set.map((c) => c.split(';')[0]).join('; ');
		const text = await r.text();
		let json = null;
		try { json = JSON.parse(text); } catch { /* HTML */ }
		return { status: r.status, headers: r.headers, text, json };
	}
	get(path, opts) { return this.req(path, opts); }
	/** POST a form. Adds the CSRF token by itself when the page offers one, so checks keep working after Lesson 7.5; pass { csrf: false } to leave it out. */
	async post(path, form, { csrf = true, ...opts } = {}) {
		const token = csrf && path !== '/login' ? await this.csrfToken() : '';
		return this.req(path, { ...opts, method: 'POST', form: token ? { ...form, csrf_token: token } : form });
	}
	/** Send JSON (default POST). */
	json(path, data, { method = 'POST', headers = {} } = {}) { return this.req(path, { method, body: JSON.stringify(data), headers: { ...headers, 'content-type': 'application/json' } }); }
	/** Upload one small text file as the form field "file". */
	async upload(path, filename, text) {
		const b = 'sb-boundary-7d1', token = await this.csrfToken();
		const part = (h, v) => `--${b}\r\nContent-Disposition: form-data; ${h}\r\n\r\n${v}\r\n`;
		const body = (token ? part('name="csrf_token"', token) : '') + part(`name="file"; filename="${filename}"`, text) + `--${b}--\r\n`;
		return this.req(path, { method: 'POST', body, headers: { 'content-type': `multipart/form-data; boundary=${b}` } });
	}
	async login(name, password) {
		const r = await this.post('/login', { name, password });
		if (r.status !== 200) throw new Error(`Could not sign in as ${name} (HTTP ${r.status}). Did the login route change?`);
		return r;
	}
	stop() { this.proc.kill(); }
}
