#!/usr/bin/env node
// Check a hands-on exercise. Runs the course's pinned scanners offline and probes your lab on 127.0.0.1 only.
//
//   node ~/security-course/practice/check.mjs 7.2             checks ~/security-practice/<the exercise's folder>
//   node ~/security-course/practice/check.mjs 7.2 --dir path  checks another folder
//   node ~/security-course/practice/check.mjs all             runs every check of helpdesk-lab again (a regression test)
//   node ~/security-course/practice/check.mjs --list          lists the exercises
//
// Needs Node 22 or later, and the tools from `node practice/tools.mjs install`. Exit 0 when every check
// passes, 1 otherwise.
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { LOCAL, inOrder, runLocal } from '../app/src/lib/check/index.js';
import { makeContext } from './lib/context.mjs';
import { PRACTICE_ROOT } from './setup.mjs';

if (Number(process.versions.node.split('.')[0]) < 22) {
	console.error(`This checker needs Node 22 or later; you have ${process.version}.`);
	process.exit(1);
}

const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(n); return i >= 0 ? args.splice(i, 2)[1] : null; };
const dirArg = flag('--dir');
const color = process.stdout.isTTY && !process.env.NO_COLOR;
const paint = (c, s) => (color ? `\x1b[${c}m${s}\x1b[0m` : s);

if (!args.length || args[0] === '--list' || args[0] === '-h' || args[0] === '--help') {
	console.log('Usage: node check.mjs <exercise> [--dir <folder>]\n\nExercises:');
	for (const [id, ex] of inOrder(Object.keys(LOCAL)).map((i) => [i, LOCAL[i]])) console.log(`  ${id.padEnd(8)} ${ex.title}  (~/security-practice/${ex.dir})`);
	process.exit(args.length ? 0 : 1);
}

const id = args[0];
if (id === 'all') {
	// Every lesson check of the helpdesk lab, each with its own fresh start. The capstone has its own command.
	const dir = resolve(dirArg || join(PRACTICE_ROOT, 'helpdesk-lab'));
	if (!existsSync(dir)) { console.error(`${dir} does not exist. Run: node practice/setup.mjs helpdesk-lab   (or pass --dir)`); process.exit(1); }
	let failed = 0;
	for (const i of inOrder(Object.keys(LOCAL)).filter((k) => k !== 'capstone' && LOCAL[k].dir === 'helpdesk-lab')) {
		const ctx = makeContext(dir);
		let res;
		try { res = await runLocal(i, ctx); } finally { ctx.close(); }
		const bad = res.filter((r) => !r.pass).length;
		if (bad) failed++;
		console.log(`${bad ? paint('31', '✗') : paint('32', '✓')} ${LOCAL[i].title}${bad ? `  (${bad} of ${res.length} fail; run: check.mjs ${i})` : ''}`);
	}
	console.log(failed ? `\n${failed} lesson${failed > 1 ? 's' : ''} to look at.` : '\nEvery fix still holds.');
	process.exit(failed ? 1 : 0);
}
const ex = LOCAL[id];
if (!ex) { console.error(`No check called "${id}". Run with --list to see them.`); process.exit(1); }
const dir = resolve(dirArg || join(PRACTICE_ROOT, ex.dir));
if (!existsSync(dir)) { console.error(`${dir} does not exist. Run: node practice/setup.mjs ${ex.dir}   (or pass --dir)`); process.exit(1); }

console.log(paint('1', ex.title));
console.log(paint('2', dir) + '\n');
const ctx = makeContext(dir);
let res;
try { res = await runLocal(id, ctx); } finally { ctx.close(); }
for (const r of res) {
	console.log(`${r.pass ? paint('32', '✓') : paint('31', '✗')} ${r.name}`);
	if (!r.pass) console.log(paint('2', `  ${r.error ? r.error : 'Hint: ' + r.hint}`));
}
const passed = res.filter((r) => r.pass).length;
console.log(`\n${passed} of ${res.length} checks pass.${passed === res.length ? ' Well done.' : ''}`);
process.exit(passed === res.length ? 0 : 1);
