// Links. Inside the course every relative link must point at a page in the outline (written or planned).
// Links to sibling courses use their Pages URL; this test maps each one to the sibling repo on this machine
// and lists the targets that don't exist yet, so a later wave can fix them. Missing sibling pages are reported,
// not failed: those courses are still being written.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, normalize, relative, resolve } from 'node:path';

const course = resolve(import.meta.dirname, '../../course');
const siblings = resolve(import.meta.dirname, '../../..');
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : e.name.endsWith('.md') ? [join(d, e.name)] : []));
const summary = readFileSync(join(course, 'SUMMARY.md'), 'utf8');
const planned = new Set([...summary.matchAll(/\]\(([^)]+\.md)\)/g)].map((m) => normalize(m[1])));
const LINK = /\]\(([^)\s]+)\)/g;

test('relative links point at pages in the outline', () => {
	const bad = [];
	for (const f of walk(course)) {
		for (const [, href] of readFileSync(f, 'utf8').matchAll(LINK)) {
			if (/^(https?:|mailto:|#)/.test(href)) continue;
			const target = normalize(relative(course, resolve(dirname(f), href.split('#')[0])));
			if (!planned.has(target) && !existsSync(join(course, target))) bad.push(`${relative(course, f)} → ${href}`);
		}
	}
	assert.deepEqual(bad, []);
});

test('links to sibling courses: report targets that do not exist yet', (t) => {
	const missing = new Set();
	for (const f of walk(course)) {
		for (const [, href] of readFileSync(f, 'utf8').matchAll(LINK)) {
			const m = href.match(/^https:\/\/naguipinetta\.github\.io\/([\w-]+)\/learn\/([^#?]+)/);
			if (!m) continue;
			const repo = m[1] === 'system-design-course' ? 'system-design-course-public' : m[1];
			const page = join(siblings, repo, 'course', m[2].replace(/\/$/, '') + '.md');
			if (!existsSync(page)) missing.add(`${m[1]}/${m[2]}`);
		}
	}
	if (missing.size) t.diagnostic(`not written yet: ${[...missing].sort().join(', ')}`);
	assert.ok(true);
});
