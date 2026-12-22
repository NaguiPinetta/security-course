// Main-thread side of the in-browser Python runner. No framework code: any course can use it.
//
//   const runner = createRunner({ indexURL: 'https://site/pyodide/', harness: HARNESS_SOURCE });
//   await runner.syntax(code)            -> null | { line, col, msg, explain, ... }
//   await runner.run(code, { stdin, files }) -> { stdout, stderr, error }   (files: { 'path': 'text' })
//   await runner.check(code, tests, opts) -> { stdout, stderr, error, tests: [{ name, ok, msg }], passed, total, ok }
//
// Calls run one at a time. A call that takes longer than `timeout` ms (default 5000) ends the worker and
// resolves with error.type 'Timeout'; the next call starts a fresh worker (Python loads again).

export function createRunner({ indexURL, harness, timeout = 5000, onstatus = () => {} }) {
	let worker = null;
	let ready = null;
	let seq = 0;
	const pending = new Map();
	let queue = Promise.resolve();

	function start() {
		worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
		worker.onmessage = ({ data }) => {
			const p = pending.get(data.id);
			if (!p) return;
			pending.delete(data.id);
			data.error ? p.reject(new Error(data.error)) : p.resolve(data.result);
		};
		worker.onerror = (e) => {
			for (const p of pending.values()) p.reject(new Error(e.message || 'The Python worker stopped.'));
			pending.clear();
			worker = null;
			ready = null;
		};
		onstatus('loading');
		ready = send('init', { indexURL, harness }).then(
			(info) => { onstatus('ready', info); return info; },
			(e) => { onstatus('failed', e); ready = null; worker?.terminate(); worker = null; throw e; }
		);
		return ready;
	}

	function send(kind, extra) {
		const id = ++seq;
		return new Promise((resolve, reject) => {
			pending.set(id, { resolve, reject });
			worker.postMessage({ id, kind, ...extra });
		});
	}

	function call(kind, payload, limit) {
		const job = queue.then(async () => {
			if (!worker) start();
			await ready;
			let timer;
			const timed = new Promise((resolve) => {
				timer = setTimeout(() => {
					resolve({ timedOut: true }); // first, so the race below sees the time-out, not the dropped call
					worker.terminate();
					for (const p of pending.values()) p.resolve(null);
					pending.clear();
					worker = null;
					ready = null;
					onstatus('stopped');
				}, limit);
			});
			const r = await Promise.race([send(kind, { payload }), timed]);
			clearTimeout(timer);
			if (r && r.timedOut) {
				const secs = Math.round(limit / 1000);
				return {
					stdout: '', stderr: '', tests: [], passed: 0, total: 0, ok: false,
					error: { type: 'Timeout', msg: `Your code ran for more than ${secs} seconds and was stopped.`, explain: 'This usually means a loop that never ends: check that the loop condition becomes false, or that the loop variable changes.' }
				};
			}
			return r;
		});
		queue = job.catch(() => {});
		return job;
	}

	return {
		load: () => (worker ? ready : start()),
		syntax: (code) => call('syntax', { code }, 3000),
		run: (code, opts = {}) => call('run', { code, stdin: opts.stdin, files: opts.files }, opts.timeout ?? timeout),
		check: (code, tests, opts = {}) => call('check', { code, tests, stdin: opts.stdin, files: opts.files }, opts.timeout ?? timeout),
		get loaded() { return !!worker; },
		stop() { worker?.terminate(); worker = null; ready = null; }
	};
}
