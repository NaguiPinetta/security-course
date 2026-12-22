// Generic browser-level checks kept from the Git course: YAML, workflow shape, Markdown sections.
// Every validator returns { ok, messages: [{ level: 'error' | 'warn' | 'ok', text }] }.
import { parseDocument } from 'yaml';

const result = (messages) => ({ ok: !messages.some((m) => m.level === 'error'), messages });
const err = (text) => ({ level: 'error', text });
const warn = (text) => ({ level: 'warn', text });
const good = (text) => ({ level: 'ok', text });

// ---------- YAML, workflows, dependabot, CODEOWNERS, Markdown ----------
export function yaml(text) {
	const doc = parseDocument(text, { prettyErrors: true });
	const m = [];
	for (const e of doc.errors) m.push(err(`Line ${e.linePos?.[0]?.line ?? '?'}: ${e.message.split('\n')[0]}`));
	for (const w of doc.warnings) m.push(warn(`Line ${w.linePos?.[0]?.line ?? '?'}: ${w.message.split('\n')[0]}`));
	if (/^\t/m.test(text)) m.push(err('YAML does not allow tabs for indentation; use spaces.'));
	const r = result(m);
	r.data = m.some((x) => x.level === 'error') ? null : doc.toJS();
	if (r.ok) r.messages.unshift(good('Valid YAML.'));
	return r;
}

const CRON = [[0, 59], [0, 23], [1, 31], [1, 12], [0, 7]];
export function cron(expr) {
	const f = expr.trim().split(/\s+/);
	if (f.length !== 5) return `has ${f.length} fields; GitHub expects 5 (minute hour day month weekday)`;
	for (let i = 0; i < 5; i++) {
		for (const part of f[i].split(',')) {
			const [range, step] = part.split('/');
			if (step !== undefined && !/^\d+$/.test(step)) return `field ${i + 1} has a bad step "${step}"`;
			if (range === '*') continue;
			const nums = range.split('-');
			if (!nums.every((x) => /^\d+$/.test(x))) return `field ${i + 1} ("${f[i]}") is not a number, range or *`;
			if (nums.some((x) => +x < CRON[i][0] || +x > CRON[i][1])) return `field ${i + 1} must be between ${CRON[i][0]} and ${CRON[i][1]}`;
		}
	}
	return null;
}

export function workflow(text) {
	const y = yaml(text);
	if (!y.ok) return y;
	const m = [];
	const d = y.data;
	if (!d || typeof d !== 'object') return result([err('A workflow is a YAML mapping with "on" and "jobs".')]);
	const on = d.on ?? d.true; // YAML 1.1 parsers read "on" as true
	if (on == null) m.push(err('Missing "on": what starts this workflow (push, pull_request, schedule, workflow_dispatch...).'));
	const sched = on && typeof on === 'object' && !Array.isArray(on) ? on.schedule : null;
	if (sched) for (const s of Array.isArray(sched) ? sched : []) { const e = s && s.cron ? cron(String(s.cron)) : 'is missing "cron"'; if (e) m.push(err(`Schedule "${s?.cron ?? ''}" ${e}.`)); }
	if (!d.jobs || typeof d.jobs !== 'object' || !Object.keys(d.jobs).length) m.push(err('Missing "jobs": at least one job.'));
	else for (const [id, job] of Object.entries(d.jobs)) {
		if (!/^[A-Za-z_][\w-]*$/.test(id)) m.push(err(`Job id "${id}" must start with a letter or _ and use only letters, digits, - and _.`));
		if (!job || typeof job !== 'object') { m.push(err(`Job "${id}" is empty.`)); continue; }
		if (job.uses) continue; // reusable workflow call
		if (!job['runs-on']) m.push(err(`Job "${id}" needs "runs-on" (for example ubuntu-latest).`));
		if (!Array.isArray(job.steps) || !job.steps.length) { m.push(err(`Job "${id}" needs a list of "steps".`)); continue; }
		job.steps.forEach((s, i) => {
			const where = `Job "${id}", step ${i + 1}`;
			if (!s || (!s.uses && !s.run)) return m.push(err(`${where} needs "uses" or "run".`));
			if (s.uses && s.run) m.push(err(`${where} has both "uses" and "run"; split it into two steps.`));
			if (s.uses && !s.uses.startsWith('./') && !s.uses.startsWith('docker://')) {
				if (!s.uses.includes('@')) m.push(err(`${where}: "${s.uses}" needs a version, for example @v5.`));
				else {
					const [name, ref] = s.uses.split('@');
					if (/^(main|master|HEAD)$/.test(ref)) m.push(warn(`${where}: "${s.uses}" follows a moving branch; pin a version or a commit SHA.`));
					else if (!/^[0-9a-f]{40}$/.test(ref) && !/^(actions|github)\//.test(name)) m.push(warn(`${where}: "${name}" is a third-party action; pinning to a full commit SHA is safer than "@${ref}".`));
				}
			}
		});
	}
	if (/\$\{\{\s*secrets\.[A-Z_]+\s*\}\}/.test(text) && /echo .*\$\{\{\s*secrets\./.test(text)) m.push(warn('Avoid echoing secrets; GitHub masks known secrets but derived values can leak.'));
	if (!m.some((x) => x.level === 'error')) m.unshift(good('The workflow has a valid shape.'));
	return result(m);
}

/** Required Markdown headings (any level), matched case-insensitively by their start. */
export function markdownSections(text, required = []) {
	const heads = [...text.matchAll(/^#{1,6}\s+(.+?)\s*#*\s*$/gm)].map((x) => x[1].toLowerCase());
	const m = [];
	if (!/^#\s+\S/m.test(text)) m.push(err('Start with a title line: "# Name".'));
	for (const r of required) m.push(heads.some((h) => h.startsWith(r.toLowerCase())) ? good(`Has "${r}".`) : err(`Missing a "${r}" section.`));
	return result(m);
}

