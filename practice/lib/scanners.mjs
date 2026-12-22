// Adapters for the course's scanners. Each one runs the pinned tool from the tools folder, always with its
// offline flags, and returns parsed findings. A missing tool throws an error that says how to install it.
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { toolPath, TOOLS_DIR } from '../tools.mjs';

const RULES = resolve(import.meta.dirname, '../rules');

function need(name) {
	const p = toolPath(name);
	if (!p) throw new Error(`${name} is not installed. Run once (needs network): node practice/tools.mjs install`);
	return p;
}

// Run a scanner; exit codes listed in `findingsExit` mean "ran and found something", not failure.
function run(name, args, { cwd, findingsExit = [1] } = {}) {
	const env = {
		...process.env,
		SEMGREP_ENABLE_VERSION_CHECK: '0', SEMGREP_SEND_METRICS: 'off',
		OSV_SCANNER_LOCAL_DB_CACHE_DIRECTORY: join(TOOLS_DIR, 'osv-db'),
		TRIVY_CACHE_DIR: join(TOOLS_DIR, 'trivy-cache'), TRIVY_SKIP_DB_UPDATE: 'true', TRIVY_SKIP_JAVA_DB_UPDATE: 'true', TRIVY_OFFLINE_SCAN: 'true',
		TRIVY_DISABLE_VEX_NOTICE: 'true'
	};
	try {
		return execFileSync(need(name), args, { cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 << 20, timeout: 300000 });
	} catch (e) {
		if (findingsExit.includes(e.status) && e.stdout) return e.stdout;
		throw new Error(`${name} failed (exit ${e.status}): ${(e.stderr || e.message).toString().trim().split('\n').slice(-4).join(' ')}`);
	}
}

/** Semgrep CE with the course's local rules only. Returns [{ rule, path, line, message }]. */
export function semgrep(dir, { rules = ['semgrep'], only } = {}) {
	const args = ['scan', '--metrics=off', '--disable-version-check', '--json', '--quiet', '--exclude', '.venv', '--exclude', '.check'];
	for (const r of rules) args.push('--config', join(RULES, r));
	args.push('.');
	const out = JSON.parse(run('semgrep', args, { cwd: dir }));
	if (out.errors?.length) throw new Error(`semgrep reported errors: ${out.errors.map((e) => e.message || e.type).join('; ').slice(0, 300)}`);
	const found = out.results.map((r) => ({ rule: r.check_id.slice(r.check_id.lastIndexOf('course.')), path: r.path, line: r.start.line, message: r.extra?.message }));
	return only ? found.filter((f) => only.includes(f.rule)) : found;
}

/** gitleaks over the git history (default) or the files only. Returns [{ rule, file, line, commit }]. */
export function gitleaks(dir, { history = true } = {}) {
	const args = history ? ['git', '--report-format', 'json', '--report-path', '-', '--no-banner', '--redact', '.'] : ['dir', '--report-format', 'json', '--report-path', '-', '--no-banner', '--redact', '.'];
	const out = run('gitleaks', args, { cwd: dir });
	return JSON.parse(out || '[]').map((f) => ({ rule: f.RuleID, file: f.File, line: f.StartLine, commit: f.Commit }));
}

/** OSV-Scanner offline over lockfiles. Returns [{ ecosystem, name, version, ids }]. */
export function osv(dir) {
	const out = JSON.parse(run('osv-scanner', ['scan', 'source', '--offline', '--format', 'json', '--no-ignore', '-r', '.'], { cwd: dir }));
	const found = [];
	for (const r of out.results || []) for (const p of r.packages || []) found.push({ ecosystem: p.package.ecosystem, name: p.package.name, version: p.package.version, ids: (p.vulnerabilities || []).map((v) => v.id) });
	return found;
}

/** Trivy: kind is 'fs' (dependencies and secrets), 'config' (IaC and Dockerfiles), or 'image' (a local image). */
export function trivy(kind, target, { cwd, scanners } = {}) {
	const args = [kind, '--format', 'json', '--quiet', '--skip-db-update', '--offline-scan', '--cache-dir', join(TOOLS_DIR, 'trivy-cache')];
	if (kind === 'config') args.splice(4, 2, '--skip-check-update'); // built-in checks only; no database is involved
	if (scanners) args.push('--scanners', scanners);
	args.push(target);
	return JSON.parse(run('trivy', args, { cwd, findingsExit: [] }));
}

/** An SBOM of a folder's lockfiles as text: 'cyclonedx' or 'spdx-json'. */
export function sbom(dir, format = 'cyclonedx') {
	return run('trivy', ['fs', '--format', format, '--quiet', '--offline-scan', '--cache-dir', join(TOOLS_DIR, 'trivy-cache'), '.'], { cwd: dir, findingsExit: [] });
}
