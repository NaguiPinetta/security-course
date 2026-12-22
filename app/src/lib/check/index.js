// The checks component: browser validators (validators.js and the files it imports), the in-browser Python
// runner (runner.js, worker.js, harness.py), and the per-module exercise registry (modules/mNN.js).
// Self-contained: imports nothing from the rest of the app.
import * as m00 from './modules/m00.js';
import * as m01 from './modules/m01.js';
import * as m02 from './modules/m02.js';
import * as m03 from './modules/m03.js';
import * as m04 from './modules/m04.js';
import * as m05 from './modules/m05.js';
import * as m06 from './modules/m06.js';
import * as m07 from './modules/m07.js';
import * as m08 from './modules/m08.js';
import * as m09 from './modules/m09.js';
import * as m10 from './modules/m10.js';
import * as m11 from './modules/m11.js';
import * as m12 from './modules/m12.js';
import * as m13 from './modules/m13.js';
import * as m14 from './modules/m14.js';
import * as m15 from './modules/m15.js';
import * as m16 from './modules/m16.js';
import * as m17 from './modules/m17.js';
import { makeCapstone } from './modules/capstone.js';

const ALL = [m00, m01, m02, m03, m04, m05, m06, m07, m08, m09, m10, m11, m12, m13, m14, m15, m16, m17];

/**
 * Local exercises: id ("7.2") -> { title, dir, needs: ['semgrep', 'lab', ...],
 *   checks: [{ name, test(ctx) -> boolean | Promise<boolean>, hint }], fixtures: { good(fx), bad(fx) } }
 * ctx (built by practice/check.mjs and the tests): { dir, exists, readFile, semgrep(opts), gitleaks(opts),
 *   osv(), trivy(kind, target, opts), lab() -> started lab (shared by the checks of one run) }
 */
const LESSONS = Object.assign({}, ...ALL.map((m) => m.local || {}));
/** Exercise ids in course order; "capstone" comes last. */
export const inOrder = (ids) => [...ids].sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
export const LOCAL = { ...LESSONS, ...makeCapstone(inOrder(Object.keys(LESSONS)).map((id) => [id, LESSONS[id]])) };

/** Browser exercises: lesson slug -> [{ after, k: 'input', title, prompt, validator, args, placeholder, sample, wrong }] */
export const BROWSER = Object.assign({}, ...ALL.map((m) => m.browser || {}));

/** Run one local exercise; checks run in order and an error in one is reported, not thrown. */
export async function runLocal(id, ctx) {
	const ex = LOCAL[id];
	if (!ex) return null;
	const out = [];
	for (const c of ex.checks) {
		let pass = false, error = null;
		try { pass = !!(await c.test(ctx)); } catch (e) { error = e.message; }
		out.push({ name: c.name, pass, hint: c.hint, error });
	}
	return out;
}
