// Structure checks for kit artefacts the learner writes: a threat model and a rotation policy (YAML), and an
// incident runbook (Markdown). They check that the parts that make the document useful are there, not
// whether the content is right for the learner's service; a lead reviews that.
import { yaml, markdownSections } from './text.js';

const result = (messages) => ({ ok: !messages.some((m) => m.level === 'error'), messages });
const err = (text) => ({ level: 'error', text });
const warn = (text) => ({ level: 'warn', text });
const good = (text) => ({ level: 'ok', text });

export const STRIDE = { S: 'Spoofing', T: 'Tampering', R: 'Repudiation', I: 'Information disclosure', D: 'Denial of service', E: 'Elevation of privilege' };
const STATUS = ['decided', 'guess', 'open'];

/**
 * Threat model in the kit's YAML shape:
 *   boundaries: [ { id, name } ]
 *   flows: [ { id, from, to, data, crosses: [boundary ids] } ]
 *   threats: [ { id, flow, stride: S|T|R|I|D|E, threat, control, owner, status } ]
 * @param {{ minThreats?: number }} opts
 */
export function threatModel(text, opts = {}) {
	const y = yaml(text);
	if (!y.ok) return y;
	const d = y.data || {};
	const m = [];
	const bounds = Array.isArray(d.boundaries) ? d.boundaries : [];
	const flows = Array.isArray(d.flows) ? d.flows : [];
	const threats = Array.isArray(d.threats) ? d.threats : [];
	if (!bounds.length) m.push(err('List at least one trust boundary under "boundaries".'));
	if (!flows.length) m.push(err('List the data flows under "flows".'));
	const bids = new Set(bounds.map((b) => b?.id));
	const fids = new Set(flows.map((f) => f?.id));
	for (const f of flows) for (const b of f?.crosses || []) if (!bids.has(b)) m.push(err(`Flow ${f.id} crosses "${b}", which is not in boundaries.`));
	threats.forEach((t, i) => {
		const w = `Threat ${t?.id ?? i + 1}`;
		if (!fids.has(t?.flow)) m.push(err(`${w}: flow "${t?.flow}" is not in flows.`));
		if (!STRIDE[t?.stride]) m.push(err(`${w}: stride must be one letter of S, T, R, I, D, E.`));
		for (const k of ['threat', 'control', 'owner']) if (!t?.[k]) m.push(err(`${w}: needs "${k}".`));
		if (!STATUS.includes(String(t?.status).replace('?', '').trim())) m.push(err(`${w}: status is decided, guess or open.`));
	});
	for (const f of flows.filter((f) => (f?.crosses || []).length)) {
		const ts = threats.filter((t) => t?.flow === f.id);
		if (!ts.length) m.push(err(`Flow ${f.id} crosses a trust boundary but has no threats. Walk STRIDE over it.`));
		else if (ts.length < 3) m.push(warn(`Flow ${f.id} has ${ts.length} threat${ts.length > 1 ? 's' : ''}; most boundary-crossing flows have at least three STRIDE rows.`));
	}
	if (opts.minThreats && threats.length < opts.minThreats) m.push(err(`List at least ${opts.minThreats} threats.`));
	const letters = new Set(threats.map((t) => t?.stride));
	const missing = Object.keys(STRIDE).filter((k) => !letters.has(k));
	if (threats.length && missing.length) m.push(warn(`No threats yet for ${missing.map((k) => STRIDE[k]).join(', ')}. Say "none found" in a note if you looked.`));
	if (!m.some((x) => x.level === 'error')) m.unshift(good(`${flows.length} flows, ${threats.length} threats, every boundary-crossing flow covered.`));
	return result(m);
}

/**
 * Secrets and key rotation policy:
 *   secrets: [ { name, kind, owner, store, rotate_days, revoke, used_by: [..] } ]
 * @param {{ maxDays?: number }} opts
 */
export function rotationPolicy(text, opts = {}) {
	const y = yaml(text);
	if (!y.ok) return y;
	const s = (y.data || {}).secrets;
	const m = [];
	if (!Array.isArray(s) || !s.length) return result([err('List each secret under "secrets".')]);
	const max = opts.maxDays || 365;
	s.forEach((x, i) => {
		const w = `Secret ${x?.name ?? i + 1}`;
		for (const k of ['name', 'owner', 'store', 'revoke']) if (!x?.[k]) m.push(err(`${w}: needs "${k}".`));
		if (/\b(repo|git|code|\.env)\b/i.test(String(x?.store || ''))) m.push(err(`${w}: "${x.store}" is not a secret store.`));
		if (!(Number(x?.rotate_days) > 0)) m.push(err(`${w}: rotate_days must be a number of days.`));
		else if (x.rotate_days > max) m.push(err(`${w}: rotates every ${x.rotate_days} days; the policy maximum is ${max}.`));
		if (!Array.isArray(x?.used_by) || !x.used_by.length) m.push(warn(`${w}: list where it is used (used_by), or rotation will break something you forgot.`));
	});
	if (!m.some((x) => x.level === 'error')) m.unshift(good(`${s.length} secrets, each with an owner, a store, a rotation period and a revocation step.`));
	return result(m);
}

/** Incident runbook: the six phases plus roles and contacts. */
export function runbook(text) {
	return markdownSections(text, ['Roles', 'Contacts', 'Preparation', 'Identification', 'Containment', 'Eradication', 'Recovery', 'Lessons learned']);
}
