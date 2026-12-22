// Checks for Module 14 · Testing your own systems. Format: see ../README.md.
const SLUG = 'modules/m14-testing-your-own-systems/';

const PLAN_PARTS = ['Goal', 'Permission', 'Scope', 'Out of scope', 'Time window', 'Methods', 'Stop conditions', 'Contacts', 'Data handling', 'Provider rules'];
const PLAN = '# Test plan: my lab\n\n' + PLAN_PARTS.map((h) => `## ${h}\n\nsample answer\n`).join('\n');

const PRACTICE_PARTS = ['Target', 'Rules', 'Goal', 'Time box', 'Data handling', 'Back to my service'];
const PRACTICE = '# Practice plan\n\n' + PRACTICE_PARTS.map((h) => `## ${h}\n\nsample answer\n`).join('\n');

export const local = {};

export const browser = {
	[SLUG + '14-2-planning-a-test-scope-and-rules-of-engagement']: [
		{
			after: 'Before you start and after you stop.',
			k: 'input',
			title: 'Check: your test plan',
			prompt: 'Paste your testing document with the test plan filled in, title line ("# ...") included. Do the Try it below first.',
			validator: 'markdownSections',
			args: PLAN_PARTS,
			placeholder: '# Test plan: helpdesk-lab',
			sample: PLAN,
			wrong: PLAN.replace('## Stop conditions', '## Notes')
		}
	],
	[SLUG + '14-6-practising-legally-ctfs-and-practice-platforms']: [
		{
			after: 'Practise so that it helps your service.',
			k: 'input',
			title: 'Check: your practice plan',
			prompt: 'Paste your practice plan, with its title line and six headings. Do the Try it below first.',
			validator: 'markdownSections',
			args: PRACTICE_PARTS,
			placeholder: '# Practice plan',
			sample: PRACTICE,
			wrong: PRACTICE.replace('## Rules', '## Notes')
		}
	]
};
