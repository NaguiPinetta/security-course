<script module>
	// One Python runner per page, shared by every exercise card. Python loads when the first card shows.
	import { createRunner } from '#lib/check/runner.js';
	import HARNESS from '#lib/check/harness.py?raw';
	let shared = null;
	const listeners = new Set();
	let status = 'idle';
	function getRunner(indexURL) {
		shared ||= createRunner({ indexURL, harness: HARNESS, onstatus: (s) => { status = s; listeners.forEach((f) => f(s)); } });
		return shared;
	}
</script>

<script>
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import config from '../../../course.config.js';
	import Md from './Md.svelte';
	import { store } from '#lib/store.js';
	const base = resolve('/').replace(/\/$/, ''); // the site's address without the last slash

	let { card, onresult } = $props();
	const key = `code:${card.id}`;

	let host, view, cm;
	let runner = null;
	let st = $state(status);
	let busy = $state(false);
	let syn = $state(null); // null = unknown, false = clean, object = error
	let result = $state(null);
	let mode = $state('');
	let checks = $state(0);
	let solved = $state(false);
	let showSol = $state(false);
	let synT, synSeq = 0;

	const code = () => view?.state.doc.toString() ?? '';

	function setCode(text) {
		view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: text } });
	}

	async function syntaxCheck() {
		if (!runner || st !== 'ready') return;
		const n = ++synSeq;
		const r = await runner.syntax(code()).catch(() => undefined);
		if (n !== synSeq || r === undefined) return;
		syn = r || false;
		if (cm && view) {
			const diags = [];
			if (r && r.line) {
				const doc = view.state.doc;
				const line = doc.line(Math.min(Math.max(r.line, 1), doc.lines));
				const from = Math.min(line.from + Math.max((r.col || 1) - 1, 0), line.to);
				diags.push({ from, to: Math.max(from + 1, Math.min(line.to, from + 1)), severity: 'error', message: `${r.msg}. ${r.explain}` });
			}
			view.dispatch(cm.setDiagnostics(view.state, diags));
		}
	}

	function warm() {
		runner = getRunner(new URL(`${base}/${config.pyodide || 'pyodide/'}`, location.href).href);
		runner.load().then(syntaxCheck, () => {});
	}

	onMount(() => {
		const onStatus = (s) => { st = s; if (s === 'ready') syntaxCheck(); };
		listeners.add(onStatus);
		let io, alive = true;
		(async () => {
			const [{ EditorView, basicSetup }, { python }, lint, { keymap }, { indentWithTab }] = await Promise.all([
				import('codemirror'), import('@codemirror/lang-python'), import('@codemirror/lint'), import('@codemirror/view'), import('@codemirror/commands')
			]);
			if (!alive) return;
			cm = lint;
			const theme = EditorView.theme({
				'&': { fontSize: '15px', background: 'var(--bg)', color: 'var(--ink)', border: '1px solid var(--line)' },
				'&.cm-focused': { outline: '2px solid var(--ink)', outlineOffset: '-1px' },
				'.cm-content': { fontFamily: 'var(--mono)', caretColor: 'var(--ink)', padding: '10px 0' },
				'.cm-gutters': { background: 'var(--soft)', color: 'var(--mut)', border: 'none' },
				'.cm-activeLine, .cm-activeLineGutter': { background: 'color-mix(in srgb, var(--soft) 70%, transparent)' },
				'.cm-scroller': { minHeight: '150px', maxHeight: '420px' }
			});
			view = new EditorView({
				doc: store.get(key, null) ?? card.starter,
				parent: host,
				extensions: [
					basicSetup, python(), keymap.of([indentWithTab]), lint.lintGutter(), theme,
					EditorView.contentAttributes.of({ 'aria-label': `Python code for: ${card.title}` }),
					EditorView.updateListener.of((u) => {
						if (!u.docChanged) return;
						store.set(key, code());
						clearTimeout(synT);
						synT = setTimeout(syntaxCheck, 350);
					})
				]
			});
			if (store.get(key + ':ok', false)) solved = true;
			io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { warm(); io.disconnect(); } }, { rootMargin: '200px' });
			io.observe(host);
		})();
		return () => { alive = false; listeners.delete(onStatus); io?.disconnect(); view?.destroy(); };
	});

	async function go(kind) {
		if (!runner) warm();
		busy = true; mode = kind; result = null;
		try {
			result = kind === 'run'
				? await runner.run(code(), { stdin: card.stdin, files: card.files, timeout: card.timeout * 1000 })
				: await runner.check(code(), card.tests, { stdin: card.stdin, files: card.files, timeout: card.timeout * 1000 });
		} catch (e) {
			result = { error: { type: 'Error', msg: String(e.message || e), explain: 'Python could not start in this browser. Reload the page and try again.' } };
		}
		busy = false;
		if (kind === 'check') {
			checks++;
			if (result.ok) { solved = true; store.set(key + ':ok', true); }
			onresult?.(result.ok ? 1 : 0, 1);
		}
	}

	function reset() { setCode(card.starter); result = null; }
	const STATUS = { idle: 'Python loads when you get here', loading: 'Loading Python in your browser (about 13 MB, once per visit)…', ready: '', stopped: 'Python was stopped and will restart on the next run', failed: 'Python could not load. Check your connection and reload.' };
</script>

<h2>{card.title}</h2>
<Md html={card.promptHtml} />
<div class="ed" bind:this={host}></div>
<p class="syn" class:bad={syn} aria-live="polite">
	{#if st !== 'ready'}<span class="mut">{STATUS[st]}</span>
	{:else if syn}<b>Line {syn.line}: {syn.msg}.</b> {syn.explain}
	{:else if syn === false}<span class="mut">No syntax errors</span>{/if}
</p>
<div class="ctl">
	<div class="row">
		<button class="btn" onclick={() => go('run')} disabled={busy}>Run</button>
		<button class="btn solid" onclick={() => go('check')} disabled={busy}>Check</button>
		<button class="btn" onclick={reset} disabled={busy}>Reset</button>
		{#if (checks >= 2 || solved) && card.solution}<button class="btn" onclick={() => (showSol = !showSol)}>{showSol ? 'Hide' : 'Show'} a solution</button>{/if}
	</div>
	{#if busy}<span class="mono mut">{st === 'ready' ? 'Running…' : 'Starting Python…'}</span>{:else if solved}<span class="mono okt">Solved</span>{/if}
</div>

{#if result}
	<div class="out" aria-live="polite">
		{#if result.stdout || result.stderr}<pre class="term">{result.stdout}{#if result.stderr}<span class="err">{result.stderr}</span>{/if}</pre>{:else if mode === 'run' && !result.error}<p class="mut">The program ran and printed nothing.</p>{/if}
		{#if result.error}
			<div class="box badb">
				<b>{result.error.type}{result.error.line ? ` on line ${result.error.line}` : ''}</b>{#if result.error.msg}: {result.error.msg}{/if}
				{#if result.error.source}<pre class="src">{result.error.source}</pre>{/if}
				<p>{result.error.explain}</p>
				{#if mode === 'check' && result.total}<p class="mut">Fix this first; the {result.total} hidden tests run after your code runs without errors.</p>{/if}
			</div>
		{/if}
		{#if mode === 'check' && result.tests?.length}
			<p class="sum" class:okt={result.ok}>{result.ok ? `All ${result.total} tests pass.` : `${result.passed} of ${result.total} tests pass.`}</p>
			<ul class="tests">
				{#each result.tests as t}
					<li class:ok={t.ok}><span class="mark mono">{t.ok ? 'pass' : 'fail'}</span><span><b>{t.name}</b>{#if !t.ok && t.msg}<br />{t.msg}{/if}</span></li>
				{/each}
			</ul>
		{/if}
	</div>
{/if}
{#if showSol}<pre class="sol"><code>{card.solution}</code></pre><p class="mut small">One way to solve it. Yours can differ and still pass.</p>{/if}

<style>
	.ed{margin:4px 0 0}
	.syn{font-size:14px;margin:8px 0 0;min-height:22px}
	.syn.bad{color:var(--bad)}
	.mut{color:var(--mut)}
	.row{display:flex;gap:8px;flex-wrap:wrap}
	.ctl{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap}
	.ctl .mono{font-size:13px}
	.okt{color:var(--ok)}
	.out{margin-top:14px}
	.term{background:var(--soft);border:1px solid var(--line);padding:10px 12px;font:14px/1.5 var(--mono);white-space:pre-wrap;overflow-wrap:anywhere;max-height:260px;overflow:auto;margin:0 0 10px}
	.err{color:var(--bad)}
	.box{border:1px solid var(--bad);background:var(--badbg);padding:10px 14px;font-size:15px;margin-bottom:10px}
	.box p{margin:6px 0 0}
	.src{font:14px var(--mono);margin:6px 0 0;white-space:pre-wrap;overflow-wrap:anywhere}
	.sum{font-weight:600;margin:4px 0 6px}
	.tests{list-style:none;padding:0;margin:0;display:grid;gap:6px}
	.tests li{display:grid;grid-template-columns:44px 1fr;gap:8px;border:1px solid var(--line);padding:8px 10px;font-size:15px}
	.tests li .mark{color:var(--bad);font-size:13px}
	.tests li.ok .mark{color:var(--ok)}
	.sol{background:var(--soft);border:1px solid var(--line);padding:12px;overflow-x:auto;font:14px var(--mono);margin:12px 0 4px}
	.small{font-size:14px}
</style>
