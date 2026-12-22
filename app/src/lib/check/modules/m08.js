// Checks for Module 8 · Secure coding: the server side. Format: see ../README.md.
// This file is also bundled for the browser, so the local checks reach Node's modules through
// process.getBuiltinModule (Node 22.3 or later) instead of importing them.
const SLUG = 'modules/m08-secure-coding-the-server-side/';

// ---------- the planted code in helpdesk-lab as shipped, and the fixes the lessons ask for ----------

// Lesson 8.1, app.py
export const IMPORT_AS_SHIPPED = `from pathlib import Path
`;
export const IMPORT_FIXED = `from pathlib import Path
from urllib.parse import urlsplit
`;
export const PREVIEW_AS_SHIPPED = `        status, text = lab_guard.fetch(url, follow_redirects=True)`;
export const PREVIEW_FIXED = `        parts = urlsplit(url)
        if parts.scheme != "http" or parts.netloc not in app.config["PREVIEW_ALLOWED"]:
            return jsonify(error="that address is not on the preview list"), 400
        status, text = lab_guard.fetch(url, follow_redirects=False)`;

// Lesson 8.2, import_tickets.py
export const LOAD_AS_SHIPPED = `def load(path: str) -> list:
    # PLANTED (Lesson 8.2): unpickling a file runs whatever code the file asks for
    with open(path, "rb") as f:
        return pickle.load(f)


def save(tickets: list, path: str) -> None:
    with open(path, "wb") as f:
        pickle.dump(tickets, f)`;
export const LOAD_FIXED = `MAX_BYTES = 1_000_000


def load(path: str) -> list:
    with open(path, "rb") as f:
        raw = f.read(MAX_BYTES + 1)
    if len(raw) > MAX_BYTES:
        raise ValueError("the export is larger than 1 MB")
    tickets = json.loads(raw)
    if not isinstance(tickets, list):
        raise ValueError("an export is a list of tickets")
    for t in tickets:
        if not (isinstance(t, dict) and set(t) == {"title", "status"}
                and isinstance(t["title"], str) and 0 < len(t["title"]) <= 200 and t["title"].isprintable()
                and t["status"] in ("open", "closed")):
            raise ValueError("each ticket needs a short printable title and a status of open or closed")
    return tickets


def save(tickets: list, path: str) -> None:
    with open(path, "w", encoding="utf-8") as f:
        json.dump(tickets, f, indent=2)`;

// Lesson 8.3, app.py
export const DOWNLOAD_AS_SHIPPED = `        path = ATTACHMENTS / request.args.get("name", "")`;
export const DOWNLOAD_FIXED = `        path = (ATTACHMENTS / request.args.get("name", "")).resolve()
        if not path.is_relative_to(ATTACHMENTS.resolve()):
            abort(404)`;
export const UPLOAD_AS_SHIPPED = `        path = ATTACHMENTS / f.filename
        lab_guard.check_path(path, HERE)  # lab safety: never leaves the lab folder
        f.save(path)
        return jsonify(ok=True, name=f.filename), 201`;
export const UPLOAD_FIXED = `        ext = Path(f.filename).suffix.lower()
        if ext not in (".txt", ".log"):
            abort(400, "only .txt and .log files are accepted")
        data = f.read(1_000_001)
        if len(data) > 1_000_000 or b"\\0" in data:
            abort(400, "the file is too large or is not text")
        name = secrets.token_hex(8) + ext
        path = ATTACHMENTS / name
        lab_guard.check_path(path, HERE)  # lab safety: never leaves the lab folder
        path.write_bytes(data)
        return jsonify(ok=True, name=name), 201`;

// Lesson 8.4, app.py
export const HELPER_AS_SHIPPED = `    def own_ticket(ticket_id, user):`;
export const HELPER_FIXED = `    def require_role(role):
        row = user_row(current_user())
        if row is None or row["role"] != role:
            abort(403)

    def own_ticket(ticket_id, user):`;
export const PRINT_AS_SHIPPED = `        ticket = db().execute("SELECT * FROM tickets WHERE id = ?", (ticket_id,)).fetchone()
        if ticket is None:
            abort(404)
`;
export const PRINT_FIXED = `        ticket = own_ticket(ticket_id, user)
`;
export const REPORT_AS_SHIPPED = `        current_user()
        # PLANTED (Lesson 8.4): the role comes from the request
        role = request.args.get("role", "user")
        if role != "admin":
            abort(403)`;
export const REPORT_FIXED = `        require_role("admin")`;

// Lesson 8.5, app.py
export const ERROR_LOG_AS_SHIPPED = `        log.error("unhandled error on %s", request.path)`;
export const ERROR_LOG_FIXED = `        ref = secrets.token_hex(4)
        log.error("unhandled error %s on %s", ref, request.path, exc_info=exc)`;
export const ERROR_REPLY_AS_SHIPPED = `        return jsonify(error=str(exc), trace=traceback.format_exc()), 500`;
export const ERROR_REPLY_FIXED = `        return jsonify(error="something went wrong", ref=ref), 500`;
export const LOGIN_LOG_AS_SHIPPED = `        log.info("login attempt name=%s password=%s", name, pw)`;
export const LOGIN_LOG_FIXED = `        log.info("login attempt name=%r", name)`;

// ---------- helpers for the local checks ----------

const builtin = (name) => process.getBuiltinModule('node:' + name);

function python(ctx, args) {
	const own = `${ctx.dir}/.venv/bin/python`;
	const py = ctx.exists('.venv/bin/python') ? own : process.env.HELPDESK_PYTHON || 'python3';
	const r = builtin('child_process').spawnSync(py, args, { cwd: ctx.dir, encoding: 'utf8', timeout: 20000, env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
	if (r.error) throw new Error(`Could not run Python: ${r.error.message}`);
	return r;
}

/** Run the learner's import script on a file with this content. */
function importFile(ctx, content) {
	const fs = builtin('fs');
	const file = `${fs.mkdtempSync(builtin('os').tmpdir() + '/sb-import-')}/export`;
	fs.writeFileSync(file, content);
	return python(ctx, ['import_tickets.py', file]);
}

/** The lab, signed in as this practice user. Signs in once per user and run. */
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

async function preview(ctx, url) {
	const lab = await signedIn(ctx, 'alice');
	return lab.post('/tickets/1/preview', { url });
}

const download = async (ctx, name) => (await signedIn(ctx, 'alice')).get('/attachments?name=' + encodeURIComponent(name));

/** Make a real error happen in the running check copy of the lab: its tickets table is renamed for one request. */
async function failingRequest(ctx) {
	const lab = await signedIn(ctx, 'alice');
	const db = builtin('path').join(builtin('path').dirname(lab.logFile), 'helpdesk.db');
	const rename = (from, to) => {
		const r = python(ctx, ['-c', 'import sqlite3, sys\nc = sqlite3.connect(sys.argv[1])\nc.execute(f"ALTER TABLE {sys.argv[2]} RENAME TO {sys.argv[3]}")\nc.commit()', db, from, to]);
		if (r.status !== 0) throw new Error(`Could not prepare the error test: ${r.stderr.trim().split('\n').pop()}`);
	};
	rename('tickets', 'tickets_away');
	try {
		const r = await lab.get('/api/tickets');
		if (r.status < 500) throw new Error(`The request answered HTTP ${r.status}; the test expects a server error here.`);
		return r;
	} finally {
		rename('tickets_away', 'tickets');
	}
}



export const local = {
	'8.1': {
		title: 'Lesson 8.1 · SSRF: limit what the link preview may fetch',
		dir: 'helpdesk-lab',
		needs: ['lab'],
		checks: [
			{
				name: 'The preview refuses the internal service',
				test: async (ctx) => {
					const lab = await ctx.lab();
					const r = await preview(ctx, `http://127.0.0.1:${lab.internalPort()}/`);
					return r.status >= 400 && !r.text.includes('internal-metadata');
				},
				hint: 'Step 5: check the scheme and the host and port against PREVIEW_ALLOWED before fetching.'
			},
			{
				name: 'A redirect cannot lead the preview to the internal service',
				test: async (ctx) => {
					const lab = await ctx.lab();
					const r = await preview(ctx, `${lab.base}/go?url=${encodeURIComponent(`http://127.0.0.1:${lab.internalPort()}/`)}`);
					return !r.text.includes('internal-metadata');
				},
				hint: 'Step 5: the last line of the fix passes follow_redirects=False.'
			},
			{
				name: 'A preview of the lab\'s own help page still works',
				test: async (ctx) => {
					const lab = await ctx.lab();
					const r = await preview(ctx, `${lab.base}/help/printer`);
					return r.status === 200 && !!r.json?.preview?.includes('Printer guide');
				},
				hint: 'Allowed addresses must still be fetched. Compare parts.netloc (host and port) with app.config["PREVIEW_ALLOWED"].'
			}
		],
		fixtures: {
			good: (fx) => { fx.setup('helpdesk-lab'); fx.replace('app.py', IMPORT_AS_SHIPPED, IMPORT_FIXED); fx.replace('app.py', PREVIEW_AS_SHIPPED, PREVIEW_FIXED); },
			bad: (fx) => { fx.setup('helpdesk-lab'); }
		}
	},
	'8.2': {
		title: 'Lesson 8.2 · Deserialisation: read ticket exports as JSON',
		dir: 'helpdesk-lab',
		checks: [
			{
				name: 'A pickle file no longer runs code',
				// Protocol 0 pickle that asks the loader to call print() with one word. Harmless by design.
				test: (ctx) => !importFile(ctx, "cbuiltins\nprint\n(S'HARMLESS-PROOF'\ntR.").stdout.includes('HARMLESS-PROOF'),
				hint: 'Step 4: load() must not use pickle. Read the file as JSON.'
			},
			{
				name: 'A JSON export is imported',
				test: (ctx) => {
					const r = importFile(ctx, JSON.stringify([{ title: 'Sample: door code reader', status: 'open' }]));
					return r.status === 0 && r.stdout.includes('Sample: door code reader');
				},
				hint: 'Step 4: a list of {"title": ..., "status": "open" or "closed"} must load and print.'
			},
			{
				name: 'Data with the wrong shape is refused',
				test: (ctx) => [
					{ title: 'x', status: 'open' },
					[{ title: 'x', status: 'deleted' }],
					[{ title: 7, status: 'open' }],
					[{ title: 'x', status: 'open', owner: 'bob' }]
				].every((bad) => importFile(ctx, JSON.stringify(bad)).status !== 0),
				hint: 'Step 4: after json.loads, check that it is a list, that each item has exactly title and status, and that both have the expected type and value.'
			},
			{
				name: '--sample writes a JSON file',
				test: (ctx) => {
					const fs = builtin('fs');
					const file = `${fs.mkdtempSync(builtin('os').tmpdir() + '/sb-sample-')}/export.json`;
					if (python(ctx, ['import_tickets.py', '--sample', file]).status !== 0) return false;
					try { return Array.isArray(JSON.parse(fs.readFileSync(file, 'utf8'))); } catch { return false; }
				},
				hint: 'Step 4: change save() too, to json.dump with the file opened in "w" mode.'
			}
		],
		fixtures: {
			good: (fx) => { fx.setup('helpdesk-lab'); fx.replace('import_tickets.py', 'import pickle\n', 'import json\n'); fx.replace('import_tickets.py', LOAD_AS_SHIPPED, LOAD_FIXED); },
			bad: (fx) => { fx.setup('helpdesk-lab'); }
		}
	},
	'8.3': {
		title: 'Lesson 8.3 · Path traversal and uploads: fix the attachments',
		dir: 'helpdesk-lab',
		needs: ['lab'],
		checks: [
			{
				name: 'A download cannot read files outside the attachments folder',
				test: async (ctx) => {
					for (const name of ['../notes/staff-only.txt', `${ctx.dir}/notes/staff-only.txt`]) {
						const r = await download(ctx, name);
						if (r.text.includes('blue box')) return false;
					}
					return true;
				},
				hint: 'Step 5: resolve the path, then refuse it unless it is inside ATTACHMENTS.resolve().'
			},
			{
				name: 'The sample attachment still downloads',
				test: async (ctx) => {
					const r = await download(ctx, 'printer.txt');
					return r.status === 200 && r.text.includes('tray 2');
				},
				hint: 'Step 5: files inside the attachments folder must still be served.'
			},
			{
				name: 'An upload cannot choose where the file is written',
				test: async (ctx) => {
					const name = `probe-${Date.now()}.txt`;
					await (await signedIn(ctx, 'alice')).upload('/attachments', `../notes/${name}`, 'harmless probe');
					return !ctx.exists(`notes/${name}`);
				},
				hint: 'Step 6: never build the path from f.filename. Make the name on the server.'
			},
			{
				name: 'An upload of an unexpected type is refused',
				test: async (ctx) => {
					const r = await (await signedIn(ctx, 'alice')).upload('/attachments', 'probe.html', '<p>harmless probe</p>');
					return r.status >= 400 && r.status < 500;
				},
				hint: 'Step 6: accept only the extensions on your allow list, here .txt and .log.'
			},
			{
				name: 'A text upload works and gets a name chosen by the server',
				test: async (ctx) => {
					const lab = await signedIn(ctx, 'alice');
					const sent = `report-${Date.now()}.txt`;
					const r = await lab.upload('/attachments', sent, 'harmless upload');
					if (r.status !== 201 || !r.json?.name || r.json.name === sent) return false;
					return (await download(ctx, r.json.name)).text === 'harmless upload';
				},
				hint: 'Step 6: answer 201 with the new name, and store the file in the attachments folder under it.'
			}
		],
		fixtures: {
			good: (fx) => { fx.setup('helpdesk-lab'); fx.replace('app.py', DOWNLOAD_AS_SHIPPED, DOWNLOAD_FIXED); fx.replace('app.py', UPLOAD_AS_SHIPPED, UPLOAD_FIXED); },
			bad: (fx) => { fx.setup('helpdesk-lab'); }
		}
	},
	'8.4': {
		title: 'Lesson 8.4 · Access control: the print view and the admin report',
		dir: 'helpdesk-lab',
		needs: ['lab'],
		checks: [
			{
				name: 'alice cannot print bob\'s ticket',
				test: async (ctx) => {
					const r = await (await signedIn(ctx, 'alice')).get('/tickets/3/print');
					return (r.status === 403 || r.status === 404) && !r.text.includes('payroll-export-0001');
				},
				hint: 'Step 4: the print view loads the ticket with own_ticket(ticket_id, user).'
			},
			{
				name: 'alice can still print her own ticket',
				test: async (ctx) => {
					const r = await (await signedIn(ctx, 'alice')).get('/tickets/1/print');
					return r.status === 200 && r.text.includes('Printer on floor 2 jams');
				},
				hint: 'Step 4: owners must still get their ticket.'
			},
			{
				name: 'Adding role=admin to the address does not open the report',
				test: async (ctx) => (await (await signedIn(ctx, 'alice')).get('/admin/report?role=admin')).status === 403,
				hint: 'Step 5: take the role from the users table for the signed-in user, never from the request.'
			},
			{
				name: 'The admin carol gets the report',
				test: async (ctx) => {
					const r = await (await signedIn(ctx, 'carol')).get('/admin/report');
					return r.status === 200 && Array.isArray(r.json?.report);
				},
				hint: 'Step 5: require_role("admin") must let a user whose stored role is admin through.'
			}
		],
		fixtures: {
			good: (fx) => { fx.setup('helpdesk-lab'); fx.replace('app.py', HELPER_AS_SHIPPED, HELPER_FIXED); fx.replace('app.py', PRINT_AS_SHIPPED, PRINT_FIXED); fx.replace('app.py', REPORT_AS_SHIPPED, REPORT_FIXED); },
			bad: (fx) => { fx.setup('helpdesk-lab'); }
		}
	},
	'8.5': {
		title: 'Lesson 8.5 · Errors and logs: stop the leaks',
		dir: 'helpdesk-lab',
		needs: ['lab'],
		checks: [
			{
				name: 'A server error tells the client nothing about the inside',
				test: async (ctx) => {
					const r = await failingRequest(ctx);
					return !['Traceback', 'no such table', 'File "', 'sqlite', 'app.py'].some((s) => r.text.includes(s));
				},
				hint: 'Step 4: return a fixed message and a reference number, not str(exc) or the trace.'
			},
			{
				name: 'The log keeps the detail of a server error',
				test: async (ctx) => {
					await failingRequest(ctx);
					const log = (await ctx.lab()).appLog();
					return log.includes('Traceback') && log.includes('no such table');
				},
				hint: 'Step 4: pass exc_info=exc to log.error, so the stack trace goes to the log.'
			},
			{
				name: 'No password reaches the log',
				test: async (ctx) => {
					const lab = await signedIn(ctx, 'alice');
					const probe = `not-a-real-one-${Date.now()}`;
					const cookie = lab.cookie;
					await lab.post('/login', { name: 'alice', password: probe });
					lab.cookie = cookie;
					return !lab.appLog().includes(probe) && !lab.appLog().includes('alice-practice-pw');
				},
				hint: 'Step 5: log the name only.'
			}
		],
		fixtures: {
			good: (fx) => { fx.setup('helpdesk-lab'); fx.replace('app.py', ERROR_LOG_AS_SHIPPED, ERROR_LOG_FIXED); fx.replace('app.py', ERROR_REPLY_AS_SHIPPED, ERROR_REPLY_FIXED); fx.replace('app.py', LOGIN_LOG_AS_SHIPPED, LOGIN_LOG_FIXED); },
			bad: (fx) => { fx.setup('helpdesk-lab'); }
		}
	}
};

// The two handlers from Lesson 8.7 (same text as on the page, so the line numbers match).
const REPORTS = `app.get('/reports/:id/file', requireLogin, async (req, res) => {
  const report = await db.getReport(req.params.id, req.user.id);
  if (!report) return res.sendStatus(404);
  const name = req.query.name || report.defaultFile;
  const filePath = path.join(REPORTS_DIR, report.folder, name);
  res.sendFile(filePath);
});`;

const DELETE_NOTE = `func deleteNote(w http.ResponseWriter, r *http.Request) {
    user := currentUser(r)
    if user == nil {
        http.Error(w, "sign in first", http.StatusUnauthorized)
        return
    }
    id := r.PathValue("id")
    _, err := db.ExecContext(r.Context(), "DELETE FROM notes WHERE id = $1", id)
    if err != nil {
        http.Error(w, "delete failed", http.StatusInternalServerError)
        return
    }
    w.WriteHeader(http.StatusNoContent)
}`;

export const browser = {
	[SLUG + '8-7-reviewing-code-for-security']: [
		{
			after: 'The owner check is there.',
			k: 'input',
			title: 'Check: review the report download',
			prompt: 'Which line of the Node handler does the damage, and what kind of bug is it? Answer like "line 3: xss".',
			validator: 'spotBug',
			code: REPORTS,
			args: {
				line: [5, 6],
				cls: 'path-traversal',
				why: 'name comes from the query string. path.join resolves ".." in it, so the result can be outside the report folder, and sendFile sends whatever it is given.',
				fix: 'Do not take a file name from the request, or resolve the path and require it to stay inside the report folder. Add a test.'
			},
			placeholder: 'line N: kind of bug',
			sample: 'line 5: path traversal',
			wrong: 'line 2: broken access control'
		},
		{
			after: 'The query uses a parameter, so it is not injectable.',
			k: 'input',
			title: 'Check: review the delete handler',
			prompt: 'Which line of the Go handler is the problem, and what kind of bug is it? Answer like "line 3: xss".',
			validator: 'spotBug',
			code: DELETE_NOTE,
			args: {
				line: 8,
				cls: 'broken-access-control',
				why: 'Any signed-in user can delete any note by its number: the query never mentions the user.',
				fix: 'Add the owner to the query ("... WHERE id = $1 AND owner_id = $2"), answer 404 when no row was deleted, and test it with a second user.'
			},
			placeholder: 'line N: kind of bug',
			sample: 'line 8: broken access control',
			wrong: 'line 8: sql injection'
		}
	]
};
