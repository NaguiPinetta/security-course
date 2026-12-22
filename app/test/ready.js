// The local checks run real scanners and the lab. GitHub's build machine has neither, so CI skips them and says why.
// Anywhere else nothing is skipped: a missing tool is a failure.
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

const COURSE = resolve(import.meta.dirname, '../..');
process.env.SECURITY_TOOLS ||= join(COURSE, '.tools');
process.env.HELPDESK_PYTHON ||= join(COURSE, 'practice/helpdesk-lab/.venv/bin/python');
const { installedVersion, PINS } = await import('../../practice/tools.mjs');

const ready = existsSync(process.env.HELPDESK_PYTHON) && Object.keys(PINS).every((n) => installedVersion(n) === PINS[n].version);
export const skip = process.env.CI && !ready ? 'CI has no scanners or lab environment; run these on your computer' : false;
