// Checks for Module 10 · Dependencies and the supply chain. Format: see ../README.md.
// deps-lab is only ever read and scanned: nothing here installs a package.

// deps-lab's three files after Lesson 10.4: versions with no known finding in the offline database.
const PACKAGE_JSON = JSON.stringify({ name: 'deps-lab', version: '1.0.0', private: true, dependencies: { lodash: '4.18.1', ms: '2.1.3' } }, null, 2) + '\n';
export const FIXED = {
	'requirements.txt': 'flask==3.1.3\njinja2==3.1.6\nrequests==2.34.2\npyyaml==6.0.3\n',
	'package.json': PACKAGE_JSON,
	'package-lock.json': JSON.stringify({ name: 'deps-lab', version: '1.0.0', lockfileVersion: 3, requires: true, packages: { '': { name: 'deps-lab', version: '1.0.0', dependencies: { lodash: '4.18.1', ms: '2.1.3' } }, 'node_modules/lodash': { version: '4.18.1' }, 'node_modules/ms': { version: '2.1.3' } } }, null, 2) + '\n'
};
const PYPI = ['flask', 'jinja2', 'requests', 'pyyaml'];
const NPM = ['lodash', 'ms'];

const text = (ctx, f) => (ctx.exists(f) ? ctx.readFile(f) : '');
const json = (ctx, f) => { try { return JSON.parse(text(ctx, f)); } catch { return null; } };

/** name -> exact version, from `name==version` lines (hash lines may follow them). */
function pins(ctx) {
	const out = {};
	for (const line of text(ctx, 'requirements.txt').split('\n')) {
		const m = line.match(/^\s*([A-Za-z0-9._-]+)\s*==\s*([0-9][0-9A-Za-z.]*)\s*(\\|;|#|--|$)/);
		if (m) out[m[1].toLowerCase()] = m[2];
	}
	return out;
}

/** name -> version for the two npm packages, from package-lock.json. */
function locked(ctx) {
	const packages = json(ctx, 'package-lock.json')?.packages || {};
	return Object.fromEntries(NPM.map((n) => [n, packages['node_modules/' + n]?.version]).filter(([, v]) => /^\d+\.\d+\.\d+$/.test(v || '')));
}

function satisfies(version, spec) {
	const m = String(spec).match(/^(\^|~)?(\d+)\.(\d+)\.(\d+)$/);
	if (!m || !version) return false;
	const v = version.split('.').map(Number);
	const s = m.slice(2).map(Number);
	const atLeast = v[0] - s[0] || v[1] - s[1] || v[2] - s[2];
	if (!m[1]) return atLeast === 0;
	return atLeast >= 0 && v[0] === s[0] && (m[1] === '^' || v[1] === s[1]);
}

/** Each [[IgnoredVulns]] block needs an id, a reason and a date in the future; blanket overrides are refused. */
function exceptionsAreRecorded(ctx) {
	const toml = text(ctx, 'osv-scanner.toml').replace(/^\s*#.*$/gm, '');
	if (/\[\[?\s*PackageOverrides/.test(toml)) return false;
	return toml.split(/^\s*\[\[IgnoredVulns\]\]\s*$/m).slice(1).every((b) => {
		const id = b.match(/^\s*id\s*=\s*"([^"]+)"/m);
		const reason = b.match(/^\s*reason\s*=\s*"([^"]*)"/m);
		const until = b.match(/^\s*effectiveUntil\s*=\s*(\d{4}-\d{2}-\d{2})/m);
		return !!id && !!reason && reason[1].trim().length >= 20 && !!until && Date.parse(until[1]) > Date.now();
	});
}

/** name -> version for every library in the learner's CycloneDX file. */
function sbomVersions(ctx) {
	const doc = json(ctx, 'sbom.cdx.json');
	if (doc?.bomFormat !== 'CycloneDX') return null;
	return Object.fromEntries((doc.components || []).filter((c) => c.type === 'library').map((c) => [String(c.name).toLowerCase(), c.version]));
}

const answer = (ctx, name) => (text(ctx, 'sbom-answers.txt').match(new RegExp(`^\\s*${name}\\s*:\\s*(.+?)\\s*$`, 'im')) || [])[1]?.toLowerCase();

const sbomFor = (versions) => JSON.stringify({ bomFormat: 'CycloneDX', specVersion: '1.7', version: 1, components: Object.entries(versions).map(([name, version]) => ({ type: 'library', name, version, purl: `pkg:${NPM.includes(name) ? 'npm' : 'pypi'}/${name}@${version}` })) }, null, 2) + '\n';
const writeFixed = (fx) => { for (const [f, s] of Object.entries(FIXED)) fx.write(f, s); };

export const local = {
	'10.4': {
		title: 'Lesson 10.4 · OSV-Scanner: clear the findings in deps-lab',
		dir: 'deps-lab',
		needs: ['osv-scanner'],
		checks: [
			{
				name: 'OSV-Scanner finds no known vulnerability, apart from recorded exceptions',
				test: (ctx) => ctx.osv().every((p) => !p.ids.length),
				hint: 'Step 4: run the scan again and raise each package still listed. If you made an SBOM file here already, it is scanned too: make it again (Lesson 10.5).'
			},
			{
				name: 'The lockfiles still name all six packages, each at one exact version',
				test: (ctx) => { const p = pins(ctx); const l = locked(ctx); return PYPI.every((n) => p[n]) && NPM.every((n) => l[n]); },
				hint: 'Step 4: change version numbers, do not delete lines. requirements.txt uses name==version.'
			},
			{
				name: 'package.json and package-lock.json agree',
				test: (ctx) => {
					const wanted = json(ctx, 'package.json')?.dependencies;
					const root = json(ctx, 'package-lock.json')?.packages?.['']?.dependencies;
					const l = locked(ctx);
					return !!wanted && !!root && NPM.every((n) => wanted[n] === root[n] && satisfies(l[n], wanted[n]));
				},
				hint: 'Step 4: the lodash range must be the same in package.json and in the "" entry of the lockfile, and the locked version must fit it.'
			},
			{
				name: 'Every exception has a reason and a date that has not passed',
				test: exceptionsAreRecorded,
				hint: 'Step 6: each [[IgnoredVulns]] entry needs id, a reason of a full sentence and effectiveUntil = YYYY-MM-DD in the future. No PackageOverrides.'
			},
			{
				name: 'Nothing was installed in deps-lab',
				test: (ctx) => !ctx.exists('node_modules') && !ctx.exists('.venv'),
				hint: 'deps-lab is only scanned. It should have no node_modules or .venv folder: rename deps-lab and set it up again.'
			}
		],
		fixtures: {
			good: (fx) => { fx.setup('deps-lab'); writeFixed(fx); },
			bad: (fx) => { fx.setup('deps-lab'); }
		}
	},
	'10.5': {
		title: 'Lesson 10.5 · SBOM: answer "do we use it?" from the file',
		dir: 'deps-lab',
		needs: [],
		checks: [
			{
				name: 'sbom.cdx.json is a CycloneDX SBOM that matches the lockfiles',
				test: (ctx) => {
					const found = sbomVersions(ctx);
					const want = { ...pins(ctx), ...locked(ctx) };
					return !!found && Object.keys(want).length >= 6 && Object.entries(want).every(([n, v]) => found[n] === v);
				},
				hint: 'Step 1: make the file again in deps-lab, after your last change to the lockfiles.'
			},
			{
				name: 'sbom-answers.txt gives the versions of PyYAML and lodash',
				test: (ctx) => { const found = sbomVersions(ctx) || {}; return ['pyyaml', 'lodash'].every((n) => found[n] && answer(ctx, n) === found[n]); },
				hint: 'Step 3: one line each, like "pyyaml: <version>", with the version your sbom.cdx.json lists.'
			},
			{
				name: 'sbom-answers.txt says what the file can tell you about urllib3',
				test: (ctx) => { const found = sbomVersions(ctx); return !!found && !found.urllib3 && answer(ctx, 'urllib3') === 'not listed'; },
				hint: 'Step 3: search the SBOM for urllib3, then write "urllib3: not listed". Lesson section 1 says why that is not the same as "not used".'
			}
		],
		fixtures: {
			good: (fx) => {
				fx.setup('deps-lab');
				writeFixed(fx);
				const versions = { flask: '3.1.3', jinja2: '3.1.6', requests: '2.34.2', pyyaml: '6.0.3', lodash: '4.18.1', ms: '2.1.3' };
				fx.write('sbom.cdx.json', sbomFor(versions));
				fx.write('sbom-answers.txt', 'pyyaml: 6.0.3\nlodash: 4.18.1\nurllib3: not listed\n');
			},
			bad: (fx) => { fx.setup('deps-lab'); }
		}
	}
};

export const browser = {};
