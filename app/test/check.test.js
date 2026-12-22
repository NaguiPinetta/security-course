// Level 3: every check is tested.
// - Local exercises: build the good and the bad fixture folder and run the real checks (real scanners, the real
//   lab on 127.0.0.1) on both. Needs the pinned tools: SECURITY_TOOLS=<repo>/.tools node ../practice/tools.mjs install
// - Browser exercises: their sample answer passes its validator and their wrong answer fails.
// - Validators: one correct and one wrong input each, plus the edge cases that matter.
// - The localhost guard and the lab's loopback-only start.
import { describe, test, after } from 'node:test';
import { skip } from './ready.js';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { LOCAL, BROWSER, runLocal } from '../src/lib/check/index.js';
import { VALIDATORS } from '../src/lib/check/validators.js';
import * as H from '../src/lib/check/headers.js';
import * as J from '../src/lib/check/jwt.js';
import { checklistRows, emptySections, unfilled } from '../src/lib/check/modules/capstone.js';
import { workflowSecurity } from '../src/lib/check/actions.js';
import { spotBug, classOf } from '../src/lib/check/spot.js';
import { threatModel, rotationPolicy, runbook } from '../src/lib/check/docs.js';

const COURSE = resolve(import.meta.dirname, '../..');
process.env.SECURITY_TOOLS ||= join(COURSE, '.tools');
process.env.HELPDESK_PYTHON ||= join(COURSE, 'practice/helpdesk-lab/.venv/bin/python');
const { buildFixture } = await import('../../practice/lib/fixtures.mjs');
const { makeContext } = await import('../../practice/lib/context.mjs');
const { assertLocal, localFetch, isLoopbackAddress, NotLocalError } = await import('../../practice/lib/net.mjs');
const { installedVersion, PINS } = await import('../../practice/tools.mjs');

const base = mkdtempSync(join(tmpdir(), 'sb-check-'));
const ctxs = [];
after(() => ctxs.forEach((c) => c.close()));

test('pinned tools are installed (node practice/tools.mjs install)', { skip }, () => {
	for (const n of Object.keys(PINS)) assert.equal(installedVersion(n), PINS[n].version, `${n} is not installed at ${PINS[n].version}`);
});

// Four at a time: each check has its own folder and its own free port. Checks that run a scanner go
// one at a time: a scanner blocks this process, long enough for the lab requests of tests beside it to time out.
const alone = (id) => (LOCAL[id].needs || []).some((n) => n !== 'lab');
for (const [title, ids, concurrency] of [
	['local checks', Object.keys(LOCAL).filter((id) => !alone(id)), 4],
	['scanner checks', Object.keys(LOCAL).filter(alone), 1]
]) describe(title, { concurrency, skip }, () => {
	for (const id of ids) {
		for (const kind of ['good', 'bad']) {
			test(`local check ${id}: ${kind} fixture ${kind === 'good' ? 'passes every check' : 'fails at least one check'}`, async () => {
				const dir = buildFixture(LOCAL[id], kind, join(base, `${id.replace(/\W/g, '_')}-${kind}`));
				const ctx = makeContext(dir);
				ctxs.push(ctx);
				const r = await runLocal(id, ctx);
				ctx.close();
				if (kind === 'good') assert.deepEqual(r.filter((x) => !x.pass).map((x) => x.name + (x.error ? ` (${x.error})` : '')), []);
				else {
					assert.ok(r.some((x) => !x.pass), 'the bad fixture passed everything');
					assert.ok(r.every((x) => !x.error), `a check errored instead of failing: ${r.filter((x) => x.error).map((x) => x.error).join('; ')}`);
				}
				for (const x of r) assert.ok(x.hint, `check "${x.name}" has no hint`);
			});
		}
	}
});

for (const [slug, list] of Object.entries(BROWSER)) {
	for (const ex of list) {
		test(`browser check ${slug} · ${ex.title}: sample passes, wrong and empty fail`, () => {
			const v = VALIDATORS[ex.validator];
			assert.ok(v, `unknown validator ${ex.validator}`);
			assert.ok(ex.sample && ex.wrong, 'needs a sample and a wrong answer');
			assert.equal(v(ex.sample, ex.args).ok, true, JSON.stringify(v(ex.sample, ex.args).messages));
			assert.equal(v(ex.wrong, ex.args).ok, false, 'the wrong answer passed');
			assert.equal(v('', ex.args).ok, false, 'an empty answer passed');
		});
	}
}

// ---------- capstone documents ----------
test('checklistRows: reads the result and the evidence of each row', () => {
	assert.deepEqual(checklistRows('| # | Check | How | Result | Evidence |\n|---|---|---|---|---|\n| A1 | x | y | Pass | curl, 401 |\n| B2 | x | y | | |'),
		[{ id: 'A1', result: 'pass', evidence: 'curl, 401' }, { id: 'B2', result: '', evidence: '' }]);
});

test('emptySections: a table header is not an answer, and a missing section counts as empty', () => {
	const rec = Array.from({ length: 17 }, (_, n) => `## ${n} · S\n\n${n === 7 ? '| Where | Finding | Fix | Status |\n|---|---|---|---|' : n === 3 ? '' : '- One line'}\n`).join('\n');
	assert.deepEqual(emptySections(rec), [3, 7, 17]);
	const template = readFileSync(join(COURSE, 'course/kit/security-record.md'), 'utf8');
	assert.equal(emptySections(template).length, 18);
});

test('unfilled: finds the template lines of the runbook, not its instruction', () => {
	assert.deepEqual(unfilled('Owner: (role).\nReplace every line marked SAMPLE.\n| Lead | alice |\n| Legal | SAMPLE |'), ['Owner: (role).', '| Legal | SAMPLE |']);
	assert.ok(unfilled(readFileSync(join(COURSE, 'course/kit/files/docs/security/incident-runbook.md'), 'utf8')).length > 10);
});

// ---------- headers and CORS ----------
const GOOD_PAGE = `HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Strict-Transport-Security: max-age=31536000; includeSubDomains
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-r4nd0m'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Set-Cookie: session=abc; Path=/; HttpOnly; Secure; SameSite=Lax`;

test('securityHeaders: a hardened page passes', () => {
	const r = H.securityHeaders(GOOD_PAGE);
	assert.equal(r.ok, true, JSON.stringify(r.messages));
});
test('securityHeaders: the lab as shipped fails, with the reasons', () => {
	const r = H.securityHeaders('HTTP/1.1 200 OK\nServer: Werkzeug/3.1.9 Python/3.15.2\nContent-Type: text/html; charset=utf-8\nSet-Cookie: session=x; HttpOnly; Path=/', { localHttp: true });
	assert.equal(r.ok, false);
	const t = r.messages.map((m) => m.text).join(' ');
	for (const want of ['Content-Security-Policy', 'nosniff', 'clickjacking', 'SameSite', 'version details']) assert.match(t, new RegExp(want));
	assert.ok(r.messages.some((m) => m.level === 'warn' && /Strict-Transport-Security/.test(m.text)), 'HSTS is only a reminder on localhost');
});
test('securityHeaders: unsafe-inline without nonce is an error; with a nonce it is not', () => {
	const page = (csp) => `HTTP/1.1 200 OK\nContent-Type: text/html\nStrict-Transport-Security: max-age=31536000\nX-Content-Type-Options: nosniff\nContent-Security-Policy: ${csp}`;
	assert.equal(H.securityHeaders(page("script-src 'self' 'unsafe-inline'; frame-ancestors 'none'")).ok, false);
	assert.equal(H.securityHeaders(page("script-src 'self' 'unsafe-inline' 'nonce-abc'; frame-ancestors 'none'")).ok, true);
	assert.equal(H.securityHeaders(page("script-src *; frame-ancestors 'none'")).ok, false);
	assert.equal(H.securityHeaders('nothing useful').ok, false);
});
test('cors: a trusted origin with Vary passes; reflection, null and * with credentials fail', () => {
	const ok = 'HTTP/1.1 200 OK\nAccess-Control-Allow-Origin: https://app.example.com\nAccess-Control-Allow-Credentials: true\nVary: Origin';
	assert.equal(H.cors(ok, { origin: 'https://app.example.com', trusted: ['https://app.example.com'] }).ok, true);
	const reflect = 'HTTP/1.1 200 OK\nAccess-Control-Allow-Origin: https://evil.example\nAccess-Control-Allow-Credentials: true\nVary: Origin';
	assert.equal(H.cors(reflect, { origin: 'https://evil.example', trusted: ['https://app.example.com'] }).ok, false);
	assert.equal(H.cors('HTTP/1.1 200 OK\nAccess-Control-Allow-Origin: null', {}).ok, false);
	assert.equal(H.cors('HTTP/1.1 200 OK\nAccess-Control-Allow-Origin: *\nAccess-Control-Allow-Credentials: true', {}).ok, false);
	assert.equal(H.cors('HTTP/1.1 200 OK\nContent-Type: application/json', {}).ok, true);
});

// ---------- JWT ----------
const GOOD_JWT = JSON.stringify({ algorithms: ['RS256'], issuer: 'https://id.example.com', audience: 'tickets-api', require: ['exp', 'iat', 'sub'], leeway: 30, maxAge: 900, key: { source: 'jwks', url: 'https://id.example.com/.well-known/jwks.json' } });
test('jwtConfig: complete settings pass', () => assert.equal(J.jwtConfig(GOOD_JWT, { issuer: 'https://id.example.com', audience: 'tickets-api', maxLifetime: 900 }).ok, true));
test('jwtConfig: none, mixed families, missing aud and disabled checks fail', () => {
	const bad = (patch) => J.jwtConfig(JSON.stringify({ ...JSON.parse(GOOD_JWT), ...patch })).ok;
	assert.equal(bad({ algorithms: ['RS256', 'none'] }), false);
	assert.equal(bad({ algorithms: ['RS256', 'HS256'] }), false);
	assert.equal(bad({ audience: undefined }), false);
	assert.equal(bad({ verifyExp: false }), false);
	assert.equal(bad({ trustJku: true }), false);
	assert.equal(bad({ algorithms: ['HS256'], key: { source: 'secret', value: 'hunter2' } }), false);
	assert.equal(J.jwtConfig('{not json').ok, false);
});
test('jwtDecode: decodes, flags alg none', () => {
	const enc = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
	const t = `${enc({ alg: 'RS256', typ: 'JWT' })}.${enc({ sub: 'alice', exp: 2000000000 })}.c2ln`;
	assert.equal(J.jwtDecode(t, { claims: ['sub', 'exp'] }).ok, true);
	assert.equal(J.jwtDecode(`${enc({ alg: 'none' })}.${enc({ sub: 'x' })}.`).ok, false);
	assert.equal(J.jwtDecode('abc').ok, false);
});

// ---------- GitHub Actions ----------
const SHA = 'a'.repeat(40);
const GOOD_WF = `name: CI
on: [push, pull_request]
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@${SHA} # v5
        with:
          persist-credentials: false
      - name: Greet
        env:
          TITLE: \${{ github.event.pull_request.title }}
        run: echo "PR title is $TITLE"
`;
test('workflowSecurity: a hardened workflow passes', () => {
	const r = workflowSecurity(GOOD_WF);
	assert.equal(r.ok, true, JSON.stringify(r.messages));
});
test('workflowSecurity: tags, missing permissions, script injection, secrets in logs and PR checkout fail for the right reason', () => {
	const fails = (wf, re) => { const r = workflowSecurity(wf); assert.equal(r.ok, false); assert.ok(r.messages.some((m) => m.level === 'error' && re.test(m.text)), JSON.stringify(r.messages)); };
	fails(GOOD_WF.replace(`@${SHA}`, '@v5'), /full 40-character commit SHA/);
	fails(GOOD_WF.replace('permissions:\n  contents: read\n', ''), /Set "permissions"/);
	fails(GOOD_WF.replace('permissions:\n  contents: read', 'permissions: write-all'), /write-all/);
	fails(GOOD_WF.replace('run: echo "PR title is $TITLE"', 'run: echo "PR title is ${{ github.event.pull_request.title }}"'), /script injection/);
	fails(GOOD_WF.replace('run: echo "PR title is $TITLE"', 'run: echo ${{ secrets.TOKEN }}'), /prints a secret/);
	const prt = GOOD_WF.replace('on: [push, pull_request]', 'on: pull_request_target').replace('persist-credentials: false', 'persist-credentials: false\n          ref: ${{ github.event.pull_request.head.sha }}');
	fails(prt, /outsider's code/);
	assert.equal(workflowSecurity('not: [valid').ok, false);
});

// ---------- spot the bug ----------
test('spotBug and classOf', () => {
	const args = { line: 4, cls: 'sql-injection', why: 'w', fix: 'f' };
	assert.equal(spotBug('line 4: SQL injection', args).ok, true);
	assert.equal(spotBug('4 sqli', args).ok, true);
	assert.equal(spotBug('line 4: xss', args).ok, false);
	assert.equal(spotBug('line 2: sql injection', args).ok, false);
	assert.equal(spotBug('sql injection', args).ok, false);
	assert.equal(classOf('Server-side request forgery'), 'ssrf');
	assert.equal(classOf('cross-site request forgery'), 'csrf');
	assert.equal(classOf('stored XSS'), 'xss');
});

// ---------- kit documents ----------
const TM = `boundaries:
  - { id: b1, name: Internet to web app }
flows:
  - { id: f1, from: browser, to: web app, data: search text, crosses: [b1] }
  - { id: f2, from: web app, to: database, data: SQL }
threats:
  - { id: t1, flow: f1, stride: T, threat: SQL injection through search, control: parameterised queries, owner: alice, status: decided }
  - { id: t2, flow: f1, stride: S, threat: stolen session cookie, control: HttpOnly and SameSite, owner: alice, status: decided }
  - { id: t3, flow: f1, stride: D, threat: expensive searches, control: rate limit, owner: bob, status: open }
`;
test('threatModel: complete model passes; uncovered boundary, bad letter and unknown flow fail', () => {
	assert.equal(threatModel(TM).ok, true, JSON.stringify(threatModel(TM).messages));
	assert.equal(threatModel(TM.replace(/flow: f1/g, 'flow: f2')).ok, false);
	assert.equal(threatModel(TM.replace('stride: T', 'stride: X')).ok, false);
	assert.equal(threatModel(TM.replace('flow: f1, stride: S', 'flow: f9, stride: S')).ok, false);
	assert.equal(threatModel('boundaries: []').ok, false);
});
test('rotationPolicy: complete policy passes; secret in repo or too long a period fails', () => {
	const ok = 'secrets:\n  - { name: DB password, owner: alice, store: secrets manager, rotate_days: 90, revoke: disable the old user, used_by: [api] }\n';
	assert.equal(rotationPolicy(ok, { maxDays: 180 }).ok, true);
	assert.equal(rotationPolicy(ok.replace('secrets manager', '.env in the repo')).ok, false);
	assert.equal(rotationPolicy(ok.replace('90', '400'), { maxDays: 180 }).ok, false);
	assert.equal(rotationPolicy('secrets: []').ok, false);
});
test('runbook: all phases pass; a missing phase fails', () => {
	const all = '# Runbook\n## Roles\n## Contacts\n## Preparation\n## Identification\n## Containment\n## Eradication\n## Recovery\n## Lessons learned\n';
	assert.equal(runbook(all).ok, true);
	assert.equal(runbook(all.replace('## Containment\n', '')).ok, false);
});

// ---------- the localhost guard and the lab ----------
test('localhost guard: loopback passes, everything else is refused', async () => {
	for (const a of ['127.0.0.1', '127.8.9.10', '::1', '[::1]']) assert.ok(isLoopbackAddress(a), a);
	for (const a of ['10.0.0.1', '0.0.0.0', '192.168.1.5', '::', '8.8.8.8']) assert.equal(isLoopbackAddress(a), false, a);
	await assertLocal('127.0.0.1');
	await assertLocal('localhost');
	for (const h of ['0.0.0.0', '93.184.215.14', 'example.com', 'localhost.example.com', '127.0.0.1.nip.io']) await assert.rejects(assertLocal(h), NotLocalError, h);
	await assert.rejects(localFetch('http://example.com/'), NotLocalError);
	await assert.rejects(localFetch('file:///etc/passwd'), NotLocalError);
});

test('the lab refuses to listen on a non-loopback address', { skip }, () => {
	for (const host of ['0.0.0.0', '::', '192.168.1.5', 'example.com']) {
		let status = 0;
		try { execFileSync(process.env.HELPDESK_PYTHON, ['app.py', '--host', host, '--port', '0'], { cwd: join(COURSE, 'practice/helpdesk-lab'), stdio: 'pipe', timeout: 20000 }); } catch (e) { status = e.status; }
		assert.equal(status, 2, `lab started on ${host}`);
	}
});

test('code shown on a check card is the same text as in its lesson, so line numbers match', () => {
	for (const [slug, list] of Object.entries(BROWSER)) for (const ex of list.filter((e) => e.code)) {
		const md = readFileSync(join(COURSE, 'course', slug + '.md'), 'utf8');
		assert.ok(md.includes(ex.code), `${slug}: the code of "${ex.title}" is not in the lesson word for word`);
	}
});
