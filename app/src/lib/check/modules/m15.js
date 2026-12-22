// Checks for Module 15 · Incident response. Format: see ../README.md.

const SLUG = 'modules/m15-incident-response/';

// The containment script Lesson 15.4 asks the learner to save as contain.py in the lab folder (same text).
export const CONTAIN = String.raw`"""Contain a leaked password: set a new one, end the user's sessions, drop pending reset codes."""
import argparse
import getpass
import sqlite3
import sys

from werkzeug.security import generate_password_hash


def main():
    p = argparse.ArgumentParser()
    p.add_argument("name")
    p.add_argument("--db", default="helpdesk.db")
    a = p.parse_args()
    # Never take the password as an argument: arguments show up in shell history and process lists.
    new = getpass.getpass("New password: ") if sys.stdin.isatty() else sys.stdin.readline().rstrip("\n")
    if len(new) < 12:
        sys.exit("Use at least 12 characters. Nothing was changed.")
    db = sqlite3.connect(a.db)
    with db:  # one transaction: all three changes, or none
        changed = db.execute("UPDATE users SET pw_hash = ?, session_version = session_version + 1 WHERE name = ?",
                             (generate_password_hash(new), a.name)).rowcount
        db.execute("DELETE FROM reset_codes WHERE name = ?", (a.name,))
    db.close()
    if changed != 1:
        sys.exit(f"No user called {a.name} in {a.db}.")
    print(f"{a.name}: password changed, session version raised, reset codes removed")


if __name__ == "__main__":
    main()
`;

const node = (m) => globalThis.process.getBuiltinModule('node:' + m); // no import: the app bundles this file
const OLD = 'carol-practice-pw', NEW = 'drill-new-passphrase-15';

/** Run a Python file or snippet with the lab's own Python (it has Werkzeug). */
function python(ctx, args, input = '') {
	const fs = node('fs'), path = node('path');
	const own = path.join(ctx.dir, '.venv', 'bin', 'python');
	const py = fs.existsSync(own) ? own : globalThis.process.env.HELPDESK_PYTHON || 'python3';
	const r = node('child_process').spawnSync(py, args, { cwd: ctx.dir, input, encoding: 'utf8', timeout: 30000, env: { ...globalThis.process.env, PYTHONDONTWRITEBYTECODE: '1' } });
	if (r.error) throw new Error(`Could not run Python: ${r.error.message}`);
	return r;
}

/** The checker's running lab and the throwaway database it uses. */
async function labAndDb(ctx) {
	const lab = await ctx.lab();
	const path = node('path');
	return { lab, db: path.join(path.dirname(lab.logFile), 'helpdesk.db') };
}

const contain = (ctx, db, password) => python(ctx, [node('path').resolve(ctx.dir, 'contain.py'), '--db', db, 'carol'], password + '\n');

function query(ctx, db, sql) {
	const r = python(ctx, ['-c', 'import json, sqlite3, sys\nprint(json.dumps(sqlite3.connect(sys.argv[1]).execute(sys.argv[2]).fetchall()))', db, sql]);
	if (r.status !== 0) throw new Error(`Could not read the database: ${r.stderr.trim().split('\n').pop()}`);
	return JSON.parse(r.stdout);
}

const signIn = async (lab, password) => (await lab.post('/login', { name: 'carol', password })).status;

/** Ask for a reset code, then contain carol once per run. */
const runs = new WeakMap();
function contained(ctx) {
	if (!runs.has(ctx)) {
		runs.set(ctx, (async () => {
			const { lab, db } = await labAndDb(ctx);
			await lab.post('/reset/request', { name: 'carol' });
			const codes = () => query(ctx, db, "SELECT count(*) FROM reset_codes WHERE name = 'carol'")[0][0];
			const before = codes();
			const r = contain(ctx, db, NEW);
			if (r.status !== 0) throw new Error(`contain.py failed: ${(r.stderr || r.stdout).trim().split('\n').pop()}`);
			return { lab, db, before, after: codes() };
		})());
	}
	return runs.get(ctx);
}

export const local = {
	'15.4': {
		title: 'Lesson 15.4 · Containment: take a leaked password out of use',
		dir: 'helpdesk-lab',
		needs: ['lab'],
		checks: [
			{
				name: 'A password under 12 characters is refused and changes nothing',
				test: async (ctx) => {
					if (!ctx.exists('contain.py')) return false;
					const { lab, db } = await labAndDb(ctx);
					return contain(ctx, db, 'too-short').status !== 0 && (await signIn(lab, OLD)) === 200;
				},
				hint: 'Step 4: save contain.py in the lab folder. It must stop before writing when the password has fewer than 12 characters.'
			},
			{
				name: 'The old password is refused and the new one works',
				test: async (ctx) => {
					if (!ctx.exists('contain.py')) return false;
					const { lab } = await contained(ctx);
					return (await signIn(lab, OLD)) === 401 && (await signIn(lab, NEW)) === 200;
				},
				hint: 'Step 4: contain.py reads the new password from standard input, stores generate_password_hash(new) and commits.'
			},
			{
				name: "Only carol's session version goes up",
				test: async (ctx) => {
					if (!ctx.exists('contain.py')) return false;
					const { db } = await contained(ctx);
					const v = Object.fromEntries(query(ctx, db, 'SELECT name, session_version FROM users'));
					return v.carol > 1 && v.alice === 1 && v.bob === 1;
				},
				hint: 'Step 4: the UPDATE adds 1 to session_version, with WHERE name = ? so other users keep their sessions.'
			},
			{
				name: 'A pending reset code for carol is removed',
				test: async (ctx) => {
					if (!ctx.exists('contain.py')) return false;
					const { before, after } = await contained(ctx);
					return before === 1 && after === 0;
				},
				hint: 'Step 4: DELETE FROM reset_codes WHERE name = ?, in the same transaction. A code still in the table is a second way in.'
			}
		],
		fixtures: {
			good: (fx) => { fx.setup('helpdesk-lab'); fx.write('contain.py', CONTAIN); },
			bad: (fx) => { fx.setup('helpdesk-lab'); }
		}
	}
};

export const browser = {
	[SLUG + '15-2-preparation-and-runbooks']: [
		{
			after: 'Here is the shape of the runbook in the',
			k: 'input',
			title: 'Check: your runbook',
			prompt: 'Paste your filled incident runbook (step 7). The check looks for a title and the eight sections. It does not judge the content: a colleague does that.',
			validator: 'runbook',
			placeholder: '# Incident runbook: ...',
			sample: '# Incident runbook: practice lab\n\n## Roles\n\nFilled in for the lab.\n\n## Contacts\n\nFilled in for the lab.\n\n## Preparation\n\nFilled in for the lab.\n\n## Identification\n\nFilled in for the lab.\n\n## Containment\n\nFilled in for the lab.\n\n## Eradication\n\nFilled in for the lab.\n\n## Recovery\n\nFilled in for the lab.\n\n## Lessons learned\n\nFilled in for the lab.\n\n',
			wrong: '# Incident runbook: practice lab\n\n## Roles\n\nLead: me.\n\n## Contacts\n\nowner@example.com\n'
		}
	],
	[SLUG + '15-6-lessons-learned-and-a-tabletop-exercise']: [
		{
			after: 'The **review note** has seven parts',
			k: 'input',
			title: 'Check: your review note',
			prompt: 'Paste review.md from the exercise. The check looks for a title and the seven headings. It does not judge the content: a colleague does that.',
			validator: 'markdownSections',
			args: ['Summary', 'Timeline', 'Impact', 'What went well', 'What went badly', 'Contributing causes', 'Actions'],
			placeholder: '# Review: ...',
			sample: '# Review: leaked mail key (tabletop)\n\n## Summary\n\nSample text.\n\n## Timeline\n\nSample text.\n\n## Impact\n\nSample text.\n\n## What went well\n\nSample text.\n\n## What went badly\n\nSample text.\n\n## Contributing causes\n\nSample text.\n\n## Actions\n\nSample text.\n\n',
			wrong: '# Review: leaked mail key (tabletop)\n\n## Summary\n\nThe key was visible in a CI log.\n\n## Actions\n\nBe more careful.\n'
		}
	]
};
