// A learner keeps every fix. This test applies the good answers of all lessons, in course order, to ONE practice
// folder and then runs every local check on it: a later fix must not break an earlier check.
import { describe, test, after } from 'node:test';
import { skip } from './ready.js';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { LOCAL, inOrder, runLocal } from '../src/lib/check/index.js';

const COURSE = resolve(import.meta.dirname, '../..');
process.env.SECURITY_TOOLS ||= join(COURSE, '.tools');
process.env.HELPDESK_PYTHON ||= join(COURSE, 'practice/helpdesk-lab/.venv/bin/python');
const { buildFixture } = await import('../../practice/lib/fixtures.mjs');
const { makeContext } = await import('../../practice/lib/context.mjs');
const { makePractice } = await import('../../practice/setup.mjs');

const base = mkdtempSync(join(tmpdir(), 'sb-all-'));
const ctxs = [];
after(() => ctxs.forEach((c) => c.close()));

const labs = {};
for (const id of inOrder(Object.keys(LOCAL))) (labs[LOCAL[id].dir] ||= []).push(id);

describe('all fixes together', { concurrency: 4, skip }, () => {
	for (const [lab, ids] of Object.entries(labs)) {
		const dir = makePractice(lab, join(base, lab), { quiet: true });
		const broken = {};
		for (const id of ids) {
			try { buildFixture(LOCAL[id], 'good', base, dir); } catch (e) { broken[id] = e.message; }
		}
		for (const id of ids) {
			test(`${lab}: check ${id} still passes with every fix in place`, async () => {
				assert.equal(broken[id], undefined, `the fix of ${id} no longer applies after earlier fixes: ${broken[id]}`);
				const ctx = makeContext(dir);
				ctxs.push(ctx);
				const r = await runLocal(id, ctx);
				ctx.close();
				assert.deepEqual(r.filter((x) => !x.pass).map((x) => x.name + (x.error ? ` (${x.error})` : '')), []);
			});
		}
	}
});
