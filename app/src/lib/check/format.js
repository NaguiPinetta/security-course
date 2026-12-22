// Parses one exercise file. Pure: no file access, no DOM, no framework.
//
// ---
// title: Make initials
// after: a phrase from the lesson card the exercise follows
// timeout: 5            (seconds, optional)
// stdin: ["Ada"]        (JSON list of input() answers, optional)
// files: {"notes/a.md": "text"}   (JSON object, optional: files in the exercise's folder)
// ---
// Prompt in Markdown...
// ```python starter      the code the editor starts with
// ```python tests        hidden tests: def test_x(): with helpers from harness.py
// ```python solution     a reference solution (must pass; shown after two failed checks)
// ```python wrong        a wrong answer (must fail); first line "# expect: <text in the failure message>"
//                        (repeat the wrong block for several wrong answers)

const BLOCK = /^```python (starter|tests|solution|wrong)[ \t]*\n([\s\S]*?)^```[ \t]*$/gm;

export function parseExercise(text) {
	const fm = text.match(/^---\n([\s\S]*?)\n---\n/);
	if (!fm) throw new Error('missing front matter');
	const meta = {};
	for (const line of fm[1].split('\n')) {
		const m = line.match(/^(\w+):\s*(.*)$/);
		if (!m) continue;
		let v = m[2].trim();
		try { v = JSON.parse(v); } catch { /* plain text */ }
		meta[m[1]] = v;
	}
	const body = text.slice(fm[0].length);
	const ex = { title: '', after: '', prompt: '', starter: '', tests: '', solution: '', wrong: [], timeout: 5, stdin: null, files: null, ...meta };
	ex.wrong = [];
	for (const m of body.matchAll(BLOCK)) {
		const code = m[2].replace(/\n$/, '');
		if (m[1] === 'wrong') {
			const e = code.match(/^# expect: (.*)\n/);
			ex.wrong.push({ code: e ? code.slice(e[0].length) : code, expect: e ? e[1].trim() : '' });
		} else ex[m[1]] = code;
	}
	ex.prompt = body.replace(BLOCK, '').trim();
	for (const k of ['title', 'after', 'tests', 'solution']) if (!ex[k]) throw new Error(`exercise has no ${k}`);
	return ex;
}

// What the browser needs (no solution-only fields beyond the solution itself, no wrong answers).
export const forBrowser = ({ wrong, ...ex }) => ex;
