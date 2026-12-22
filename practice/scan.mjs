#!/usr/bin/env node
// Run one of the course's pinned scanners on a folder, offline, and print what it found in plain lines.
//
//   node practice/scan.mjs semgrep  [folder]   the course's Semgrep rules (default folder: the current one)
//   node practice/scan.mjs gitleaks [folder]   secrets in the git history (add --files for the files only)
//   node practice/scan.mjs osv      [folder]   known vulnerabilities in lockfiles
//   node practice/scan.mjs trivy-config [folder]   misconfigurations in Dockerfiles and infrastructure as code
//   node practice/scan.mjs sbom [folder] [--spdx]     print an SBOM (CycloneDX by default)
//   add --only <text> to keep the findings whose line contains that text, for example --only sql
//
// Exit 0 when nothing is found, 1 when something is, 2 when the scanner could not run.
import { resolve } from 'node:path';
import * as scan from './lib/scanners.mjs';

const [tool, ...rest] = process.argv.slice(2);
const files = rest.includes('--files');
const onlyAt = rest.indexOf('--only');
const only = onlyAt >= 0 ? rest.splice(onlyAt, 2)[1] : '';
const dir = resolve(rest.find((a) => !a.startsWith('--')) || '.');

try {
	let lines = [];
	if (tool === 'semgrep') lines = scan.semgrep(dir).map((f) => `${f.path}:${f.line}  ${f.rule}\n    ${f.message}`);
	else if (tool === 'gitleaks') lines = scan.gitleaks(dir, { history: !files }).map((f) => `${f.file}:${f.line}  ${f.rule}${f.commit ? `  (commit ${f.commit.slice(0, 7)})` : ''}`);
	else if (tool === 'osv') lines = scan.osv(dir).filter((p) => p.ids.length).map((p) => `${p.ecosystem} ${p.name} ${p.version}  ${p.ids.join(', ')}`);
	else if (tool === 'trivy-config') {
		const out = scan.trivy('config', '.', { cwd: dir });
		for (const r of out.Results || []) for (const m of r.Misconfigurations || []) lines.push(`${r.Target}  ${m.ID} ${m.Severity}  ${m.Title}`);
	} else if (tool === 'sbom') { console.log(scan.sbom(dir, rest.includes('--spdx') ? 'spdx-json' : 'cyclonedx')); process.exit(0); } else { console.log('Usage: node practice/scan.mjs semgrep | gitleaks | osv | trivy-config | sbom [folder] [--only text]'); process.exit(2); }
	if (only) lines = lines.filter((l) => l.includes(only));
	console.log(lines.length ? lines.join('\n') : 'Nothing found.');
	console.log(`\n${lines.length} finding${lines.length === 1 ? '' : 's'} (${tool}, offline, ${dir})`);
	process.exit(lines.length ? 1 : 0);
} catch (e) { console.error(e.message); process.exit(2); }
