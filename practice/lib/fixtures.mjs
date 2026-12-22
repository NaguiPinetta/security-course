// Builds an exercise's good or bad fixture folder, for the course's tests (and for maintainers who want to
// see what a passing answer looks like). fx.setup copies a starting state; fx.replace edits a file and fails
// loudly if the text to replace is not there, so fixtures can't silently drift from the lab.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { makePractice } from '../setup.mjs';

/** With `existing`, the edits go into that folder and setup is skipped (used by the all-fixes-together test). */
export function buildFixture(ex, kind, root, existing = null) {
	let dir = existing;
	const fx = {
		/** True when the folder already has the fixes of other lessons (the all-fixes-together test). */
		existing: !!existing,
		/** The text of a ready file of the security kit. */
		kit: (file) => readFileSync(resolve(import.meta.dirname, '../../course/kit/files', file), 'utf8'),
		setup: (name) => { if (existing || dir) return dir; dir = makePractice(name, join(root, ex.dir), { quiet: true }); return dir; },
		replace: (file, from, to) => {
			const p = join(dir, file);
			const s = readFileSync(p, 'utf8');
			if (!s.includes(from)) throw new Error(`fixture: text to replace not found in ${file}`);
			writeFileSync(p, s.replace(from, to));
		},
		exists: (file) => existsSync(join(dir, file)),
		read: (file) => readFileSync(join(dir, file), 'utf8'),
		write: (file, text) => { mkdirSync(dirname(join(dir, file)), { recursive: true }); writeFileSync(join(dir, file), text); }
	};
	ex.fixtures[kind](fx);
	return dir;
}
