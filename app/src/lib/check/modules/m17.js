// Exercises of Module 17: Python exercises (exercises/modules/m17-governance-for-small-teams/) and one browser card.
const PLAN = `# My next 90 days in security

## Direction
Application security, because I review most pull requests.

## Keep
Weekly: new scan findings, 20 minutes.

## Build
A threat model for each large change.

## Learn
One incident report each month.

## Time
Two hours a week, agreed with my lead.

## Stop
No new certificate this quarter.
`;

export const local = {};
export const browser = {
	'modules/m17-governance-for-small-teams/17-5-careers-certifications-and-where-to-go-next': [
		{
			after: 'Learn from real failures.',
			k: 'input',
			title: 'Check: your 90-day plan',
			prompt: 'Paste your plan, with its title line and six headings. Do the Try it below first.',
			validator: 'markdownSections',
			args: ['Direction', 'Keep', 'Build', 'Learn', 'Time', 'Stop'],
			placeholder: '# My next 90 days in security',
			sample: PLAN,
			wrong: PLAN.replace('## Stop', '## Notes')
		}
	]
};
