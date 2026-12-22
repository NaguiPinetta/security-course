#!/usr/bin/env node
// Make a practice folder: a fresh copy of a starting state, as its own git repository.
//
//   node practice/setup.mjs helpdesk-lab              copies the lab to ~/security-practice/helpdesk-lab
//                                                     and makes its Python environment (.venv, Flask)
//   node practice/setup.mjs secrets-lab | deps-lab    the generated labs of Modules 9 and 10
//   node practice/setup.mjs helpdesk-lab --to <dir>   somewhere else
//   node practice/setup.mjs --venv <dir>              only (re)make the Python environment of a lab copy
//
// It refuses to write into a folder that already exists, and it never deletes anything. To start an exercise
// again, rename your old folder first (for example helpdesk-lab-old).
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { buildDepsLab, buildSecretsLab } from './lib/generated-labs.mjs';

export const PRACTICE_ROOT = process.env.PRACTICE_ROOT || join(homedir(), 'security-practice');
const TEMPLATES = { 'helpdesk-lab': resolve(import.meta.dirname, 'helpdesk-lab') };
// Labs written by code instead of copied: their fake secrets and old package versions never sit in the course repo.
const BUILDERS = { 'secrets-lab': buildSecretsLab, 'deps-lab': buildDepsLab };
const SKIP = new Set(['.venv', '.check', '__pycache__', 'helpdesk.db', 'helpdesk.log', '.DS_Store']);

const GIT_ENV = { GIT_AUTHOR_NAME: 'Practice', GIT_AUTHOR_EMAIL: 'practice@example.invalid', GIT_COMMITTER_NAME: 'Practice', GIT_COMMITTER_EMAIL: 'practice@example.invalid' };

/** Copy a template into `dest` and commit it as the starting point. Returns dest. */
export function makePractice(name, dest, { quiet = false } = {}) {
	const src = TEMPLATES[name];
	const build = BUILDERS[name];
	if (!src && !build) throw new Error(`No starting state called "${name}". Known: ${[...Object.keys(TEMPLATES), ...Object.keys(BUILDERS)].join(', ')}`);
	if (existsSync(dest)) throw new Error(`${dest} already exists. Rename it first (nothing is ever overwritten).`);
	mkdirSync(dest, { recursive: true });
	if (src) cpSync(src, dest, { recursive: true, filter: (p) => !SKIP.has(basename(p)) });
	const git = (...a) => execFileSync('git', ['-C', dest, ...a], { stdio: 'pipe', env: { ...process.env, ...GIT_ENV } });
	git('init', '-q', '-b', 'main');
	const commit = (msg) => { git('add', '-A'); git('commit', '-q', '--no-verify', '-m', msg); };
	if (build) build(dest, commit);
	else commit(`Starting state: ${name}`);
	if (!quiet) console.log(`Made ${dest} (a git repo; its history is the starting state).`);
	return dest;
}

/** Make the lab's own virtual environment with the pinned requirements (needs network once). */
export function makeVenv(dir) {
	const venv = join(dir, '.venv');
	if (!existsSync(venv)) execFileSync('python3', ['-m', 'venv', venv], { stdio: 'inherit' });
	execFileSync(join(venv, 'bin', 'pip'), ['install', '--disable-pip-version-check', '-q', '-r', join(dir, 'requirements.txt')], { stdio: 'inherit' });
}

if (process.argv[1] && realpathSync(process.argv[1]) === import.meta.filename) {
	const args = process.argv.slice(2);
	const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args.splice(i, 2)[1] : null; };
	try {
		const venvOnly = opt('--venv');
		if (venvOnly) { makeVenv(resolve(venvOnly)); console.log('Python environment ready.'); process.exit(0); }
		const name = args[0];
		if (!name) { console.log('Usage: node practice/setup.mjs helpdesk-lab | secrets-lab | deps-lab  [--to <folder>]  |  --venv <folder>'); process.exit(1); }
		const dest = resolve(opt('--to') || join(PRACTICE_ROOT, name));
		makePractice(name, dest);
		if (name === 'helpdesk-lab') { makeVenv(dest); console.log(`Start it with: cd ${dest} && .venv/bin/python app.py`); }
	} catch (e) { console.error(e.message); process.exit(1); }
}
