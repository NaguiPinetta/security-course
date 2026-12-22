// The same harness in Node, through the pyodide npm package. For tests and other courses' CI.
// No time limit here: Node tests must not contain endless loops (the browser runner handles those).
import { readFileSync } from 'node:fs';
import { loadPyodide } from 'pyodide';

const HARNESS = readFileSync(new URL('./harness.py', import.meta.url), 'utf8');

export async function createNodeRunner() {
	const py = await loadPyodide();
	py.runPython(HARNESS);
	const api = py.globals.get('api');
	const call = (kind, payload) => JSON.parse(api(kind, JSON.stringify(payload)));
	return {
		python: py.runPython('import sys; sys.version.split()[0]'),
		syntax: (code) => call('syntax', { code }),
		run: (code, opts = {}) => call('run', { code, stdin: opts.stdin, files: opts.files }),
		check: (code, tests, opts = {}) => call('check', { code, tests, stdin: opts.stdin, files: opts.files })
	};
}
