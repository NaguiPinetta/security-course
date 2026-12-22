// Checks for Module 4 · Threat modelling. Format: see ../README.md.
import { threatModel } from '../docs.js';
import { yaml } from '../text.js';

const SLUG = 'modules/m04-threat-modelling/';
const FILE = 'docs/security/threat-model.yaml';

const read = (ctx) => (ctx.exists(FILE) ? ctx.readFile(FILE) : '');
const data = (ctx) => yaml(read(ctx)).data || {};
const rows = (ctx) => (Array.isArray(data(ctx).threats) ? data(ctx).threats : []);
const level = (v) => Number.isInteger(v) && v >= 1 && v <= 3;
const NOBODY = /^(\?+|-+|tbd|todo|none|nobody|unknown|name|someone|team|the team|owner|your[- ]name)$/i;

// A complete model of helpdesk-lab as shipped. Columns: id, flow, stride, threat, control, status, impact,
// likelihood, response, test or reason.
const ROWS = [
	['t1', 'f1', 'S', 'Unlimited password guesses let someone sign in as a user', 'Limit attempts per account and per address', 'open', 3, 3, 'mitigate', 'Repeated wrong passwords are refused'],
	['t2', 'f1', 'I', 'The sign-in log keeps each password', 'Never log passwords', 'open', 3, 2, 'mitigate', 'The log has no password after a sign-in'],
	['t3', 'f1', 'S', 'A short, guessable reset code takes over an account', 'Long random code with expiry and a try limit', 'open', 3, 2, 'mitigate', 'The code comes from secrets and expires'],
	['t4', 'f1', 'R', 'Failed sign-ins leave no event anyone can act on', 'Log each failure with account and time', 'open', 2, 2, 'mitigate', ''],
	['t5', 'f2', 'I', 'A user reads another user\'s ticket by changing its number', 'Check the owner on every read', 'open', 3, 3, 'mitigate', 'alice gets 404 for bob\'s ticket'],
	['t6', 'f2', 'T', 'An update writes any field, the owner included', 'Accept only named fields', 'open', 3, 2, 'mitigate', 'A PATCH with owner is ignored or refused'],
	['t7', 'f2', 'E', 'The admin report trusts a role taken from the URL', 'Read the role from the server side', 'open', 3, 3, 'mitigate', 'alice gets 403 with role=admin'],
	['t8', 'f2', 'T', 'Another website changes a ticket through your browser', 'CSRF token and SameSite cookie', 'open', 2, 2, 'mitigate', ''],
	['t9', 'f2', 'S', 'An unsigned token is accepted as any user', 'Fix the algorithm and check expiry, issuer and audience', 'open', 3, 2, 'mitigate', 'A token with alg none gets 401'],
	['t10', 'f2', 'D', 'A client asks the API for a huge page of tickets', 'Cap the page size', 'guess', 1, 2, 'accept', 'Four sample tickets; review before real data'],
	['t11', 'f3', 'I', 'Search text becomes SQL and returns other users\' rows', 'Parameters in every query', 'open', 3, 3, 'mitigate', 'A quote in the search returns only your tickets'],
	['t12', 'f3', 'I', 'A copy of the database file shows tickets and reset codes', 'Store reset codes hashed; restrict file permissions', 'guess', 2, 1, 'mitigate', ''],
	['t13', 'f3', 'T', 'Anyone who can write the file can change roles and tickets', 'Only the service account may write it', 'guess', 3, 1, 'mitigate', ''],
	['t14', 'f4', 'I', 'The link preview fetches internal addresses and returns the text', 'Allow-list of targets; no redirects', 'open', 3, 2, 'mitigate', 'A preview of the internal port is refused'],
	['t15', 'f4', 'S', 'The internal service answers any caller', 'Require a credential on the internal service', 'open', 2, 2, 'mitigate', ''],
	['t16', 'f4', 'D', 'Many slow previews tie up the app', 'Short timeout and a rate limit', 'guess', 1, 1, 'accept', 'Local lab with one user'],
	['t17', 'f5', 'E', 'A crafted export file runs code during import', 'Read JSON, never pickle', 'open', 3, 2, 'mitigate', 'The importer refuses a pickle file'],
	['t18', 'f5', 'E', 'A ticket title used as archive label runs a shell command', 'No shell; pass arguments as a list', 'open', 3, 2, 'mitigate', 'A label with a space stays one file name'],
	['t19', 'f5', 'R', 'Nothing records who imported which file', 'Log each import with name and time', 'open', 1, 2, 'accept', 'One operator in the lab']
];

const q = (s) => JSON.stringify(s);
export const MODEL = `boundaries:
  - { id: b1, name: Browser to app }
  - { id: b2, name: App to database file }
  - { id: b3, name: App to internal service }
  - { id: b4, name: Operator to files }
flows:
  - { id: f1, from: browser, to: app, data: "name, password, reset code", crosses: [b1] }
  - { id: f2, from: browser, to: app, data: "cookie or token, ticket numbers, text, files", crosses: [b1] }
  - { id: f3, from: app, to: database file, data: "SQL with user text, rows", crosses: [b2] }
  - { id: f4, from: app, to: internal service, data: "request to a URL the user typed", crosses: [b3] }
  - { id: f5, from: operator, to: app folder, data: "export file, ticket title as label", crosses: [b4] }
threats:
${ROWS.map(([id, flow, stride, threat, control, status, impact, likelihood, response, proof]) => `  - { id: ${id}, flow: ${flow}, stride: ${stride}, threat: ${q(threat)}, control: ${q(control)}, owner: dana, status: ${status}, impact: ${impact}, likelihood: ${likelihood}, response: ${response}${proof ? `, ${response === 'accept' ? 'reason' : 'test'}: ${q(proof)}` : ''} }`).join('\n')}
`;
// The same model with nothing on the flow to the internal service.
const MISSING_FLOW = MODEL.split('\n').filter((l) => !/flow: f4,/.test(l)).join('\n');

const write = (fx, text) => {
	fx.setup('helpdesk-lab');
	fx.write(FILE, text);
};

export const local = {
	'4.5': {
		title: 'Lesson 4.5 · Rank the threats and choose controls',
		dir: 'helpdesk-lab',
		needs: [],
		checks: [
			{
				name: 'threat-model.yaml is complete: at least 8 threats, none of the crossing flows left empty',
				test: (ctx) => threatModel(read(ctx), { minThreats: 8 }).ok,
				hint: 'Paste the file into the card in Lesson 4.3 to see what is missing. It belongs in docs/security/threat-model.yaml inside the lab folder.'
			},
			{
				name: 'At least four flows cross a trust boundary',
				test: (ctx) => (data(ctx).flows || []).filter((f) => f?.crosses?.length).length >= 4,
				hint: 'Lesson 4.2, step 3: browser to app, app to database file, app to internal service and operator to files.'
			},
			{
				name: 'Every open threat has a named owner',
				test: (ctx) => rows(ctx).some(Boolean) && rows(ctx).filter((t) => String(t?.status).startsWith('open')).every((t) => t.owner && !NOBODY.test(String(t.owner).trim())),
				hint: 'Step 2: put a person\'s name (yours, in the lab) on every row whose status is open. "tbd" or "team" is nobody.'
			},
			{
				name: 'Every threat has impact and likelihood from 1 to 3, and mitigate or accept',
				test: (ctx) => rows(ctx).length > 0 && rows(ctx).every((t) => level(t?.impact) && level(t?.likelihood) && ['mitigate', 'accept'].includes(t?.response)),
				hint: 'Step 2: add impact, likelihood and response to every row.'
			},
			{
				name: 'Every threat scoring 6 or more names its test, or the reason it is accepted',
				test: (ctx) => rows(ctx).length > 0 && rows(ctx).every((t) => level(t?.impact) && level(t?.likelihood) && (t.impact * t.likelihood < 6 || Boolean(t.response === 'accept' ? t.reason : t.test))),
				hint: 'Step 3: for impact times likelihood of 6 or more, add test (what would prove the control) or, if you accept it, reason.'
			}
		],
		fixtures: {
			good: (fx) => write(fx, MODEL),
			bad: (fx) => write(fx, MISSING_FLOW)
		}
	}
};

const SCOPE = `# Threat model notes: helpdesk-lab, link preview

## What are we working on
A signed-in user sends a URL and the app fetches it and shows the first characters.

## What can go wrong
The app may fetch an address that only the server should reach.

## What will we do about it
Allow only the targets the feature needs, and do not follow redirects.

## Did we do well enough
A teammate reads it, and a test tries the internal address.
`;

// The handler in Lesson 4.2 (same text, so the line numbers match).
const NOTIFY = `@app.post("/tickets/<int:ticket_id>/notify")
def notify(ticket_id):
    ticket = own_ticket(ticket_id, current_user())
    hook = request.form.get("webhook", "")
    requests.post(hook, json={"title": ticket["title"]}, timeout=5)
    return jsonify(ok=True)`;

const SMALL = `boundaries:
  - { id: b1, name: Browser to app }
flows:
  - { id: f1, from: browser, to: app, data: comment text, crosses: [b1] }
threats:
  - { id: t1, flow: f1, stride: T, threat: A script in a comment runs in the reader's browser, control: Escape output, owner: dana, status: open }
  - { id: t2, flow: f1, stride: T, threat: Another site posts a comment as you, control: CSRF token, owner: dana, status: open }
  - { id: t3, flow: f1, stride: D, threat: A huge comment fills the database, control: Limit the length, owner: sam, status: guess }
`;

export const browser = {
	[SLUG + '4-1-what-a-threat-model-is-and-when-to-make-one']: [
		{
			after: 'A note that answers all four is a threat model.',
			k: 'input',
			title: 'Check: your four answers',
			prompt: 'Paste your notes file. It needs a title line and one heading for each of the four questions.',
			validator: 'markdownSections',
			args: ['What are we working on', 'What can go wrong', 'What will we do about it', 'Did we do well enough'],
			placeholder: '# Threat model notes: ...',
			sample: SCOPE,
			wrong: '# Notes\n\n## What are we working on\nThe link preview.\n'
		}
	],
	[SLUG + '4-2-drawing-the-system-data-flows-and-trust-boundaries']: [
		{
			after: 'A diagram goes stale the day a feature adds a flow.',
			k: 'input',
			title: 'Check: spot the missing flow',
			prompt: 'Someone adds this handler. Which line opens a flow that the diagram does not show, and what can go wrong there? Answer like "line 3: xss".',
			validator: 'spotBug',
			code: NOTIFY,
			args: {
				line: 5,
				cls: 'ssrf',
				why: 'the app now sends a request to an address the user chose. That is a new flow from the app into whatever the server can reach, across a trust boundary.',
				fix: 'Add the flow to the model first. Then allow only known targets, do not follow redirects, and send only what the receiver needs.'
			},
			placeholder: 'line N: kind of bug',
			sample: 'line 5: SSRF',
			wrong: 'line 3: ssrf'
		}
	],
	[SLUG + '4-3-stride-one-boundary-at-a-time']: [
		{
			after: 'Write the row so a stranger can act on it.',
			k: 'input',
			title: 'Check: your threat model',
			prompt: 'Paste your threat-model.yaml (or a small one for a single flow). Every flow that crosses a boundary needs threats, and every row needs a control, an owner and a status.',
			validator: 'threatModel',
			args: { minThreats: 3 },
			placeholder: 'boundaries:\n  - { id: b1, name: ... }',
			sample: SMALL,
			wrong: SMALL.split('threats:')[0] + 'threats: []\n'
		}
	]
};
