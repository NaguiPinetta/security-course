// Exercises of Module 16.
import { yaml } from '../text.js';

const FILE = 'docs/security/threat-model.yaml';
const list = (x) => (Array.isArray(x) ? x : []);

// The flows that go to and come from the model, with their threats. Only those rows are judged, so the rest of
// the learner's threat model can be in any state.
function ai(ctx) {
	const data = ctx.exists(FILE) ? yaml(ctx.readFile(FILE)).data : null;
	const flows = list(data?.flows).filter((f) => list(f?.crosses).length);
	const out = flows.filter((f) => /model/i.test(String(f.to)));
	const back = flows.filter((f) => /model/i.test(String(f.from)));
	const on = (fs) => list(data?.threats).filter((t) => fs.some((f) => f.id === t?.flow));
	return { out, back, sent: on(out), reply: on(back) };
}

const AI_ROWS = `boundaries:
  - { id: b5, name: App to model provider }
flows:
  - { id: f6, from: app, to: model provider, data: ticket text, crosses: [b5] }
  - { id: f7, from: model provider, to: app, data: summary text, crosses: [b5] }
threats:
  - { id: a1, flow: f6, stride: I, threat: personal data goes to the provider, control: send only needed fields, owner: alice, status: open, impact: 3, likelihood: 3, response: mitigate, test: an address is removed }
  - { id: a2, flow: f6, stride: D, threat: requests run up the bill, control: size limit and budget, owner: alice, status: open, impact: 2, likelihood: 2, response: mitigate, test: a long ticket is refused }
  - { id: a3, flow: f7, stride: T, threat: the reply carries HTML, control: escape the reply, owner: alice, status: open, impact: 3, likelihood: 2, response: mitigate, test: a tag shows as text }
  - { id: a4, flow: f7, stride: E, threat: injected text makes the app act, control: the reply is only shown, owner: alice, status: open, impact: 3, likelihood: 2, response: accept, reason: no tools exist }
`;

// The learner adds the rows to the lists that are already in the file.
function addRows(text) {
	for (const [, key, rows] of AI_ROWS.matchAll(/^(\w+):\n((?: {2}- .*\n)+)/gm)) {
		if (!new RegExp(`^${key}:$`, 'm').test(text)) throw new Error(`${FILE} has no "${key}:" list`);
		text = text.replace(new RegExp(`^${key}:$`, 'm'), () => `${key}:\n${rows.trimEnd()}`);
	}
	return text;
}

export const local = {
	'16.1': {
		title: 'Lesson 16.1 · Add the model call to the threat model',
		dir: 'helpdesk-lab',
		checks: [
			{ name: 'The threat model has a flow to the model and a flow back, each across a boundary',
			  test: (ctx) => { const a = ai(ctx); return a.out.length > 0 && a.back.length > 0; },
			  hint: `Step 4: in ${FILE} (valid YAML, spaces only), add flows to and from "model provider" with crosses: [b5].` },
			{ name: 'The flow to the model has a disclosure threat (I) and a cost or availability threat (D)',
			  test: (ctx) => { const s = ai(ctx).sent.map((t) => t.stride); return s.includes('I') && s.includes('D'); },
			  hint: 'Step 4: rows a1 and a2.' },
			{ name: 'The flow back from the model treats the reply as untrusted (T or E)',
			  test: (ctx) => ai(ctx).reply.some((t) => t.stride === 'T' || t.stride === 'E'),
			  hint: 'Step 4: rows a3 and a4.' },
			{ name: 'Every model threat has an owner, and a test or a reason',
			  test: (ctx) => { const a = ai(ctx), t = [...a.sent, ...a.reply]; return t.length > 0 && t.every((x) => x.owner && (x.response === 'accept' ? x.reason : x.test)); },
			  hint: 'Step 4: give each row an owner, and a test (or response: accept with a reason).' }
		],
		fixtures: {
			good: (fx) => { fx.setup('helpdesk-lab'); fx.write(FILE, fx.exists(FILE) ? addRows(fx.read(FILE)) : AI_ROWS); },
			bad: (fx) => { fx.setup('helpdesk-lab'); }
		}
	}
};

export const browser = {
	'modules/m16-securing-ai-features/16-1-what-changes-when-your-service-calls-a-model': [
		{ after: 'Paste your AI rows, with their three headings', k: 'input', title: 'Check: the model rows',
		  prompt: 'Paste your AI rows: the `boundaries:`, `flows:` and `threats:` lists for the model call only.',
		  validator: 'threatModel', args: { minThreats: 4 }, placeholder: 'boundaries:\n  - ...',
		  sample: AI_ROWS, wrong: AI_ROWS.replace(/ {2}- \{ id: a[34].*\n/g, '') }
	]
};
