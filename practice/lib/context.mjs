// Builds the `ctx` object local checks receive. Used by check.mjs and by the course's tests, so a check runs
// the same way on the learner's machine and in CI.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as scan from './scanners.mjs';
import { labRefuses, startLab } from './lab.mjs';

export function makeContext(dir) {
	let lab = null;
	const memo = new Map();
	const once = (key, f) => { if (!memo.has(key)) memo.set(key, f()); return memo.get(key); };
	return {
		dir,
		exists: (p) => existsSync(join(dir, p)),
		readFile: (p) => readFileSync(join(dir, p), 'utf8'),
		semgrep: (opts = {}) => once('semgrep:' + JSON.stringify(opts), () => scan.semgrep(dir, opts)),
		gitleaks: (opts = {}) => once('gitleaks:' + JSON.stringify(opts), () => scan.gitleaks(dir, opts)),
		osv: () => once('osv', () => scan.osv(dir)),
		trivy: (kind, target = '.', opts = {}) => once(`trivy:${kind}:${target}:${JSON.stringify(opts)}`, () => scan.trivy(kind, target, { cwd: dir, ...opts })),
		lab: async () => (lab ||= await startLab(dir)),
		/** True when the lab refuses to start on this address (it never gets that far: the refusal comes first). */
		labRefuses: (host) => labRefuses(dir, host),
		close: () => { lab?.stop(); }
	};
}
