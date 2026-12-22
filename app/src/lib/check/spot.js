// Spot the bug: the learner reads a fixed, original snippet in the lesson and answers with the vulnerable
// line and the class of bug, for example "line 6: sql injection". Matching is forgiving about wording; the
// classes and their synonyms are below. The explanation comes from the exercise's args.

const result = (messages) => ({ ok: !messages.some((m) => m.level === 'error'), messages });
const err = (text) => ({ level: 'error', text });
const good = (text) => ({ level: 'ok', text });

export const CLASSES = {
	'sql-injection': ['sql injection', 'sqli', 'sql'],
	'command-injection': ['command injection', 'os command injection', 'shell injection', 'rce'],
	xss: ['xss', 'cross-site scripting', 'cross site scripting', 'html injection'],
	csrf: ['csrf', 'cross-site request forgery', 'cross site request forgery', 'xsrf'],
	ssrf: ['ssrf', 'server-side request forgery', 'server side request forgery'],
	deserialization: ['deserialization', 'deserialisation', 'insecure deserialization', 'unsafe deserialization', 'pickle', 'unsafe yaml'],
	'path-traversal': ['path traversal', 'directory traversal', 'traversal', '../'],
	'broken-access-control': ['broken access control', 'idor', 'bola', 'missing authorization', 'missing authorisation', 'access control'],
	'open-redirect': ['open redirect'],
	'weak-crypto': ['weak crypto', 'weak hash', 'md5', 'sha1', 'weak hashing', 'unsalted'],
	'hardcoded-secret': ['hardcoded secret', 'hard-coded secret', 'secret in code', 'hardcoded password', 'hardcoded key'],
	'info-leak': ['information leak', 'info leak', 'stack trace', 'error leak', 'verbose error'],
	'timing-attack': ['timing attack', 'timing', 'non-constant-time comparison']
};

export function classOf(text) {
	const t = text.toLowerCase();
	let best = null, len = 0;
	for (const [k, names] of Object.entries(CLASSES)) for (const n of names) if (t.includes(n) && n.length > len) { best = k; len = n.length; }
	return best;
}

/**
 * @param {string} answer for example "line 6: sql injection"
 * @param {{ line: number | number[], cls: string, why: string, fix: string }} args
 */
export function spotBug(answer, args) {
	const a = answer.trim();
	if (!a) return result([err('Answer with the line and the kind of bug, for example "line 4: xss".')]);
	const n = +(a.match(/\b(?:line\s*)?(\d+)\b/i) || [])[1];
	const lines = [].concat(args.line);
	const cls = classOf(a);
	const m = [];
	if (!n) m.push(err('Which line? Start with "line N".'));
	else if (!lines.includes(n)) m.push(err(`Line ${n} is not where the untrusted input does the damage. Follow the input from where it arrives to where it is used.`));
	else m.push(good(`Line ${n}, yes.`));
	if (!cls) m.push(err('Name the kind of bug (for example SQL injection, XSS, SSRF, path traversal).'));
	else if (cls !== args.cls) m.push(err(`It isn't ${CLASSES[cls][0]}. Look at what the input becomes on that line: a query, HTML, a URL, a path, a command?`));
	else m.push(good(`${CLASSES[cls][0][0].toUpperCase() + CLASSES[cls][0].slice(1)}, yes.`));
	if (!m.some((x) => x.level === 'error')) m.push(good(`Why: ${args.why}`), good(`Fix: ${args.fix}`));
	return result(m);
}
