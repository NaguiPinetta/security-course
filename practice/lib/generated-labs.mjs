// Practice folders written by code. Their fake secrets and old package versions are assembled here at setup time,
// so the public course repo never contains a string that looks like a live secret or a vulnerable lockfile.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** Fake credentials, clearly labelled. Each is joined from pieces and was never valid anywhere. */
export const FAKE = {
	github: ['ghp', '_', 'R7kQ2mX9vB4nT6wZ', '1cY8pL3sD5fG0hJ7aE2u'].join(''),
	apiKey: ['k9F2', 'xQ7vL4mB8nR1tY6w', 'Z3pC5sD0gH2jK9aE'].join('')
};

/** Module 9: a small repo that leaked a token in an old commit and still has a key in a file. */
export function buildSecretsLab(dir, commit) {
	const put = (f, s) => writeFileSync(join(dir, f), s);
	put('README.md', '# secrets-lab\n\nPractice repo for Module 9. Every credential in it is fake and was never valid.\n');
	put('.gitignore', '*.log\n');
	commit('Start the notifier');
	put('notify.py', `"""Posts a message when a ticket closes. FAKE credentials, for practice only."""\nGITHUB_TOKEN = "${FAKE.github}"\n\n\ndef headers():\n    return {"Authorization": f"Bearer {GITHUB_TOKEN}"}\n`);
	commit('Add the notifier script');
	put('notify.py', '"""Posts a message when a ticket closes."""\nimport os\n\n\ndef headers():\n    return {"Authorization": f"Bearer {os.environ[\'NOTIFY_TOKEN\']}"}\n');
	commit('Remove the token from the script');
	put('settings.py', `# FAKE key, for practice only\nMAIL_API_KEY = "${FAKE.apiKey}"\nMAIL_FROM = "helpdesk@example.com"\n`);
	commit('Add mail settings');
}

/** Module 10: old, really vulnerable versions of real packages, in lockfiles that are only ever scanned. */
export function buildDepsLab(dir, commit) {
	const put = (f, s) => writeFileSync(join(dir, f), s);
	const old = (name, version) => `${name}==${version}\n`;
	put('README.md', '# deps-lab\n\nPractice repo for Module 10. The lockfiles name old versions with known vulnerabilities. Scan them; never install them.\n');
	put('requirements.txt', old('flask', '3.1.3') + old('jinja2', '3.1.2') + old('requests', '2.25.0') + old('pyyaml', '5.3'));
	put('package.json', JSON.stringify({ name: 'deps-lab', version: '1.0.0', private: true, dependencies: { lodash: '^4.17.15', ms: '2.1.3' } }, null, 2) + '\n');
	put('package-lock.json', JSON.stringify({ name: 'deps-lab', version: '1.0.0', lockfileVersion: 3, requires: true, packages: { '': { name: 'deps-lab', version: '1.0.0', dependencies: { lodash: '^4.17.15', ms: '2.1.3' } }, 'node_modules/lodash': { version: '4.17.15' }, 'node_modules/ms': { version: '2.1.3' } } }, null, 2) + '\n');
	commit('Starting state: deps-lab');
}
