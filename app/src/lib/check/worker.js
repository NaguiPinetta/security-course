// Web Worker: loads Pyodide once, then answers { id, kind, payload } messages with { id, result }.
// The first message must be { kind: 'init', indexURL, harness }. No framework code here.
let py = null;
let api = null;

async function init({ indexURL, harness }) {
	const { loadPyodide } = await import(/* @vite-ignore */ indexURL + 'pyodide.mjs');
	py = await loadPyodide({ indexURL });
	py.runPython(harness);
	api = py.globals.get('api');
	return { python: py.runPython('import sys; sys.version.split()[0]') };
}

self.onmessage = async ({ data }) => {
	const { id, kind } = data;
	try {
		const result = kind === 'init' ? await init(data) : JSON.parse(api(kind, JSON.stringify(data.payload)));
		self.postMessage({ id, result });
	} catch (e) {
		self.postMessage({ id, error: String(e && e.message ? e.message : e) });
	}
};
