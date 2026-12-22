// Every in-browser exercise: it parses, its solution passes in real Python (Pyodide in Node), its starter
// does not, and each wrong answer fails with the message it promises. Plus harness unit cases.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { parseExercise } from '../src/lib/check/format.js';
import { createNodeRunner } from '../src/lib/check/node.js';
import { toCards } from '../src/lib/cards.js';

const root = join(import.meta.dirname, '../../exercises');
const course = join(import.meta.dirname, '../../course');
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : e.name.endsWith('.md') ? [join(d, e.name)] : []));
const msgs = (r) => [r.error && `${r.error.type} ${r.error.msg} ${r.error.explain}`, ...(r.tests || []).filter((t) => !t.ok).map((t) => t.msg)].filter(Boolean).join(' | ');

let py;
before(async () => { py = await createNodeRunner(); });

test('runner uses Python 3.14 from the pinned Pyodide', () => assert.match(py.python, /^3\.14\./));

test('syntax errors come back with line, column and an explanation', () => {
	const r = py.syntax('for i in range(3)\n    print(i)');
	assert.equal(r.line, 1);
	assert.equal(r.type, 'SyntaxError');
	assert.match(r.explain, /colon/);
	assert.equal(py.syntax('print("ok")'), null);
	assert.match(py.syntax('if True:\nprint(1)').explain, /indented/);
	assert.match(py.syntax('x = "abc').explain, /closing quote/);
});

test('runtime errors point at the learner line and explain', () => {
	const r = py.run('a = 1\nb = c + 1');
	assert.equal(r.error.type, 'NameError');
	assert.equal(r.error.line, 2);
	assert.equal(r.error.source, 'b = c + 1');
	assert.match(r.error.explain, /`c`/);
	assert.match(py.run('print("n=" + 3)').error.explain, /str\(\)/);
});

test('input() is scripted and echoed; running out is explained', () => {
	const r = py.run('n = input("Name? ")\nprint("Hi", n)', { stdin: ['Ada'] });
	assert.equal(r.stdout, 'Name? Ada\nHi Ada\n');
	assert.equal(py.run('input()').error.type, 'EOFError');
});

test('check reports each test, and a print-instead-of-return hint', () => {
	const tests = 'def test_a():\n    """adds"""\n    expect_call("add", [2, 3], 5)\n';
	assert.equal(py.check('def add(a, b):\n    return a + b', tests).ok, true);
	const r = py.check('def add(a, b):\n    print(a + b)', tests);
	assert.equal(r.ok, false);
	assert.match(r.tests[0].msg, /returned None.*return/);
	assert.match(py.check('x = 1', tests).tests[0].msg, /does not define `add`/);
	assert.match(py.check('def add(a, b):\n    return a / 0', tests).tests[0].msg, /ZeroDivisionError.*line 2/);
});

test('a learner error inside a test that calls learner code is reported as the learner\'s', () => {
	const r = py.check('def f(n):\n    raise ValueError("negative")', 'def test_a():\n    f(-1)');
	assert.match(r.tests[0].msg, /^Your code raised ValueError: negative \(line 2 of your code\)/);
});

test('files: each run gets a fresh folder with the exercise files; imports and writes work', () => {
	const files = { 'notes/a.md': 'alpha beta', 'notes/b.md': 'gamma', 'kb/__init__.py': '', 'kb/util.py': 'def shout(s):\n    return s.upper()\n' };
	const code = 'from pathlib import Path\nfrom kb.util import shout\nnames = sorted(p.name for p in Path("notes").glob("*.md"))\nPath("out.txt").write_text(shout(Path("notes/a.md").read_text()), encoding="utf-8")\nprint(names)';
	const tests = 'def test_written():\n    expect(read_file("out.txt"), "ALPHA BETA")\ndef test_missing():\n    try:\n        read_file("nope.txt")\n    except Fail as e:\n        assert "did not create" in str(e)\n';
	const r = py.check(code, tests, { files });
	assert.equal(r.ok, true, JSON.stringify(r));
	assert.equal(r.stdout, "['a.md', 'b.md']\n");
	// nothing survives: the next run sees no files and no cached module
	const again = py.run('from pathlib import Path\nprint(Path("out.txt").exists())\nimport kb.util');
	assert.equal(again.stdout, 'False\n');
	assert.equal(again.error.type, 'ModuleNotFoundError');
});

test('output is capped so a print loop cannot flood the page', () => {
	const r = py.run('for i in range(100000):\n    print("xxxxxxxxxx")');
	assert.ok(r.stdout.length <= 20000);
});

const files = existsSync(root) ? walk(root) : [];
test('there are exercises', () => assert.ok(files.length > 0));

for (const f of files) {
	const rel = relative(root, f);
	test(`exercise: ${rel}`, () => {
		const ex = parseExercise(readFileSync(f, 'utf8'));
		assert.ok(ex.starter, 'no starter');
		assert.ok(ex.wrong.length >= 1, 'needs at least one wrong answer');
		const lesson = join(course, dirname(rel) + '.md');
		assert.ok(existsSync(lesson), 'no lesson at ' + dirname(rel));
		const { cards } = toCards(readFileSync(lesson, 'utf8'));
		assert.ok(cards.some((c) => (c.md || '').includes(ex.after)), `after: text not in any card: "${ex.after}"`);
		const opts = { stdin: ex.stdin, files: ex.files };
		const good = py.check(ex.solution, ex.tests, opts);
		assert.equal(good.ok, true, 'solution fails: ' + msgs(good));
		assert.equal(py.syntax(ex.starter), null, 'starter has a syntax error');
		assert.equal(py.check(ex.starter, ex.tests, opts).ok, false, 'starter already passes');
		for (const w of ex.wrong) {
			const r = py.check(w.code, ex.tests, opts);
			assert.equal(r.ok, false, 'wrong answer passes: ' + w.code.slice(0, 60));
			if (w.expect) assert.ok(msgs(r).includes(w.expect), `message "${w.expect}" not in: ${msgs(r)}`);
		}
	});
}
