// JWT verification settings: lint the options a service passes to its JWT library, written as JSON.
// The shape is library-neutral on purpose (each lesson shows how its keys map to PyJWT, jose and others):
//   { "algorithms": ["RS256"], "issuer": "...", "audience": "...", "require": ["exp","iat","sub"],
//     "leeway": 30, "maxAge": 900, "key": { "source": "jwks", "url": "https://.../jwks.json" },
//     "verifySignature": true, "verifyExp": true }
// Also decodes (never verifies) a token so a lesson can show its parts. Pure; nothing is fetched.

const result = (messages) => ({ ok: !messages.some((m) => m.level === 'error'), messages });
const err = (text) => ({ level: 'error', text });
const warn = (text) => ({ level: 'warn', text });
const good = (text) => ({ level: 'ok', text });

const ASYM = /^(RS|PS|ES)(256|384|512)$|^EdDSA$|^Ed25519$/;
const HMAC = /^HS(256|384|512)$/;

function b64url(s) {
	const pad = s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4);
	if (typeof atob === 'function') return decodeURIComponent(escape(atob(pad)));
	return Buffer.from(pad, 'base64').toString('utf8');
}

/** Split a compact JWT into header and payload. Throws with a plain message when it is not one. */
export function decodeJwt(token) {
	const parts = token.trim().split('.');
	if (parts.length !== 3) throw new Error(`A JWT has three parts separated by dots; this has ${parts.length}.`);
	try { return { header: JSON.parse(b64url(parts[0])), payload: JSON.parse(b64url(parts[1])), signed: parts[2].length > 0 }; }
	catch { throw new Error('The first two parts must be base64url-encoded JSON.'); }
}

/**
 * @param {string} text JSON settings
 * @param {{ issuer?: string, audience?: string, maxLifetime?: number }} expect values the exercise requires
 */
export function jwtConfig(text, expect = {}) {
	let c;
	try { c = JSON.parse(text); } catch (e) { return result([err(`Not valid JSON: ${e.message.split('\n')[0]}`)]); }
	if (!c || typeof c !== 'object' || Array.isArray(c)) return result([err('Write one JSON object of settings.')]);
	const m = [];
	if (c.verifySignature === false) m.push(err('verifySignature is false: any forged token would be accepted.'));
	if (c.verifyExp === false) m.push(err('verifyExp is false: stolen tokens would work forever.'));
	const algs = c.algorithms;
	if (!Array.isArray(algs) || !algs.length) m.push(err('List the allowed algorithms explicitly ("algorithms": ["RS256"]). Never let the token\'s own header choose.'));
	else {
		if (algs.some((a) => String(a).toLowerCase() === 'none')) m.push(err('"none" means unsigned tokens; remove it.'));
		const asym = algs.filter((a) => ASYM.test(a)), sym = algs.filter((a) => HMAC.test(a));
		if (asym.length && sym.length) m.push(err(`Mixing ${sym.join(', ')} with ${asym.join(', ')} allows key confusion: a public key used as an HMAC secret. Pick one family.`));
		for (const a of algs) if (!ASYM.test(a) && !HMAC.test(a) && String(a).toLowerCase() !== 'none') m.push(err(`"${a}" is not a JWS algorithm name.`));
		if (sym.length && c.key?.source === 'jwks') m.push(err('HMAC algorithms use a shared secret, not a public key set (JWKS).'));
	}
	if (!c.issuer) m.push(err('Check the issuer ("issuer"): otherwise a token from another system that shares the key passes.'));
	else if (expect.issuer && c.issuer !== expect.issuer) m.push(err(`issuer should be ${expect.issuer}.`));
	if (!c.audience) m.push(err('Check the audience ("audience"): otherwise a token minted for another API is accepted here.'));
	else if (expect.audience && c.audience !== expect.audience && !(Array.isArray(c.audience) && c.audience.includes(expect.audience))) m.push(err(`audience should be ${expect.audience}.`));
	const req = Array.isArray(c.require) ? c.require : [];
	for (const k of ['exp']) if (!req.includes(k)) m.push(err(`Require the "${k}" claim, so a token without it is refused rather than treated as never expiring.`));
	if (!req.includes('sub')) m.push(warn('Require "sub" if your code reads the user from it.'));
	if (typeof c.leeway === 'number' && c.leeway > 120) m.push(warn(`leeway ${c.leeway}s is generous; 30 to 60 seconds covers normal clock drift.`));
	const life = c.maxAge ?? c.maxLifetime;
	if (expect.maxLifetime && !(typeof life === 'number' && life <= expect.maxLifetime)) m.push(err(`Set maxAge to ${expect.maxLifetime} seconds or less for access tokens.`));
	const key = c.key || {};
	if (key.source === 'jwks') {
		if (!/^https:\/\//.test(key.url || '')) m.push(err('Fetch the JWKS from a fixed https:// URL in your config.'));
		if (c.trustJku || c.trustX5u || key.fromHeader) m.push(err('Never take the key or its URL from the token header (jku, x5u, jwk): the attacker writes the header.'));
	} else if (key.source === 'secret') {
		if (typeof key.value === 'string') m.push(err('The secret is written into the config; load it from the secret store (key.env or key.ref).'));
		if (typeof key.minBytes === 'number' && key.minBytes < 32) m.push(warn('HMAC secrets should be at least 32 random bytes for HS256.'));
	} else if (key.source === 'pem') {
		if (/BEGIN [A-Z ]*PRIVATE KEY/.test(key.value || '')) m.push(err('Verification needs only the public key; a private key here can mint tokens.'));
	} else m.push(err('Say where the verification key comes from: "key": { "source": "jwks" | "pem" | "secret", ... }.'));
	if (c.kidLookup === 'filesystem' || c.kidLookup === 'sql') m.push(err('The "kid" header is attacker-controlled; look it up only in your own key set, never as a path or query.'));
	if (!m.some((x) => x.level === 'error')) m.unshift(good('These settings verify signature, algorithm, issuer, audience and expiry.'));
	return result(m);
}

/** Decode a token and explain it; passes when it decodes and has the claims `expect.claims` lists. */
export function jwtDecode(text, expect = {}) {
	let d;
	try { d = decodeJwt(text); } catch (e) { return result([err(e.message)]); }
	const m = [good(`Header: ${JSON.stringify(d.header)}`), good(`Payload: ${JSON.stringify(d.payload)}`)];
	if (String(d.header.alg).toLowerCase() === 'none' || !d.signed) m.push(err('This token is unsigned (alg "none" or an empty signature). A verifier must refuse it.'));
	for (const k of expect.claims || []) if (!(k in d.payload)) m.push(err(`The payload has no "${k}" claim.`));
	m.push(warn('Decoding is not verifying: anyone can read and rewrite these parts. Only the signature check makes them trustworthy.'));
	return result(m);
}
