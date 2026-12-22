// Exercises of Module 0.
const SLUG = 'modules/m00-orientation-and-the-lab/';

export const local = {
	'0.4': {
		title: 'Lesson 0.4 · The lab runs, and its safety rails hold',
		dir: 'helpdesk-lab',
		needs: ['lab'],
		checks: [
			{
				name: 'The lab starts and says it is healthy',
				test: async (ctx) => (await (await ctx.lab()).get('/health')).json?.ok === true,
				hint: 'Step 3: make the lab with setup.mjs, then check that .venv/bin/python app.py starts without an error.'
			},
			{
				name: 'A visitor who has not signed in gets 401 from the tickets API',
				test: async (ctx) => (await (await ctx.lab()).get('/api/tickets')).status === 401,
				hint: 'The lab changed: /api/tickets should ask for a signed-in user. Make a fresh copy with setup.mjs (rename the old folder first).'
			},
			{
				name: 'A request addressed to another host name is refused',
				test: async (ctx) => (await (await ctx.lab()).statusForHost('/health', 'helpdesk.example.com')) === 400,
				hint: 'The guard in lab_guard.py (check_host) is missing or changed. Put the original file back.'
			},
			{
				name: 'The lab refuses to listen on 0.0.0.0',
				test: (ctx) => ctx.labRefuses('0.0.0.0'),
				hint: 'The loopback check in main() is missing or changed. Put the original app.py back before you go on.'
			}
		],
		fixtures: {
			good: (fx) => { fx.setup('helpdesk-lab'); },
			bad: (fx) => {
				fx.setup('helpdesk-lab');
				fx.replace('app.py', 'if not is_loopback(a.host):', 'if False:');
				fx.replace('app.py', '        lab_guard.check_host(request.host)', '        pass  # check removed');
			}
		}
	}
};

const RULES = ['Permission', 'Scope', 'Time', 'Methods', 'Off-limits', 'Stop conditions', 'Contacts', 'Data handling'];
const RECORD = ['Service', '0 ·', '1 ·', '2 ·', '3 ·', '4 ·'];

export const browser = {
	[SLUG + '0-2-rules-of-engagement-test-only-what-you-own']: [
		{
			after: 'Stop conditions are the part people forget.',
			k: 'input',
			title: 'Check: your rules of engagement',
			prompt: 'Paste your filled-in rules for the lab (from Try it). The check looks for every section.',
			validator: 'markdownSections',
			args: RULES,
			placeholder: '# Rules of engagement\n\n## Permission\n...',
			sample: '# Rules of engagement\n' + RULES.map((r) => `\n## ${r}\n- agreed\n`).join(''),
			wrong: '# Rules of engagement\n\n## Scope\n- http://127.0.0.1:5050\n\n## Time\n- today\n'
		}
	],
	[SLUG + '0-3-your-service-and-the-security-record']: [
		{
			after: 'Be honest about what you know.',
			k: 'input',
			title: 'Check: your Security record',
			prompt: 'Paste your Security record (from Try it). The check looks for the Service table heading and the first numbered sections.',
			validator: 'markdownSections',
			args: RECORD,
			placeholder: '# Security record\n\n## Service\n...',
			sample: '# Security record\n\n## Service\n' + RECORD.slice(1).map((r) => `\n## ${r} section\n`).join(''),
			wrong: '# Security record\n\n## Service\n\nhelpdesk-lab, mine\n'
		}
	]
};
