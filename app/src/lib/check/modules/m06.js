// Checks for Module 6 · API security. Format: see ../README.md.
const SLUG = 'modules/m06-api-security/';

// ---------- the lab as shipped, and the fixes the lessons ask for ----------
export const VERIFY_AS_SHIPPED = `    # PLANTED (Lesson 6.2): the token's own header chooses the algorithm, and "none" is accepted
    if header.get("alg") != "none":
        if not hmac.compare_digest(signature.encode(), _sign(head + "." + body, key).encode()):
            return None
    # PLANTED (Lesson 6.2): exp, iss and aud are never checked
    return claims`;
export const VERIFY_FIXED = `    if not isinstance(header, dict) or header.get("alg") != "HS256":
        return None
    if not hmac.compare_digest(signature.encode(), _sign(head + "." + body, key).encode()):
        return None
    if claims.get("iss") != ISSUER or claims.get("aud") != AUDIENCE:
        return None
    if not isinstance(claims.get("exp"), (int, float)) or claims["exp"] <= time.time():
        return None
    return claims`;

export const READ_AS_SHIPPED = `        current_user()
        # PLANTED (Lesson 6.3): any signed-in user can read any ticket by its number
        row = db().execute("SELECT * FROM tickets WHERE id = ?", (ticket_id,)).fetchone()
        if row is None:
            abort(404)
        return jsonify(dict(row))`;
export const READ_FIXED = `        return jsonify(dict(own_ticket(ticket_id, current_user())))`;
export const UPDATE_AS_SHIPPED = `        # PLANTED (Lesson 6.3): every field the client sends is written, the owner included
        ticket.update(request.get_json())`;
export const UPDATE_FIXED = `        changes = request.get_json()
        if not isinstance(changes, dict) or set(changes) - {"title", "body", "status"}:
            abort(400, "send an object with title, body or status only")
        ticket.update(changes)`;
export const ADMIN_AS_SHIPPED = `        # PLANTED (Lesson 6.3): checks that you are signed in, not that you are an admin
        current_user()`;
export const ADMIN_FIXED = `        if user_row(current_user())["role"] != "admin":
            abort(403)`;

export const ME_AS_SHIPPED = `        # PLANTED (Lesson 6.4): the whole database row goes out, password hash included
        return jsonify(dict(user_row(current_user())))`;
export const ME_FIXED = `        row = user_row(current_user())
        return jsonify(name=row["name"], role=row["role"])`;
export const SAVE_AS_SHIPPED = `        db().execute("UPDATE tickets SET owner = ?, title = ?, body = ?, status = ? WHERE id = ?",`;
export const SAVE_FIXED = `        if ticket["status"] not in ("open", "closed"):
            abort(400, "status must be open or closed")
        for field, longest in (("title", 200), ("body", 5000)):
            if not isinstance(ticket[field], str) or not 0 < len(ticket[field]) <= longest:
                abort(400, f"{field} must be text, 1 to {longest} characters")
        db().execute("UPDATE tickets SET owner = ?, title = ?, body = ?, status = ? WHERE id = ?",`;

export const HOOK_AS_SHIPPED = `    @app.after_request
    def response_headers(resp):`;
export const HOOK_FIXED = `    TRUSTED_ORIGINS = {"http://localhost:5173"}  # example: the address of your own front end
    SECURITY_HEADERS = {
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        "Referrer-Policy": "no-referrer",
        "Cache-Control": "no-store",
    }

    @app.after_request
    def response_headers(resp):
        resp.headers.update(SECURITY_HEADERS)
        resp.vary.add("Origin")`;
export const CORS_AS_SHIPPED = `        if origin and request.path.startswith("/api/"):
            # PLANTED (Lesson 6.5): any origin is reflected, with credentials`;
export const CORS_FIXED = `        if origin in TRUSTED_ORIGINS and request.path.startswith("/api/"):`;

export const IMPORT_AS_SHIPPED = `import sys\n`;
export const IMPORT_FIXED = `import sys\nimport time\n`;
export const LOGIN_AS_SHIPPED = `    @app.post("/login")
    def login():`;
export const LIMITER = `    LOGIN_PATHS = ("/login", "/api/token")
    MAX_FAILURES, WINDOW = 5, 300  # wrong passwords per client address and name, in seconds
    failures = {}

    def login_key():
        data = request.get_json(silent=True) if request.is_json else request.form
        name = data.get("name", "") if hasattr(data, "get") else ""
        return request.remote_addr, str(name)[:64]

    def recent_failures(key):
        return [t for t in failures.get(key, []) if time.monotonic() - t < WINDOW]

    @app.before_request
    def limit_logins():
        if request.method == "POST" and request.path in LOGIN_PATHS and len(recent_failures(login_key())) >= MAX_FAILURES:
            log.warning("login limited for %r from %s", login_key()[1], request.remote_addr)
            return jsonify(error="too many failed attempts, try again later"), 429, {"Retry-After": str(WINDOW)}

    @app.after_request
    def count_failed_logins(resp):
        if request.method == "POST" and request.path in LOGIN_PATHS:
            if resp.status_code == 401:
                failures[login_key()] = recent_failures(login_key()) + [time.monotonic()]
            elif resp.status_code == 200:
                failures.pop(login_key(), None)
        return resp

`;
export const PAGE_AS_SHIPPED = `        # PLANTED (Lesson 6.6): the client picks the page size, with no maximum
        limit = int(request.args.get("limit", "20"))`;
export const PAGE_FIXED = `        limit = max(1, min(request.args.get("limit", 20, type=int), 100))`;

// ---------- helpers ----------
const PASSWORD = { alice: 'alice-practice-pw', bob: 'bob-practice-pw', carol: 'carol-practice-pw' };

async function signedIn(ctx, name) {
	const lab = await ctx.lab();
	await lab.login(name, PASSWORD[name]);
	return lab;
}

/** PATCH a ticket with JSON. */
const patch = (lab, id, data) => lab.json(`/api/tickets/${id}`, data, { method: 'PATCH' });

const refused = (r) => r.status === 400 || r.status === 422;

// Tokens for Lesson 6.2. The check starts its own copy of the lab with a signing key it knows, so it can make
// tokens that are correctly signed but wrong in one way. The value is built from pieces and protects nothing.
const b64url = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const part = (o) => b64url(new TextEncoder().encode(JSON.stringify(o)));

async function jwtLab(ctx) {
	const env = globalThis.process.env;
	const key = (env.HELPDESK_SECRET_KEY ||= ['only', 'for', 'the', 'local', 'check'].join('-'));
	return { key, lab: await ctx.lab() };
}

async function token(key, change = {}, alg = 'HS256') {
	const now = Math.floor(Date.now() / 1000);
	const claims = { iss: 'helpdesk-lab', aud: 'helpdesk-api', sub: 'alice', iat: now, exp: now + 600, ...change };
	const message = `${part({ alg, typ: 'JWT' })}.${part(claims)}`;
	if (alg === 'none') return message + '.';
	const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
	return message + '.' + b64url(new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(message))));
}

const whoami = (lab, t) => lab.get('/api/whoami', { headers: { authorization: `Bearer ${t}` } });

/** True when /api/whoami answers 401 to a token that is wrong in one way. */
const rejects = async (ctx, change, alg) => {
	const { key, lab } = await jwtLab(ctx);
	return (await whoami(lab, await token(key, change, alg))).status === 401;
};

const HINT_62 = 'Step 5: replace the end of verify() in tokens.py. Save it, then run the check again.';

export const local = {
	'6.2': {
		title: 'Lesson 6.2 · JWT validation: refuse tokens that should not pass',
		dir: 'helpdesk-lab',
		needs: ['lab'],
		checks: [
			{
				name: 'A token from /api/token still works',
				test: async (ctx) => {
					const { lab } = await jwtLab(ctx);
					const r = await lab.json('/api/token', { name: 'alice', password: PASSWORD.alice });
					if (r.status !== 200) throw new Error(`/api/token answered HTTP ${r.status}.`);
					const w = await whoami(lab, r.json.token);
					return w.status === 200 && w.json?.user === 'alice';
				},
				hint: 'The fix is too strict, or verify() has an error. issue() uses HS256, ISSUER and AUDIENCE, so a real token must pass.'
			},
			{ name: 'An unsigned token (alg "none") is refused', test: (ctx) => rejects(ctx, {}, 'none'), hint: HINT_62 },
			{ name: 'An expired token is refused', test: (ctx) => rejects(ctx, { exp: 1000 }), hint: HINT_62 },
			{ name: 'A token with no expiry is refused', test: (ctx) => rejects(ctx, { exp: undefined }), hint: HINT_62 },
			{ name: 'A token for another audience is refused', test: (ctx) => rejects(ctx, { aud: 'other-api' }), hint: HINT_62 },
			{ name: 'A token from another issuer is refused', test: (ctx) => rejects(ctx, { iss: 'other-issuer' }), hint: HINT_62 }
		],
		fixtures: {
			good: (fx) => { fx.setup('helpdesk-lab'); fx.replace('tokens.py', VERIFY_AS_SHIPPED, VERIFY_FIXED); },
			bad: (fx) => { fx.setup('helpdesk-lab'); }
		}
	},
	'6.3': {
		title: 'Lesson 6.3 · Access control: object, function and field level',
		dir: 'helpdesk-lab',
		needs: ['lab'],
		checks: [
			{
				name: 'Object level: alice cannot read bob\'s ticket',
				test: async (ctx) => [403, 404].includes((await (await signedIn(ctx, 'alice')).get('/api/tickets/3')).status),
				hint: 'Step 5, first edit: api_ticket must look the ticket up with own_ticket().'
			},
			{
				name: 'Alice can still read her own ticket',
				test: async (ctx) => (await (await signedIn(ctx, 'alice')).get('/api/tickets/1')).json?.id === 1,
				hint: 'Step 5, first edit: own_ticket(ticket_id, current_user()) returns the row when alice owns it.'
			},
			{
				name: 'Field level: a request cannot change a ticket\'s owner',
				test: async (ctx) => {
					const lab = await signedIn(ctx, 'alice');
					await patch(lab, 2, { owner: 'bob' });
					return (await lab.get('/api/tickets/2')).json?.owner === 'alice';
				},
				hint: 'Step 5, second edit: accept only title, body and status in api_update_ticket.'
			},
			{
				name: 'Alice can still change the title of her own ticket',
				test: async (ctx) => {
					const r = await patch(await signedIn(ctx, 'alice'), 2, { title: 'VPN drops every hour (again)' });
					return r.status === 200 && r.json?.title === 'VPN drops every hour (again)';
				},
				hint: 'Step 5, second edit: title, body and status stay editable.'
			},
			{
				name: 'Function level: alice gets 403 from the admin user list',
				test: async (ctx) => (await (await signedIn(ctx, 'alice')).get('/api/admin/users')).status === 403,
				hint: 'Step 5, third edit: api_admin_users must check the role stored for the signed-in user.'
			},
			{
				name: 'Carol, an admin, still gets the user list',
				test: async (ctx) => (await (await signedIn(ctx, 'carol')).get('/api/admin/users')).status === 200,
				hint: 'Step 5, third edit: the role to allow is "admin".'
			}
		],
		fixtures: {
			good: (fx) => {
				fx.setup('helpdesk-lab');
				fx.replace('app.py', READ_AS_SHIPPED, READ_FIXED);
				fx.replace('app.py', UPDATE_AS_SHIPPED, UPDATE_FIXED);
				fx.replace('app.py', ADMIN_AS_SHIPPED, ADMIN_FIXED);
			},
			bad: (fx) => { fx.setup('helpdesk-lab'); }
		}
	},
	'6.4': {
		title: 'Lesson 6.4 · Input and output: validate what comes in, choose what goes out',
		dir: 'helpdesk-lab',
		needs: ['lab'],
		checks: [
			{
				name: '/api/me sends no password hash',
				test: async (ctx) => {
					const r = await (await signedIn(ctx, 'alice')).get('/api/me');
					return r.status === 200 && !/pw_hash|password|scrypt:|pbkdf2:|argon2/i.test(r.text);
				},
				hint: 'Step 5, first edit: api_me must build the response from the fields you name.'
			},
			{
				name: '/api/me still says who you are',
				test: async (ctx) => (await (await signedIn(ctx, 'alice')).get('/api/me')).json?.name === 'alice',
				hint: 'Step 5, first edit: return name and role.'
			},
			{
				name: 'A status outside open and closed is refused',
				test: async (ctx) => refused(await patch(await signedIn(ctx, 'alice'), 1, { status: 'banana' })),
				hint: 'Step 5, second edit: check the status before the UPDATE and answer 400.'
			},
			{
				name: 'A title that is not text is refused with a 400, not a crash',
				test: async (ctx) => refused(await patch(await signedIn(ctx, 'alice'), 1, { title: { a: 1 } })),
				hint: 'Step 5, second edit: check that title and body are strings of a sensible length.'
			},
			{
				name: 'A valid change still works',
				test: async (ctx) => (await patch(await signedIn(ctx, 'alice'), 1, { status: 'closed' })).json?.status === 'closed',
				hint: 'Step 5, second edit: open and closed must still be accepted, with the seeded title and body.'
			}
		],
		fixtures: {
			good: (fx) => {
				fx.setup('helpdesk-lab');
				fx.replace('app.py', ME_AS_SHIPPED, ME_FIXED);
				fx.replace('app.py', SAVE_AS_SHIPPED, SAVE_FIXED);
			},
			bad: (fx) => { fx.setup('helpdesk-lab'); }
		}
	},
	'6.5': {
		title: 'Lesson 6.5 · Security headers and CORS',
		dir: 'helpdesk-lab',
		needs: ['lab'],
		checks: [
			{
				name: 'Responses carry X-Content-Type-Options: nosniff',
				test: async (ctx) => (await (await ctx.lab()).get('/health')).headers.get('x-content-type-options')?.toLowerCase() === 'nosniff',
				hint: 'Step 5, first edit: set the headers on every response in response_headers.'
			},
			{
				name: 'Pages cannot be framed by other sites',
				test: async (ctx) => {
					const h = (await (await ctx.lab()).get('/')).headers;
					return /^(deny|sameorigin)$/i.test(h.get('x-frame-options') || '') || /frame-ancestors\s+'(none|self)'/.test(h.get('content-security-policy') || '');
				},
				hint: 'Step 5, first edit: X-Frame-Options: DENY.'
			},
			{
				name: 'A Referrer-Policy keeps full addresses from other sites',
				test: async (ctx) => /^(no-referrer|same-origin|strict-origin|strict-origin-when-cross-origin)$/i.test((await (await ctx.lab()).get('/')).headers.get('referrer-policy') || ''),
				hint: 'Step 5, first edit: Referrer-Policy: no-referrer.'
			},
			{
				name: 'Signed-in data is marked no-store',
				test: async (ctx) => /no-store/i.test((await (await signedIn(ctx, 'alice')).get('/api/me')).headers.get('cache-control') || ''),
				hint: 'Step 5, first edit: Cache-Control: no-store.'
			},
			{
				name: 'An origin you did not list gets no CORS permission',
				test: async (ctx) => {
					const origin = 'http://other.example';
					const h = (await (await signedIn(ctx, 'alice')).get('/api/me', { headers: { origin } })).headers;
					const allowed = h.get('access-control-allow-origin');
					return allowed !== origin && allowed !== '*' && allowed !== 'null';
				},
				hint: 'Step 5, second edit: only answer with Access-Control-Allow-Origin when the Origin is in your own list.'
			}
		],
		fixtures: {
			good: (fx) => {
				fx.setup('helpdesk-lab');
				fx.replace('app.py', HOOK_AS_SHIPPED, HOOK_FIXED);
				fx.replace('app.py', CORS_AS_SHIPPED, CORS_FIXED);
			},
			bad: (fx) => { fx.setup('helpdesk-lab'); }
		}
	},
	'6.6': {
		title: 'Lesson 6.6 · Abuse: rate limits and resource limits',
		dir: 'helpdesk-lab',
		needs: ['lab'],
		checks: [
			{
				name: 'Repeated wrong passwords at /login get 429 with Retry-After',
				test: async (ctx) => {
					const lab = await ctx.lab();
					for (let i = 0; i < 10; i++) {
						const r = await lab.post('/login', { name: 'bob', password: `wrong-${i}` });
						if (r.status === 429) return !!r.headers.get('retry-after');
					}
					return false;
				},
				hint: 'Step 5, first edit: add the limiter above the login route, then import time.'
			},
			{
				name: 'The token endpoint is limited too',
				test: async (ctx) => {
					const lab = await ctx.lab();
					for (let i = 0; i < 10; i++) if ((await lab.json('/api/token', { name: 'carol', password: `wrong-${i}` })).status === 429) return true;
					return false;
				},
				hint: 'Step 5, first edit: LOGIN_PATHS holds both "/login" and "/api/token".'
			},
			{
				name: 'A few mistakes do not lock you out',
				test: async (ctx) => {
					const lab = await ctx.lab();
					for (let i = 0; i < 3; i++) await lab.post('/login', { name: 'alice', password: `wrong-${i}` });
					return (await lab.post('/login', { name: 'alice', password: PASSWORD.alice })).status === 200;
				},
				hint: 'Allow at least 5 failures before refusing.'
			},
			{
				name: 'A huge page size is cut to 100 or fewer',
				test: async (ctx) => {
					const r = await (await signedIn(ctx, 'alice')).get('/api/tickets?limit=100000');
					return refused(r) || r.json?.limit <= 100;
				},
				hint: 'Step 5, second edit: put a maximum on limit.'
			},
			{
				name: 'A negative page size does not switch the limit off',
				test: async (ctx) => {
					const r = await (await signedIn(ctx, 'alice')).get('/api/tickets?limit=-1');
					return refused(r) || (r.json?.limit >= 1 && r.json.limit <= 100);
				},
				hint: 'Step 5, second edit: put a minimum of 1 on limit. SQLite reads LIMIT -1 as no limit.'
			},
			{
				name: 'A normal page size still works',
				test: async (ctx) => (await (await signedIn(ctx, 'alice')).get('/api/tickets?limit=1')).json?.tickets?.length === 1,
				hint: 'Step 5, second edit: keep passing limit to the query.'
			}
		],
		fixtures: {
			good: (fx) => {
				fx.setup('helpdesk-lab');
				fx.replace('app.py', IMPORT_AS_SHIPPED, IMPORT_FIXED);
				fx.replace('app.py', LOGIN_AS_SHIPPED, LIMITER + LOGIN_AS_SHIPPED);
				fx.replace('app.py', PAGE_AS_SHIPPED, PAGE_FIXED);
			},
			bad: (fx) => { fx.setup('helpdesk-lab'); }
		}
	}
};

// ---------- browser cards ----------
// Sample tokens are put together at run time, so no token is written into the repository.
const sampleToken = (alg, signature) => `${part({ alg, typ: 'JWT' })}.${part({ iss: 'helpdesk-lab', aud: 'helpdesk-api', sub: 'alice', iat: 1800000000, exp: 1800000900 })}.${signature}`;
const SETTINGS = {
	algorithms: ['HS256'], issuer: 'helpdesk-lab', audience: 'helpdesk-api', require: ['exp', 'iat', 'sub'], maxAge: 900,
	key: { source: 'secret', env: 'HELPDESK_SECRET_KEY' }
};
const FIXED_HEADERS = `HTTP/1.1 200 OK
Content-Type: application/json
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: no-referrer
Cache-Control: no-store
Vary: Origin`;

export const browser = {
	[SLUG + '6-2-authentication-and-jwt-validation']: [
		{
			after: 'A JWT is encoded, not encrypted',
			k: 'input',
			title: 'Check: read a token',
			prompt: 'Get a token from your own lab (Try it, step 2) and paste it here. It is decoded in your browser. Do this only with lab tokens, not real ones.',
			validator: 'jwtDecode',
			args: { claims: ['iss', 'aud', 'sub', 'exp'] },
			placeholder: 'header.payload.signature',
			sample: sampleToken('HS256', 'c2lnbmF0dXJl'),
			wrong: sampleToken('none', '')
		},
		{
			after: 'Write the rules down as settings',
			k: 'input',
			title: 'Check: verification settings for the lab',
			prompt: 'Write the settings for helpdesk-lab as one JSON object: algorithms, issuer, audience, require, maxAge (900 seconds or less) and key.',
			validator: 'jwtConfig',
			args: { issuer: 'helpdesk-lab', audience: 'helpdesk-api', maxLifetime: 900 },
			placeholder: '{ "algorithms": [...], "issuer": "...", ... }',
			sample: JSON.stringify(SETTINGS, null, 2),
			wrong: JSON.stringify({ ...SETTINGS, algorithms: ['HS256', 'none'], audience: undefined }, null, 2)
		}
	],
	[SLUG + '6-5-security-headers-and-cors']: [
		{
			after: 'Each header closes one browser behaviour',
			k: 'input',
			title: 'Check: your response headers',
			prompt: 'After the fix, run curl -s -D - -o /dev/null http://127.0.0.1:5050/health and paste the output.',
			validator: 'securityHeaders',
			args: { html: false, localHttp: true, require: ['x-frame-options', 'referrer-policy', 'cache-control'] },
			placeholder: 'HTTP/1.1 200 OK ...',
			sample: FIXED_HEADERS,
			wrong: 'HTTP/1.1 200 OK\nContent-Type: application/json\nContent-Length: 12'
		},
		{
			after: 'CORS is a permission the server gives',
			k: 'input',
			title: 'Check: your CORS answer',
			prompt: 'After the fix, send a request to /api/me with the header Origin: http://other.example (Try it, step 3) and paste the response headers.',
			validator: 'cors',
			args: { origin: 'http://other.example', trusted: ['http://localhost:5173'] },
			placeholder: 'HTTP/1.1 200 OK ...',
			sample: FIXED_HEADERS,
			wrong: 'HTTP/1.1 200 OK\nAccess-Control-Allow-Origin: http://other.example\nAccess-Control-Allow-Credentials: true'
		}
	]
};
