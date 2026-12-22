// Page shape: every written lesson has the parts the app and the videos need.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '../..');
const mods = join(root, 'course/modules');
const strict = process.env.COURSE_COMPLETE !== '0';
const wordsIn = (s) => s.split(/\s+/).filter(Boolean).length;

const outline = [...readFileSync(join(root, 'course/SUMMARY.md'), 'utf8').matchAll(/\]\((modules\/[^)]+\/\d+-\d+-[^)]+\.md)\)/g)].map((m) => m[1]);
test('every lesson in the outline is written', { skip: !strict }, () => {
	assert.equal(outline.length, 101);
	assert.deepEqual(outline.filter((p) => !existsSync(join(root, 'course', p))), []);
});

for (const m of readdirSync(mods)) for (const f of readdirSync(join(mods, m)).filter((x) => /^\d+-\d+-/.test(x))) {
	test(`page shape: ${m}/${f}`, () => {
		const s = readFileSync(join(mods, m, f), 'utf8');
		for (const h of ['## 1 · The idea', '## 2 · Why it matters', '## 3 · Try it', '## 4 · On your service', '## 5 · Check yourself', '## 6 · Record note']) assert.ok(s.includes('\n' + h + '\n'), 'missing heading ' + h);
		assert.match(s, /^# Lesson \d+\.\d+ · /);
		assert.ok(s.includes('**Covers:**') && s.includes('**Does not cover:**'), 'Covers / Does not cover');
		assert.ok(s.includes('**What you should see:**'), 'What you should see');
		assert.ok(s.includes('<summary>Sources and further reading</summary>'), 'Sources block');
		const v = s.match(/<summary>Video script<\/summary>\n([\s\S]*?)<\/details>/);
		assert.ok(v, 'Video script block');
		const n = wordsIn(v[1]);
		assert.ok(n >= 350 && n <= 550, `video script is ${n} words (350 to 550)`);
		assert.ok(!/```|https?:|\]\(/.test(v[1]), 'the script is spoken text: no code fences, links or URLs');
		const body = wordsIn(s.slice(0, s.indexOf('<details>')));
		assert.ok(body >= 900 && body <= 2100, `page is ${body} words (about 1,000 to 1,600)`);
		const qs = s.split('## 5 · Check yourself')[1].split('## 6')[0].match(/^\d+\. .*\?.* \*\*.+\*\*$/gm) || [];
		assert.ok(qs.length >= 4, `${qs.length} check questions in the "1. Q? **A.**" shape`);
		assert.ok(existsSync(join(root, 'app/keys/modules', m, f)), 'no keys file');
	});
}
