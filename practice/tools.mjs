#!/usr/bin/env node
// The course's scanners, pinned. Installs them into one folder you own, checks every download against a
// SHA-256 written here (not one fetched next to the download), and fetches the vulnerability databases once so
// that `check` can run offline afterwards.
//
//   node practice/tools.mjs install     download and verify the pinned tools and databases (needs network, once)
//   node practice/tools.mjs verify      say which tools are installed at the pinned versions (offline)
//   node practice/tools.mjs path        print the folder the tools live in
//
// Folder: $SECURITY_TOOLS, or ~/security-practice/.tools. macOS and Linux (Windows: use WSL 2).
// Nothing outside that folder is changed. Nothing is deleted. Needs Node 22+, Python 3.10+, tar, git.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { chmodSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync, realpathSync } from 'node:fs';
import { homedir, platform, arch } from 'node:os';
import { join } from 'node:path';

export const TOOLS_DIR = process.env.SECURITY_TOOLS || join(homedir(), 'security-practice', '.tools');
const bin = (n) => join(TOOLS_DIR, 'bin', n);

// Pinned 2026-12-17 (TASK-01). Each version is at least two weeks old and was checked against the project's
// security advisories. Trivy: v0.69.4 and the Docker Hub images v0.69.5 and v0.69.6 were malicious
// (GHSA-69fq-xp46-6x23, March 2026); 0.77.0 is an immutable release built after that.
export const PINS = {
	trivy: {
		version: '0.77.0',
		url: (a) => `https://github.com/aquasecurity/trivy/releases/download/v0.77.0/trivy_0.77.0_${a}.tar.gz`,
		assets: {
			'darwin-arm64': ['macOS-ARM64', '83a0ed9b360e31c07b9bdfed3dadea01136f83fbe3b7f6f57112b2aa033783c5'],
			'darwin-x64': ['macOS-64bit', '80418b41b3371b2013a28d438f6051e0d430ba6619a71efb4bcb423b367fdfd7'],
			'linux-x64': ['Linux-64bit', 'c9504e6ff8184b91e8e7266c84ad8538f76347f1e5488e07cb083855883cd9a6'],
			'linux-arm64': ['Linux-ARM64', 'fd74c0251b136a68532f1cdbe38c3a52c2da1b4f11b0b81f643babfbc36ca595']
		},
		tar: 'trivy',
		versionArgs: ['--version'], versionRe: /Version:\s*([\d.]+)/
	},
	'osv-scanner': {
		version: '2.7.1',
		url: (a) => `https://github.com/google/osv-scanner/releases/download/v2.7.1/osv-scanner_${a}`,
		assets: {
			'darwin-arm64': ['darwin_arm64', 'b22c02877a811c8f78956e8643efa554932b7378f590d13f8e97d4e9448a29f3'],
			'darwin-x64': ['darwin_amd64', 'b8420d5485ba792626315f1bf9a5a2046e971d38eea75bf9090c38852dbc3b1b'],
			'linux-x64': ['linux_amd64', 'fb7dab19a8bd9bbe5c3189f09d4b7ee1820c9553a23bac202648a56efd2f6ee8'],
			'linux-arm64': ['linux_arm64', '983d22fbad9724514e3fcc6acc83b5fa64c5ffa6b0d9f510028f22c1b223ff81']
		},
		tar: null,
		versionArgs: ['--version'], versionRe: /osv-scanner version:\s*([\d.]+)/
	},
	gitleaks: {
		version: '8.30.1',
		url: (a) => `https://github.com/gitleaks/gitleaks/releases/download/v8.30.1/gitleaks_8.30.1_${a}.tar.gz`,
		assets: {
			'darwin-arm64': ['darwin_arm64', 'b40ab0ae55c505963e365f271a8d3846efbc170aa17f2607f13df610a9aeb6a5'],
			'darwin-x64': ['darwin_x64', 'dfe101a4db2255fc85120ac7f3d25e4342c3c20cf749f2c20a18081af1952709'],
			'linux-x64': ['linux_x64', '551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb'],
			'linux-arm64': ['linux_arm64', 'e4a487ee7ccd7d3a7f7ec08657610aa3606637dab924210b3aee62570fb4b080']
		},
		tar: 'gitleaks',
		versionArgs: ['version'], versionRe: /([\d.]+)/
	},
	semgrep: {
		version: '1.187.0', // Semgrep CE from PyPI, into its own virtual environment
		versionArgs: ['--version'], versionRe: /([\d.]+)/
	}
};

const plat = () => `${platform()}-${arch()}`;
const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');

/** Path of an installed tool, or null. */
export function toolPath(name) {
	const p = name === 'semgrep' ? join(TOOLS_DIR, 'semgrep-venv', 'bin', 'semgrep') : bin(name);
	return existsSync(p) ? p : null;
}

export function installedVersion(name) {
	const p = toolPath(name);
	if (!p) return null;
	try {
		const out = execFileSync(p, PINS[name].versionArgs, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, SEMGREP_ENABLE_VERSION_CHECK: '0' }, timeout: 60000 });
		return (out.match(PINS[name].versionRe) || [])[1] || null;
	} catch { return null; }
}

async function download(url) {
	const r = await fetch(url, { redirect: 'follow' });
	if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
	return Buffer.from(await r.arrayBuffer());
}

async function installBinary(name) {
	const pin = PINS[name];
	const a = pin.assets[plat()];
	if (!a) throw new Error(`${name}: no pinned build for ${plat()}. On Windows, use WSL 2.`);
	const buf = await download(pin.url(a[0]));
	const got = sha256(buf);
	if (got !== a[1]) throw new Error(`${name}: checksum mismatch (expected ${a[1]}, got ${got}). Nothing was installed. Do not retry from another source; tell the course maintainers.`);
	mkdirSync(join(TOOLS_DIR, 'bin'), { recursive: true });
	mkdirSync(join(TOOLS_DIR, 'downloads'), { recursive: true });
	const file = join(TOOLS_DIR, 'downloads', pin.url(a[0]).split('/').pop());
	writeFileSync(file, buf);
	if (pin.tar) {
		execFileSync('tar', ['-xzf', file, '-C', join(TOOLS_DIR, 'downloads'), pin.tar]);
		renameSync(join(TOOLS_DIR, 'downloads', pin.tar), bin(name));
	} else renameSync(file, bin(name));
	chmodSync(bin(name), 0o755);
}

function installSemgrep() {
	const venv = join(TOOLS_DIR, 'semgrep-venv');
	if (!existsSync(venv)) execFileSync('python3', ['-m', 'venv', venv], { stdio: 'inherit' });
	execFileSync(join(venv, 'bin', 'pip'), ['install', '--disable-pip-version-check', '-q', `semgrep==${PINS.semgrep.version}`], { stdio: 'inherit' });
}

/** The one-time database downloads. After this, scanners run with their offline flags. */
function fetchDatabases() {
	const cache = join(TOOLS_DIR, 'trivy-cache');
	execFileSync(bin('trivy'), ['image', '--download-db-only', '--cache-dir', cache], { stdio: 'inherit' });
	const osv = join(TOOLS_DIR, 'osv-db');
	mkdirSync(osv, { recursive: true });
	// osv-scanner downloads the databases for the ecosystems it sees; a tiny lockfile names PyPI and npm
	const probe = join(TOOLS_DIR, 'osv-probe');
	mkdirSync(probe, { recursive: true });
	writeFileSync(join(probe, 'requirements.txt'), 'flask==3.1.3\n');
	writeFileSync(join(probe, 'package-lock.json'), JSON.stringify({ name: 'probe', lockfileVersion: 3, packages: { '': { name: 'probe' }, 'node_modules/ms': { version: '2.1.3' } } }));
	try {
		execFileSync(bin('osv-scanner'), ['scan', 'source', '--offline-vulnerabilities', '--download-offline-databases', '--no-ignore', probe], { stdio: 'inherit', env: { ...process.env, OSV_SCANNER_LOCAL_DB_CACHE_DIRECTORY: osv } });
	} catch (e) { if (e.status !== 1) throw e; } // exit 1 = vulnerabilities found, which is fine here
}

async function main(cmd) {
	if (cmd === 'path') { console.log(TOOLS_DIR); return 0; }
	if (cmd === 'install') {
		for (const n of ['trivy', 'osv-scanner', 'gitleaks']) {
			if (installedVersion(n) === PINS[n].version) { console.log(`✓ ${n} ${PINS[n].version} already installed`); continue; }
			process.stdout.write(`… ${n} ${PINS[n].version}: downloading and checking the SHA-256\n`);
			await installBinary(n);
			console.log(`✓ ${n} ${PINS[n].version}`);
		}
		if (installedVersion('semgrep') !== PINS.semgrep.version) { console.log(`… semgrep ${PINS.semgrep.version} from PyPI`); installSemgrep(); }
		console.log('… vulnerability databases (Trivy, OSV) for offline scans');
		fetchDatabases();
		console.log(`\nDone. Tools are in ${TOOLS_DIR}. From now on, check runs offline.`);
		return 0;
	}
	if (cmd === 'verify') {
		let ok = true;
		for (const n of Object.keys(PINS)) {
			const v = installedVersion(n);
			const good = v === PINS[n].version;
			ok &&= good;
			console.log(`${good ? '✓' : '✗'} ${n.padEnd(12)} ${v ? v : 'not installed'}${good ? '' : `  (pinned: ${PINS[n].version})`}`);
		}
		const dbs = [['Trivy DB', join(TOOLS_DIR, 'trivy-cache', 'db', 'trivy.db')], ['OSV DB', join(TOOLS_DIR, 'osv-db')]];
		for (const [n, p] of dbs) { const e = existsSync(p); ok &&= e; console.log(`${e ? '✓' : '✗'} ${n.padEnd(12)} ${e ? p : 'missing: run install'}`); }
		return ok ? 0 : 1;
	}
	console.log('Usage: node practice/tools.mjs install | verify | path');
	return 1;
}

if (process.argv[1] && realpathSync(process.argv[1]) === import.meta.filename) process.exit(await main(process.argv[2]));
