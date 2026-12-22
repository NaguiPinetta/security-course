// GitHub Actions security lint. Builds on the workflow shape check in text.js (the Git course's parser).
// Checks: actions pinned to full commit SHAs, least-privilege `permissions`, pull_request_target with a
// checkout of the pull request's code, untrusted event text inside `run:`, secrets printed to logs,
// long-lived cloud keys where OIDC would do, and checkout credentials left on disk.
import { workflow, yaml } from './text.js';

const result = (messages) => ({ ok: !messages.some((m) => m.level === 'error'), messages });
const err = (text) => ({ level: 'error', text });
const warn = (text) => ({ level: 'warn', text });
const good = (text) => ({ level: 'ok', text });

// Event fields an outsider can write (titles, bodies, branch names, commit messages, ...)
const UNTRUSTED = /\$\{\{\s*(github\.event\.(issue\.title|issue\.body|pull_request\.title|pull_request\.body|comment\.body|review\.body|review_comment\.body|pages\.[^}]*page_name|commits[^}]*message|head_commit\.message|head_commit\.author\.(email|name)|pull_request\.head\.(ref|label|repo\.default_branch)|workflow_run\.head_branch|discussion\.(title|body))|github\.head_ref)\s*\}\}/;
const CLOUD_KEYS = /\b(AWS_SECRET_ACCESS_KEY|AZURE_CLIENT_SECRET|GCP_SA_KEY|GOOGLE_CREDENTIALS)\b/;
const SHA = /^[0-9a-f]{40}$/;

function permsMessages(p, where) {
	const m = [];
	if (p === 'write-all') m.push(err(`${where}: "permissions: write-all" gives the token every write right.`));
	else if (p === 'read-all') m.push(good(`${where}: read-only token.`));
	else if (p && typeof p === 'object') {
		const writes = Object.entries(p).filter(([, v]) => v === 'write').map(([k]) => k);
		if (writes.length > 2) m.push(warn(`${where}: write access to ${writes.join(', ')}; check each one is needed.`));
	}
	return m;
}

/**
 * @param {string} text the workflow file
 * @param {{ allowTagsFor?: string[] }} opts owners whose actions may use a version tag instead of a SHA
 *   (default none: the course's policy is a full SHA pin for every action, including actions/*)
 */
export function workflowSecurity(text, opts = {}) {
	const shape = workflow(text);
	if (!shape.ok) return shape;
	const d = yaml(text).data;
	const m = [];
	const allow = opts.allowTagsFor || [];
	const on = d.on ?? d.true;
	const events = typeof on === 'string' ? [on] : Array.isArray(on) ? on : Object.keys(on || {});
	const prt = events.includes('pull_request_target') || events.includes('workflow_run');

	if (d.permissions === undefined) m.push(err('Set "permissions" at the top (for example "permissions: { contents: read }"); otherwise the token gets the repository default, which may be write.'));
	else m.push(...permsMessages(d.permissions, 'Workflow'));

	let pinned = 0, total = 0;
	for (const [id, job] of Object.entries(d.jobs || {})) {
		if (!job || typeof job !== 'object') continue;
		if (job.permissions !== undefined) m.push(...permsMessages(job.permissions, `Job "${id}"`));
		if (job.uses) {
			total++;
			const ref = String(job.uses).split('@')[1] || '';
			if (!String(job.uses).startsWith('./') && SHA.test(ref)) pinned++;
			else if (!String(job.uses).startsWith('./')) m.push(err(`Job "${id}": reusable workflow "${job.uses}" is not pinned to a full commit SHA.`));
			if (job.secrets === 'inherit') m.push(warn(`Job "${id}": "secrets: inherit" passes every secret; pass only the ones it needs.`));
		}
		const steps = Array.isArray(job.steps) ? job.steps : [];
		steps.forEach((s, i) => {
			if (!s) return;
			const where = `Job "${id}", step ${i + 1}${s.name ? ` (${s.name})` : ''}`;
			if (s.uses && !String(s.uses).startsWith('./') && !String(s.uses).startsWith('docker://')) {
				total++;
				const [name, ref = ''] = String(s.uses).split('@');
				const owner = name.split('/')[0];
				if (SHA.test(ref)) pinned++;
				else if (!allow.includes(owner)) m.push(err(`${where}: "${s.uses}" is pinned to a tag or branch, which its owner (or an attacker who takes over the repo) can move. Pin the full 40-character commit SHA and keep the tag in a comment.`));
				if (/actions\/checkout$/.test(name)) {
					const w = s.with || {};
					if (prt && w.ref && /head|pull_request|github\.event\.pull_request/.test(String(w.ref))) m.push(err(`${where}: checking out the pull request's code in a pull_request_target or workflow_run job runs an outsider's code with your secrets and a write token.`));
					if (w['persist-credentials'] !== false) m.push(warn(`${where}: add "persist-credentials: false" so the token isn't left in .git/config for later steps.`));
				}
			}
			if (s.run) {
				const run = String(s.run);
				const u = run.match(UNTRUSTED);
				if (u) m.push(err(`${where}: "${u[0]}" is text an outsider controls, pasted straight into a shell script (script injection). Pass it through env: and use "$VAR" in quotes.`));
				if (/\b(echo|printf|cat)\b[^\n]*\$\{\{\s*secrets\./.test(run)) m.push(err(`${where}: prints a secret. GitHub masks exact matches, but encoded or partial values leak.`));
				if (/set\s+-x|--verbose|-v\b/.test(run) && /secrets\./.test(run)) m.push(warn(`${where}: verbose tracing next to a secret can print it.`));
			}
			for (const [k, v] of Object.entries(s.env || {})) if (CLOUD_KEYS.test(k) && /secrets\./.test(String(v))) m.push(warn(`${where}: a long-lived cloud key (${k}) from secrets; use OIDC federation (id-token: write plus a short-lived role) instead.`));
			if (s.with && Object.entries(s.with).some(([k, v]) => /secret-access-key|client-secret|credentials_json/.test(k) && /secrets\./.test(String(v)))) m.push(warn(`${where}: passes a long-lived cloud credential; prefer OIDC federation.`));
		});
	}
	if (prt) m.push(warn('pull_request_target and workflow_run run with secrets on code from forks. Keep these jobs free of the PR\'s code, or use pull_request.'));
	if (total && pinned === total) m.unshift(good(`All ${total} actions are pinned to commit SHAs.`));
	if (!m.some((x) => x.level === 'error')) m.unshift(good('No security problems found in this workflow.'));
	return result(m);
}
