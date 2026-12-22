// Checks for Module 3 · Cryptography for builders. Format: see ../README.md.

// The reset code in helpdesk-lab as shipped, and the fix Lesson 3.6 asks for.
export const RESET_AS_SHIPPED = `code = str(random.randint(0, 999999))`;
export const RESET_FIXED = `code = secrets.token_urlsafe(32)`;

const NEW_PASSWORD = 'a-new-practice-password';

/** Ask for a reset for alice and read the code the lab wrote to its output (its stand-in for email). */
async function requestCode(lab) {
	const seen = () => [...lab.log().matchAll(/reset code for alice: (\S+)/g)].map((m) => m[1]);
	const before = seen().length;
	const r = await lab.post('/reset/request', { name: 'alice' });
	if (r.status !== 200) throw new Error(`/reset/request answered HTTP ${r.status}; it should answer 200.`);
	for (let i = 0; i < 40 && seen().length === before; i++) await new Promise((done) => setTimeout(done, 50));
	if (seen().length === before) throw new Error('The lab did not print "reset code for alice: ..." in its output. Keep the print line.');
	return seen().at(-1);
}

export const local = {
	'3.6': {
		title: 'Lesson 3.6 · Randomness: make the reset code unguessable',
		dir: 'helpdesk-lab',
		needs: ['semgrep', 'lab'],
		checks: [
			{
				name: 'Semgrep finds no secret made with the random module in app.py',
				test: (ctx) => ctx.semgrep({ only: ['course.python.weak-random-for-secrets'] }).filter((f) => f.path.endsWith('app.py')).length === 0,
				hint: 'Step 6: make the code with secrets.token_urlsafe(32), not with random.'
			},
			{
				name: 'The reset code is at least 32 characters long',
				test: async (ctx) => (await requestCode(await ctx.lab())).length >= 32,
				hint: 'Step 6: secrets.token_urlsafe(32) gives 43 characters. Save app.py, then run the check again.'
			},
			{
				name: 'The reset still works with the new code',
				test: async (ctx) => {
					const lab = await ctx.lab();
					const code = await requestCode(lab);
					const r = await lab.post('/reset/confirm', { name: 'alice', code, password: NEW_PASSWORD });
					if (r.status !== 200) return false;
					return (await lab.post('/login', { name: 'alice', password: NEW_PASSWORD })).status === 200;
				},
				hint: 'The code you store in reset_codes must be the same one you print. Change only the line that makes the code.'
			}
		],
		fixtures: {
			good: (fx) => { fx.setup('helpdesk-lab'); fx.replace('app.py', RESET_AS_SHIPPED, RESET_FIXED); },
			bad: (fx) => { fx.setup('helpdesk-lab'); }
		}
	}
};

export const browser = {};
