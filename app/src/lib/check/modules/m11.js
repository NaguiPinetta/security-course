// Checks for Module 11 · CI security gates. Format: see ../README.md.
import { yaml } from '../text.js';
import { workflowSecurity } from '../actions.js';

const SLUG = 'modules/m11-ci-security-gates/';
const CI = '.github/workflows/ci.yml';
const RULE = '.semgrep/helpdesk.yml';
const SAMPLES = 'security/rule_samples.py';

// A made-up commit SHA, for fixtures and card samples only. It points at no real commit.
const FAKE_SHA = 'a'.repeat(40);

export const CI_AS_SHIPPED = `name: CI
on:
  pull_request_target:
permissions: write-all
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          ref: \${{ github.event.pull_request.head.sha }}
      - run: echo "Testing \${{ github.event.pull_request.title }}"
      - run: echo "Using key \${{ secrets.DEPLOY_KEY }}"
      - run: pip install -r requirements.txt
`;

export const CI_FIXED = `name: CI
on:
  pull_request:
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@${FAKE_SHA} # FAKE SHA, for practice only
        with:
          persist-credentials: false
      - env:
          PR_TITLE: \${{ github.event.pull_request.title }}
        run: echo "Testing $PR_TITLE"
      - run: pip install -r requirements.txt
`;

export const RULE_TEXT = `rules:
  - id: course.lab.shell-true
    languages: [python]
    severity: ERROR
    message: >-
      A command runs through a shell. Pass a list of arguments and drop shell=True.
    pattern: subprocess.$FUNC(..., shell=True, ...)
`;

export const SAMPLES_TEXT = `# Test code for the rule in .semgrep/helpdesk.yml. Scanned only, never run.
import subprocess


def bad(label):
    subprocess.run(f"tar -czf {label}.tar.gz notes", shell=True)  # must be found


def good(label):
    subprocess.run(["tar", "-czf", f"{label}.tar.gz", "notes"])  # must not be found
`;

export const SSH_AS_SHIPPED = 'cidr_blocks = ["0.0.0.0/0"]';
export const SSH_FIXED = 'cidr_blocks = ["203.0.113.10/32"]';

/** The workflow parsed and linted, or null when it is missing or is not a valid workflow. */
function ciFile(ctx) {
	if (!ctx.exists(CI)) return null;
	const text = ctx.readFile(CI);
	const y = yaml(text);
	if (!y.ok || !y.data?.jobs) return null;
	const errors = workflowSecurity(text).messages.filter((m) => m.level === 'error').map((m) => m.text);
	const steps = Object.values(y.data.jobs).flatMap((j) => j?.steps || []);
	return { data: y.data, errors, steps };
}
const lint = (ctx, re) => { const w = ciFile(ctx); return !!w && !w.errors.some((e) => re.test(e)); };
const readOnly = (p) => p === 'read-all' || (!!p && typeof p === 'object' && !Object.values(p).includes('write'));

/** Lines of the sample file, and the lines on which the learner's rule reports something. */
function ruleRun(ctx) {
	if (!ctx.exists(RULE) || !ctx.exists(SAMPLES)) return null;
	// The scanner reads rules relative to the course's rules folder, so climb to the root first.
	const rules = ['../'.repeat(40) + ctx.dir.replace(/^\//, '') + '/' + RULE];
	const lines = ctx.readFile(SAMPLES).split('\n');
	const found = ctx.semgrep({ rules }).filter((f) => f.path === SAMPLES).map((f) => f.line);
	const marked = lines.map((l, i) => (/# must be found/.test(l) ? i + 1 : 0)).filter(Boolean);
	return { found, marked, hasGood: lines.some((l) => /# must not be found/.test(l)) };
}

export const local = {
	'11.2': {
		title: 'Lesson 11.2 · Harden the CI workflow',
		dir: 'helpdesk-lab',
		checks: [
			{
				name: 'The workflow token has no write access',
				test: (ctx) => {
					const w = ciFile(ctx);
					return !!w && readOnly(w.data.permissions) && Object.values(w.data.jobs).every((j) => j.permissions === undefined || readOnly(j.permissions));
				},
				hint: 'Step 3: replace "permissions: write-all" with "permissions:" and "contents: read", and keep the file valid YAML.'
			},
			{
				name: 'Every action is pinned to a full commit SHA',
				test: (ctx) => lint(ctx, /pinned to/) && ciFile(ctx).steps.some((s) => String(s?.uses || '').startsWith('actions/checkout@')),
				hint: 'Step 3: keep the checkout step and replace @v4 with a 40 character commit SHA.'
			},
			{
				name: 'No job runs the pull request\'s code with secrets',
				test: (ctx) => {
					const w = ciFile(ctx);
					if (!w) return false;
					const on = w.data.on ?? w.data.true;
					const events = typeof on === 'string' ? [on] : Array.isArray(on) ? on : Object.keys(on || {});
					return !events.includes('pull_request_target') && !events.includes('workflow_run');
				},
				hint: 'Step 3: change the trigger from pull_request_target to pull_request and remove the ref: line.'
			},
			{
				name: 'No pull request text is pasted into a shell script',
				test: (ctx) => lint(ctx, /script injection/),
				hint: 'Step 3: put the title in env: as PR_TITLE and use "$PR_TITLE" in the script.'
			},
			{
				name: 'No step prints a secret',
				test: (ctx) => lint(ctx, /prints a secret/),
				hint: 'Step 3: delete the step that echoes DEPLOY_KEY. The test job does not need it.'
			}
		],
		fixtures: {
			good: (fx) => { fx.setup('helpdesk-lab'); fx.write(CI, CI_FIXED); },
			bad: (fx) => { fx.setup('helpdesk-lab'); }
		}
	},
	'11.3': {
		title: 'Lesson 11.3 · Write a Semgrep rule',
		dir: 'helpdesk-lab',
		needs: ['semgrep'],
		checks: [
			{
				name: 'Your rule has the id course.lab.shell-true and severity ERROR',
				test: (ctx) => ctx.exists(RULE) && (yaml(ctx.readFile(RULE)).data?.rules || []).some((r) => r?.id === 'course.lab.shell-true' && r.severity === 'ERROR'),
				hint: 'Step 2: create .semgrep/helpdesk.yml with the rule exactly as shown.'
			},
			{
				name: 'The rule finds the line marked "must be found"',
				test: (ctx) => { const r = ruleRun(ctx); return !!r && r.marked.length > 0 && r.marked.every((n) => r.found.includes(n)); },
				hint: 'Step 2: security/rule_samples.py needs the marked line, and the pattern must match subprocess calls with shell=True.'
			},
			{
				name: 'The rule stays quiet on the safe call',
				test: (ctx) => { const r = ruleRun(ctx); return !!r && r.hasGood && r.found.length > 0 && r.found.every((n) => r.marked.includes(n)); },
				hint: 'Step 2: the pattern must require shell=True; a list of arguments without it must not be reported.'
			}
		],
		fixtures: {
			good: (fx) => { fx.setup('helpdesk-lab'); fx.write(RULE, RULE_TEXT); fx.write(SAMPLES, SAMPLES_TEXT); },
			bad: (fx) => { fx.setup('helpdesk-lab'); fx.write(RULE, RULE_TEXT.replace('..., shell=True, ...', '...')); fx.write(SAMPLES, SAMPLES_TEXT); }
		}
	},
	'11.5': {
		title: 'Lesson 11.5 · Close SSH to the internet',
		dir: 'helpdesk-lab',
		needs: ['trivy'],
		checks: [
			{
				name: 'deploy/main.tf still declares the helpdesk security group',
				test: (ctx) => ctx.exists('deploy/main.tf') && /resource\s+"aws_security_group"\s+"helpdesk"/.test(ctx.readFile('deploy/main.tf')),
				hint: 'Step 3: change the address range only; do not remove the resource.'
			},
			{
				name: 'Trivy no longer finds SSH open to the whole internet',
				test: (ctx) => ctx.exists('deploy/main.tf') && !(ctx.trivy('config', 'deploy/main.tf').Results || []).some((r) => (r.Misconfigurations || []).some((m) => m.ID === 'AWS-0107')),
				hint: 'Step 3: in the ingress block, replace "0.0.0.0/0" with one narrow range such as "203.0.113.10/32".'
			}
		],
		fixtures: {
			good: (fx) => { fx.setup('helpdesk-lab'); fx.replace('deploy/main.tf', SSH_AS_SHIPPED, SSH_FIXED); },
			bad: (fx) => { fx.setup('helpdesk-lab'); }
		}
	}
};

const PIPELINE_MODEL = `boundaries:
  - { id: b1, name: Outsider's pull request to runner }
  - { id: b2, name: Third-party code to runner }
flows:
  - { id: p1, from: contributor, to: runner, data: "code, title, branch name", crosses: [b1] }
  - { id: p2, from: action repository, to: runner, data: "action code", crosses: [b2] }
threats:
  - { id: t1, flow: p1, stride: E, threat: a pull request runs its own code with a write token, control: use pull_request with a read-only token, owner: alice, status: decided }
  - { id: t2, flow: p1, stride: T, threat: a title runs as shell commands, control: pass it through env, owner: alice, status: decided }
  - { id: t3, flow: p1, stride: I, threat: a job prints a secret into the log, control: no secrets in test jobs, owner: bob, status: open }
  - { id: t4, flow: p2, stride: T, threat: a tag is moved to malicious code, control: pin a commit SHA, owner: alice, status: decided }
  - { id: t5, flow: p2, stride: I, threat: an action reads runner secrets, control: give the job no secrets it does not need, owner: bob, status: open }
  - { id: t6, flow: p2, stride: E, threat: an action uses the workflow token to push, control: contents read only, owner: bob, status: guess }
`;

export const browser = {
	[SLUG + '11-1-threats-to-the-build-pipeline']: [
		{
			after: 'Draw it the Module 4 way.',
			k: 'input',
			title: 'Check: your pipeline threat model',
			prompt: 'Paste your pipeline-threats.yaml. It needs boundaries, flows, and at least six threats, with every boundary-crossing flow covered.',
			validator: 'threatModel',
			args: { minThreats: 6 },
			placeholder: 'boundaries:\n  - { id: b1, name: ... }',
			sample: PIPELINE_MODEL,
			wrong: PIPELINE_MODEL.replace(/flow: p2/g, 'flow: p1')
		}
	],
	[SLUG + '11-2-hardening-github-actions-workflows']: [
		{
			after: 'The workflow linter in this course reads the same five things.',
			k: 'input',
			title: 'Check: lint your workflow',
			prompt: 'Paste your fixed .github/workflows/ci.yml. Fix every error it reports.',
			validator: 'workflowSecurity',
			placeholder: 'name: CI\non:\n  ...',
			sample: CI_FIXED,
			wrong: CI_AS_SHIPPED
		}
	]
};
