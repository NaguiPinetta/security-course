// Checks for Module 13 · Logging and detection. Format: see ../README.md.

// ---------- the fixes the lessons ask for ----------

// Lesson 13.1, app.py: two imports, and a block pasted above the /health route.
export const IMPORT_AS_SHIPPED = `import argparse
`;
export const EVENTS_IMPORTS = `import argparse
import json
from datetime import datetime, timezone
`;
export const BEFORE_HEALTH = `    @app.get("/health")`;
export const EVENTS_BLOCK = `    def security_event(event, who, result, request_id):
        log.info("security %s", json.dumps({
            "time": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "event": event, "who": who, "what": f"{request.method} {request.path}",
            "result": result, "source": request.remote_addr, "request_id": request_id}))

    @app.after_request
    def security_events(resp):
        request_id = resp.headers.setdefault("X-Request-ID", secrets.token_hex(8))
        if request.method == "POST" and request.path in ("/login", "/api/token"):
            data = request.get_json(silent=True) if request.is_json else request.form
            who = str(data.get("name", ""))[:64] if hasattr(data, "get") else ""
            outcome = {200: "success", 401: "failure", 429: "blocked"}.get(resp.status_code)
            if outcome:
                security_event(f"login.{outcome}", who, outcome, request_id)
        elif request.path.startswith(("/admin/", "/api/admin/")) and resp.status_code in (401, 403):
            security_event("admin.refused", session.get("user", ""), "refused", request_id)
        return resp

`;

// Lesson 13.5, app.py: one more import, a canary ticket, and an event for every request that names it.
export const CANARY_IMPORTS = `import argparse
import json
import re
from datetime import datetime, timezone
`;
export const SEED_END = `        conn.commit()
        conn.close()`;
export const CANARY_SEED = `        conn.execute("INSERT OR IGNORE INTO tickets (id, owner, title, body) VALUES (900, 'canary', "
                     "'Backup codes for the admin account', 'Sample canary. Nobody has a reason to open this.')")
`;
export const CANARY_BLOCK = `    CANARY_PATH = re.compile(r"(/api)?/tickets/900(/.*)?")

    @app.after_request
    def canary_alarm(resp):
        if CANARY_PATH.fullmatch(request.path):
            log.warning("security %s", json.dumps({
                "time": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
                "event": "canary.touched", "who": session.get("user", ""), "what": f"{request.method} {request.path}",
                "result": str(resp.status_code), "source": request.remote_addr,
                "request_id": resp.headers.setdefault("X-Request-ID", secrets.token_hex(8))}))
        return resp

`;

// ---------- helpers ----------

/** Every JSON security event in the running lab's log, oldest first. */
const events = (lab) => lab.appLog().split('\n').flatMap((line) => {
	const m = line.match(/ security (\{.*\})\s*$/);
	if (!m) return [];
	try { return [JSON.parse(m[1])]; } catch { return []; }
});

/** The events that `action` added. */
async function added(lab, action) {
	const before = events(lab).length;
	await action();
	return events(lab).slice(before);
}

/** The lab, signed in as this practice user. Signs in once per user and run, so a rate limit does not trip. */
const jars = new WeakMap();
async function signedIn(ctx, name) {
	const lab = await ctx.lab();
	const jar = jars.get(lab) || new Map();
	jars.set(lab, jar);
	if (jar.has(name)) lab.cookie = jar.get(name);
	else {
		lab.cookie = '';
		await lab.login(name, `${name}-practice-pw`);
		jar.set(name, lab.cookie);
	}
	return lab;
}

/** One sign-in with a password that is wrong on purpose. */
async function failedLogin(lab, name, password = 'wrong-on-purpose') {
	lab.cookie = '';
	const r = await lab.post('/login', { name, password });
	if (r.status !== 401 && r.status !== 429) throw new Error(`A wrong password answered HTTP ${r.status}.`);
	return r;
}

const HINT_EVENTS = 'Step 5: paste the two imports and the block above the /health route in app.py. The check starts its own copy of your lab, so save the file first.';

export const local = {
	'13.1': {
		title: 'Lesson 13.1 · Security events: record sign-ins and refused admin access',
		dir: 'helpdesk-lab',
		needs: ['lab'],
		checks: [
			{
				name: 'A failed sign-in leaves a security event with who, result and source',
				test: async (ctx) => {
					const lab = await ctx.lab();
					const got = await added(lab, () => failedLogin(lab, 'bob'));
					return got.some((e) => e.event === 'login.failure' && e.who === 'bob' && e.result === 'failure' && e.source === '127.0.0.1' && e.what === 'POST /login');
				},
				hint: HINT_EVENTS
			},
			{
				name: 'A successful sign-in leaves a security event',
				test: async (ctx) => {
					const lab = await ctx.lab();
					lab.cookie = '';
					const got = await added(lab, () => lab.login('alice', 'alice-practice-pw'));
					return got.some((e) => e.event === 'login.success' && e.who === 'alice' && e.result === 'success');
				},
				hint: 'The block must map status 200 on /login to login.success.'
			},
			{
				name: 'Refused admin access leaves a security event',
				test: async (ctx) => {
					const lab = await signedIn(ctx, 'alice');
					let status;
					const got = await added(lab, async () => { status = (await lab.get('/admin/report')).status; });
					if (status !== 403) throw new Error(`/admin/report answered alice with HTTP ${status}; it should refuse with 403.`);
					return got.some((e) => e.event === 'admin.refused' && e.who === 'alice' && e.what === 'GET /admin/report');
				},
				hint: 'The elif branch of the block writes admin.refused when a path under /admin/ or /api/admin/ answers 401 or 403.'
			},
			{
				name: 'Events carry the time in UTC and a request id of their own',
				test: async (ctx) => {
					const lab = await ctx.lab();
					const got = (await added(lab, async () => { await failedLogin(lab, 'nobody13'); await failedLogin(lab, 'nobody13'); }))
						.filter((e) => e.event === 'login.failure');
					return got.length === 2 && got[0].request_id && got[0].request_id !== got[1].request_id
						&& got.every((e) => /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?(Z|\+00:00)$/.test(e.time) && Math.abs(Date.now() - Date.parse(e.time)) < 300000);
				},
				hint: 'time is datetime.now(timezone.utc) written as 2026-12-22T14:03:11Z, and each request gets its own secrets.token_hex id.'
			},
			{
				name: 'No password is written into a security event',
				test: async (ctx) => {
					const lab = await ctx.lab();
					const probe = `not-a-real-one-${Date.now()}`;
					const got = await added(lab, () => failedLogin(lab, 'nobody13b', probe));
					return got.length > 0 && !JSON.stringify(events(lab)).includes(probe);
				},
				hint: 'An event holds the name, never the password or the whole form.'
			},
			{
				name: 'A name with a line break stays inside one event',
				test: async (ctx) => {
					const lab = await ctx.lab();
					const name = 'eve13\nsecond line';
					const got = await added(lab, () => failedLogin(lab, name));
					return got.length === 1 && got[0].who === name;
				},
				hint: 'Build the event with json.dumps, which writes a line break as two characters. Do not paste the name into a text line.'
			}
		],
		fixtures: {
			good: (fx) => { fx.setup('helpdesk-lab'); fx.replace('app.py', IMPORT_AS_SHIPPED, EVENTS_IMPORTS); fx.replace('app.py', BEFORE_HEALTH, EVENTS_BLOCK + BEFORE_HEALTH); },
			bad: (fx) => { fx.setup('helpdesk-lab'); }
		}
	},
	'13.5': {
		title: 'Lesson 13.5 · Canaries: a ticket nobody should open',
		dir: 'helpdesk-lab',
		needs: ['lab'],
		checks: [
			{
				name: 'The canary ticket is in the database, owned by no real account',
				test: async (ctx) => {
					const lab = await signedIn(ctx, 'carol');
					// ?role=admin is what the shipped report asks for; after Lesson 8.4 it is ignored and carol's own role counts.
					const r = await lab.get('/admin/report?role=admin');
					if (r.status !== 200) throw new Error(`The admin report answered carol with HTTP ${r.status}.`);
					return !!r.json?.report?.some((row) => row.owner === 'canary');
				},
				hint: 'Step 3: the INSERT OR IGNORE line goes in init_db, just above conn.commit().'
			},
			{
				name: 'Every way of asking for the canary raises an event',
				test: async (ctx) => {
					const lab = await signedIn(ctx, 'alice');
					for (const path of ['/api/tickets/900', '/tickets/900', '/tickets/900/print']) {
						const got = await added(lab, () => lab.get(path));
						if (!got.some((e) => e.event === 'canary.touched' && e.who === 'alice' && e.what === `GET ${path}` && e.source === '127.0.0.1')) return false;
					}
					return true;
				},
				hint: 'Step 4: match the request path, not one route, so a refused or missing page is recorded too.'
			},
			{
				name: 'Reading an ordinary ticket raises no canary event',
				test: async (ctx) => {
					const lab = await signedIn(ctx, 'alice');
					const probe = await added(lab, () => lab.get('/api/tickets/900'));
					const got = await added(lab, async () => { await lab.get('/api/tickets/1'); await lab.get('/tickets/1'); await lab.get('/api/tickets'); });
					return probe.some((e) => e.event === 'canary.touched') && !got.some((e) => e.event === 'canary.touched');
				},
				hint: 'Step 4: the pattern names ticket 900 only. An alarm that rings on normal use is soon ignored.'
			}
		],
		fixtures: {
			good: (fx) => {
				fx.setup('helpdesk-lab');
				fx.replace('app.py', IMPORT_AS_SHIPPED, CANARY_IMPORTS);
				fx.replace('app.py', SEED_END, CANARY_SEED + SEED_END);
				fx.replace('app.py', BEFORE_HEALTH, CANARY_BLOCK + BEFORE_HEALTH);
			},
			bad: (fx) => { fx.setup('helpdesk-lab'); }
		}
	}
};

const TRIAGE = ['What fired', 'What we saw', 'Decision', 'Next step'];

export const browser = {
	'modules/m13-logging-and-detection/13-3-siem-alerts-and-triage': [
		{
			after: 'Write a short note even for a false positive.',
			k: 'input',
			title: 'Check: your triage note',
			prompt: 'Paste the triage note from Try it. The check looks for the title and the four sections.',
			validator: 'markdownSections',
			args: TRIAGE,
			placeholder: '# Triage: ...\n\n## What fired\n...',
			sample: '# Triage: failed sign-ins then success\n' + TRIAGE.map((s) => `\n## ${s}\n- my own test\n`).join(''),
			wrong: '# Triage: failed sign-ins then success\n\n## What fired\n- the rule\n'
		}
	]
};
