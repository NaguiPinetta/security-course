// The registry of browser validators: a card's `validator` is a key here, `args` its second argument.
import { yaml, workflow, markdownSections } from './text.js';
import { securityHeaders, cors } from './headers.js';
import { jwtConfig, jwtDecode } from './jwt.js';
import { workflowSecurity } from './actions.js';
import { spotBug } from './spot.js';
import { threatModel, rotationPolicy, runbook } from './docs.js';

export const VALIDATORS = { yaml, workflow, markdownSections, securityHeaders, cors, jwtConfig, jwtDecode, workflowSecurity, spotBug, threatModel, rotationPolicy, runbook };
