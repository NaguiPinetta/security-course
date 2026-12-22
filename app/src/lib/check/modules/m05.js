// Checks for Module 5 · Identity and access. Format: see ../README.md.

// The sign-in, sign-out and session code of helpdesk-lab as shipped, and the fix Lesson 5.3 asks for.
export const LOGIN_AS_SHIPPED = `        session["user"] = name
`;
export const LOGIN_FIXED = `        session["user"] = name
        session["version"] = row["session_version"]
`;
export const CURRENT_USER_AS_SHIPPED = `    def current_user():
`;
export const CURRENT_USER_FIXED = `    @app.before_request
    def end_old_sessions():
        user = session.get("user")
        if user:
            row = user_row(user)
            if row is None or session.get("version") != row["session_version"]:
                session.clear()

    def current_user():
`;
export const LOGOUT_AS_SHIPPED = `        # PLANTED (Lesson 5.3): only this browser's cookie is cleared; a copied cookie keeps working
        session.clear()`;
export const LOGOUT_FIXED = `        user = session.get("user")
        if user:
            db().execute("UPDATE users SET session_version = session_version + 1 WHERE name = ?", (user,))
            db().commit()
        session.clear()`;

/** Sign in as alice, keep a copy of the cookie, sign out, then put the copy back. Signs in once per run. */
const copies = new WeakMap();
function afterLogout(ctx) {
	if (!copies.has(ctx)) {
		copies.set(ctx, (async () => {
			const lab = await ctx.lab();
			await lab.login('alice', 'alice-practice-pw');
			const copy = lab.cookie;
			const out = await lab.post('/logout', {});
			if (out.status !== 200) throw new Error(`Signing out answered HTTP ${out.status}; it should answer 200.`);
			lab.cookie = copy;
			const api = await lab.get('/api/tickets');
			lab.cookie = copy;
			const page = await lab.get('/');
			return { api, page };
		})());
	}
	return copies.get(ctx);
}

export const local = {
	'5.3': {
		title: 'Lesson 5.3 · Sessions: make sign-out end the session',
		dir: 'helpdesk-lab',
		needs: ['lab'],
		checks: [
			{
				name: 'A copied cookie stops working after sign-out',
				test: async (ctx) => (await afterLogout(ctx)).api.status === 401,
				hint: 'Step 6: sign-out must add 1 to session_version, sign-in must store it in the session, and every request must compare the two. Then restart the lab.'
			},
			{
				name: 'The home page no longer lists tickets for the copied cookie',
				test: async (ctx) => {
					const { page } = await afterLogout(ctx);
					return page.status === 200 && !page.text.includes('Tickets for alice');
				},
				hint: 'The home page reads the session without current_user(). Compare the version in a before_request function, so every route gets it (step 6).'
			},
			{
				name: 'Signing in again works',
				test: async (ctx) => {
					await afterLogout(ctx);
					const lab = await ctx.lab();
					await lab.login('alice', 'alice-practice-pw');
					const r = await lab.get('/api/tickets');
					return r.status === 200 && r.json?.tickets?.length >= 1;
				},
				hint: 'A new sign-in must store the current session_version in the session, or every request signs you out again (step 6).'
			}
		],
		fixtures: {
			good: (fx) => {
				fx.setup('helpdesk-lab');
				fx.replace('app.py', LOGIN_AS_SHIPPED, LOGIN_FIXED);
				fx.replace('app.py', CURRENT_USER_AS_SHIPPED, CURRENT_USER_FIXED);
				fx.replace('app.py', LOGOUT_AS_SHIPPED, LOGOUT_FIXED);
			},
			bad: (fx) => { fx.setup('helpdesk-lab'); }
		}
	}
};

export const browser = {};
