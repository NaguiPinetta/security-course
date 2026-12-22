// The capstone: one check over the whole lab repository, code and documents. Format: see ../README.md.
// It needs the other modules' fixes for its good fixture, so index.js passes them in.
import { threatModel, rotationPolicy, runbook } from '../docs.js';
import { workflowSecurity } from '../actions.js';

const DOCS = 'docs/security/';
/** Runs a test on a document's text; a document that isn't there yet simply doesn't pass. */
const doc = (file, test) => (ctx) => ctx.exists(file) && test(ctx.readFile(file));
/** Lines of the runbook that still hold a marker of the template: SAMPLE, (role), (date) or (place). */
export const unfilled = (text) => text.replace('Replace every line marked SAMPLE.', '').split('\n').filter((l) => /\bSAMPLE\b|\((role|date|place)\)/.test(l));

/** Rows of the API checklist: | A1 | check | how | result | evidence | */
export function checklistRows(text) {
	return text.split('\n').map((l) => l.split('|').map((c) => c.trim())).filter((c) => /^[A-G]\d+$/.test(c[1] || '')).map((c) => ({ id: c[1], result: (c[4] || '').toLowerCase(), evidence: c[5] || '' }));
}
/** Sections "## N · Title" of the Security record that hold no text. */
export function emptySections(text) {
	const parts = text.split(/^## /m).slice(1).filter((p) => /^\d+ ·/.test(p));
	const got = new Set();
	const empty = [];
	for (const p of parts) {
		const n = +p.match(/^\d+/)[0];
		got.add(n);
		const body = p.split('\n').slice(1).filter((l) => l.trim() && !/^\|[\s|:-]*\|?$/.test(l) && !/^\| Where \| Finding/.test(l));
		if (!body.length) empty.push(n);
	}
	for (let n = 0; n <= 17; n++) if (!got.has(n)) empty.push(n);
	return empty.sort((a, b) => a - b);
}

export const makeCapstone = (lessons) => ({
	capstone: {
		title: 'Capstone · One service, secured end to end',
		dir: 'helpdesk-lab',
		needs: ['semgrep', 'gitleaks', 'osv-scanner', 'trivy'],
		checks: [
			{
				name: 'Semgrep finds nothing outside the rule samples in security/',
				test: (ctx) => ctx.semgrep().filter((f) => !f.path.replace(/^\.\//, '').startsWith('security/')).length === 0,
				hint: 'Run: node ~/security-course/practice/scan.mjs semgrep. Each finding names the lesson that fixes it.'
			},
			{
				name: 'No secret in the files, and no dependency with a known flaw',
				test: (ctx) => ctx.gitleaks().length === 0 && ctx.osv().every((p) => p.ids.length === 0),
				hint: 'Run scan.mjs with gitleaks, then with osv. Modules 9 and 10 show what to do with a finding.'
			},
			{
				name: 'Trivy finds no HIGH or CRITICAL setting, apart from the bucket key you decided about in Lesson 12.4',
				test: (ctx) => {
					const found = (ctx.trivy('config').Results || []).flatMap((r) => r.Misconfigurations || []);
					return found.filter((f) => ['HIGH', 'CRITICAL'].includes(f.Severity) && f.ID !== 'AWS-0132').length === 0;
				},
				hint: 'Run: node ~/security-course/practice/scan.mjs trivy-config. Lessons 11.5, 12.2, 12.3 and 12.4 fix these files.'
			},
			{
				name: 'The threat model is complete',
				test: doc(DOCS + 'threat-model.yaml', (t) => threatModel(t, { minThreats: 8 }).ok),
				hint: 'Paste the file into the check card of Lesson 4.3: it lists what is missing.'
			},
			{
				name: 'Every row of the API checklist has a result, and every pass has evidence',
				test: doc(DOCS + 'api-checklist.md', (t) => {
					const rows = checklistRows(t);
					return rows.length >= 15 && rows.every((r) => ['pass', 'fail', 'not checked'].includes(r.result) && (r.result !== 'pass' || r.evidence.length > 3));
				}),
				hint: 'Write pass, fail or not checked in the Result column, and the command or test next to each pass (Lesson 6.1).'
			},
			{
				name: 'The secrets policy names an owner, a store, a period and a way to revoke for each secret',
				test: doc(DOCS + 'secrets.yaml', (t) => rotationPolicy(t).ok),
				hint: 'Paste docs/security/secrets.yaml into the check card of Lesson 9.4.'
			},
			{
				name: 'The security workflow is hardened',
				test: doc('.github/workflows/security.yml', (t) => workflowSecurity(t).ok),
				hint: 'Take the file from the Secure-by-default CI pipeline tool, and fill in each placeholder (Lesson 11.2).'
			},
			{
				name: 'The incident runbook has every phase, and no SAMPLE line is left in it',
				test: doc(DOCS + 'incident-runbook.md', (t) => {
					const left = unfilled(t);
					if (left.length) throw new Error(`${left.length} line${left.length > 1 ? 's' : ''} still to fill in. First: ${left[0].slice(0, 90)}`);
					return runbook(t).ok;
				}),
				hint: 'Replace each SAMPLE, (role), (date) and (place) of the runbook. Write "open" and a name where you do not know yet (Lesson 15.2).'
			},
			{
				name: 'Every section of the Security record, 0 to 17, says something',
				test: doc(DOCS + 'record.md', (t) => {
					const empty = emptySections(t);
					if (empty.length) throw new Error(`Sections without text: ${empty.join(', ')}. One honest line is enough: decided, guess (?) or open.`);
					return true;
				}),
				hint: 'Copy course/kit/security-record.md to docs/security/record.md and fill in one line for each module.'
			}
		],
		fixtures: {
			good: (fx) => {
				fx.setup('helpdesk-lab');
				if (!fx.existing) for (const [, ex] of lessons.filter(([, e]) => e.dir === 'helpdesk-lab')) ex.fixtures.good(fx);
				const filled = (t) => t.replace(/<[a-z][^<>\n]{2,80}>/gi, 'sample');
				fx.write(DOCS + 'api-checklist.md', filled(fx.kit(DOCS + 'api-checklist.md')).replace(/^(\| [A-G]\d+ \|.*\|) \| \|$/gm, '$1 pass | curl, answered 401 |'));
				fx.write(DOCS + 'secrets.yaml', fx.kit(DOCS + 'secrets.yaml'));
				fx.write(DOCS + 'incident-runbook.md', fx.kit(DOCS + 'incident-runbook.md').replace('Replace every line marked SAMPLE. ', '').replace(/SAMPLE|\((role|date|place)\)/g, 'open: alice'));
				fx.write('.github/workflows/security.yml', fx.kit('.github/workflows/security.yml').replace(/<40-character[^>]*>/g, 'a'.repeat(40)).replace(/<version[^>]*>/g, 'FAKE'));
				fx.write(DOCS + 'record.md', '# Security record\n\n' + Array.from({ length: 18 }, (_, n) => `## ${n} · Section\n\n- One line. **decided**\n`).join('\n'));
			},
			bad: (fx) => { fx.setup('helpdesk-lab'); }
		}
	}
});
