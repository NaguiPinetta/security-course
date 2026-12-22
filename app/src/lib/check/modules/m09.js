// Checks for Module 9 · Secrets. Format: see ../README.md.
import { markdownSections } from '../text.js';

const SLUG = 'modules/m09-secrets/';

// settings.py as Lessons 9.2 and 9.5 leave it. The fixtures write the whole file, so no fake key appears here.
export const SETTINGS_FIXED = `import os

MAIL_API_KEY = os.environ["MAIL_API_KEY"]
MAIL_FROM = "helpdesk@example.com"
`;

export const PRE_COMMIT = `#!/bin/sh
exec "\${SECURITY_TOOLS:-$HOME/security-practice/.tools}/bin/gitleaks" git --pre-commit --staged --redact --no-banner -v
`;

const readsEnv = (ctx) => ctx.exists('settings.py') && /^MAIL_API_KEY\s*=\s*os\.(environ\[|environ\.get\(|getenv\()/m.test(ctx.readFile('settings.py'));
const filesClean = (ctx) => ctx.gitleaks({ history: false }).length === 0;

const DRILL = 'drill-note.md';
const DRILL_HEADINGS = ['Timeline', 'Revoke', 'Replace', 'Check for use', 'Clean up', 'Record'];
const SAMPLE_DRILL = `# Drill: mail key leaked in settings.py

## Timeline
Start 10:00, old key refused 10:04, end 10:20.

## Revoke
## Replace
## Check for use
## Clean up
## Record
`;

/** The commit that added a file: the one a history finding's fingerprint starts with. Used by the fixtures only. */
const addedIn = (dir, file) => process.getBuiltinModule('node:child_process').execFileSync('git', ['-C', dir, 'log', '--format=%H', '--diff-filter=A', '--', file], { encoding: 'utf8' }).trim();

export const local = {
	'9.2': {
		title: 'Lesson 9.2 · Finding secrets with gitleaks',
		dir: 'secrets-lab',
		needs: ['gitleaks'],
		checks: [
			{
				name: 'No secret is left in the files',
				test: filesClean,
				hint: 'Step 4: take the mail key out of settings.py. Step 9: oops.py must be out of the folder.'
			},
			{
				name: 'settings.py reads MAIL_API_KEY from the environment',
				test: readsEnv,
				hint: 'Step 4: MAIL_API_KEY = os.environ["MAIL_API_KEY"], with import os above it.'
			},
			{
				name: 'The history scan reports nothing unexplained',
				test: (ctx) => ctx.gitleaks().length === 0,
				hint: 'Step 6: copy each Fingerprint from your own report into .gitleaksignore. A new finding means a new secret was committed.'
			},
			{
				name: 'Both old findings are ignored by exact fingerprint, with a reason',
				test: (ctx) => {
					if (!ctx.exists('.gitleaksignore')) return false;
					const s = ctx.readFile('.gitleaksignore');
					return /^#.*revok/im.test(s) && /^[0-9a-f]{40}:notify\.py:github-pat:\d+\s*$/m.test(s) && /^[0-9a-f]{40}:settings\.py:generic-api-key:\d+\s*$/m.test(s);
				},
				hint: 'Step 6: a "#" line saying what was revoked, then the full fingerprint, for notify.py and for settings.py.'
			},
			{
				name: 'A pre-commit hook scans staged changes, and Git uses it',
				test: (ctx) => ctx.exists('.githooks/pre-commit') && /gitleaks"? git .*--staged/.test(ctx.readFile('.githooks/pre-commit')) && /hookspath\s*=\s*\.githooks\/?\s*$/im.test(ctx.readFile('.git/config')),
				hint: 'Step 7: write .githooks/pre-commit and run git config core.hooksPath .githooks in secrets-lab.'
			}
		],
		fixtures: {
			good: (fx) => {
				const dir = fx.setup('secrets-lab');
				fx.write('settings.py', SETTINGS_FIXED);
				fx.write('.gitleaksignore', `# 2026-12-22 alice: GitHub token in notify.py, revoked\n${addedIn(dir, 'notify.py')}:notify.py:github-pat:2\n# 2026-12-22 alice: mail key in settings.py, revoked\n${addedIn(dir, 'settings.py')}:settings.py:generic-api-key:2\n`);
				fx.write('.githooks/pre-commit', PRE_COMMIT);
				fx.replace('.git/config', '[core]\n', '[core]\n\thooksPath = .githooks\n');
			},
			bad: (fx) => { fx.setup('secrets-lab'); }
		}
	},
	'9.5': {
		title: 'Lesson 9.5 · A leaked-secret drill',
		dir: 'secrets-lab',
		needs: ['gitleaks'],
		checks: [
			{
				name: 'drill-note.md has a title and a heading for each step',
				test: (ctx) => ctx.exists(DRILL) && markdownSections(ctx.readFile(DRILL), DRILL_HEADINGS).ok,
				hint: 'Step 9: create drill-note.md in secrets-lab with the title and the six headings shown.'
			},
			{
				name: 'The timeline has a start and an end time',
				test: (ctx) => ctx.exists(DRILL) && ((ctx.readFile(DRILL).split(/^##\s+Timeline.*$/im)[1] || '').split(/^##\s/m)[0].match(/\b\d{1,2}:\d{2}\b/g) || []).length >= 2,
				hint: 'Step 9: under "## Timeline", write at least the start and end times as HH:MM.'
			},
			{
				name: 'settings.py reads the key from the environment',
				test: readsEnv,
				hint: 'Step 7: remove the key from settings.py and read MAIL_API_KEY from os.environ.'
			},
			{
				name: 'Neither the files nor the note hold a secret',
				test: filesClean,
				hint: 'Run gitleaks dir --redact -v on the folder. Write key IDs in the note, never keys.'
			}
		],
		fixtures: {
			good: (fx) => { fx.setup('secrets-lab'); fx.write('settings.py', SETTINGS_FIXED); fx.write(DRILL, SAMPLE_DRILL); },
			bad: (fx) => { fx.setup('secrets-lab'); }
		}
	}
};

const POLICY = `secrets:
  - name: helpdesk session key
    kind: signing key
    owner: alice
    store: cloud secret manager
    rotate_days: 180
    revoke: replace the key and restart the service
    used_by: [helpdesk]
  - name: mail API key
    kind: API key
    owner: bob
    store: cloud secret manager
    rotate_days: 90
    revoke: delete the old key at the mail provider
    used_by: [helpdesk]
  - name: notifier token
    kind: access token
    owner: carol
    store: CI secret settings
    rotate_days: 90
    revoke: delete the token in the account settings
    used_by: [notify.py]
`;

export const browser = {
	[SLUG + '9-4-rotation-and-revocation']: [
		{
			after: 'breaks it at step 5.',
			k: 'input',
			title: 'Check: your rotation policy',
			prompt: 'Paste your secrets.yaml for the lab (step 5 of Try it). Names, owners and places only, never values. The longest period allowed here is 180 days.',
			validator: 'rotationPolicy',
			args: { maxDays: 180 },
			placeholder: 'secrets:\n  - name: ...',
			sample: POLICY,
			wrong: POLICY.replace('store: cloud secret manager', 'store: .env in the repo')
		}
	]
};
