// The only way the course's checker makes an HTTP request. It refuses every host that is not a loopback
// address, after name lookup, so a typo, a hosts-file trick or a redirect can't point a probe at someone
// else's system. The course's rule: test only what you own, and here that means this machine.
import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';

export class NotLocalError extends Error {}

export function isLoopbackAddress(addr) {
	const a = addr.replace(/^\[|\]$/g, '').split('%')[0].toLowerCase();
	if (isIP(a) === 4) return a.split('.')[0] === '127';
	if (isIP(a) === 6) return a === '::1' || a === '0:0:0:0:0:0:0:1' || /^::ffff:127\./.test(a);
	return false;
}

/** Throws NotLocalError unless every address `host` resolves to is loopback. */
export async function assertLocal(host) {
	const h = host.replace(/^\[|\]$/g, '');
	if (isIP(h)) {
		if (!isLoopbackAddress(h)) throw new NotLocalError(`Refusing ${host}: the course's checks only talk to 127.0.0.1, ::1 or localhost.`);
		return;
	}
	if (h.toLowerCase() !== 'localhost') throw new NotLocalError(`Refusing ${host}: the course's checks only talk to 127.0.0.1, ::1 or localhost.`);
	const addrs = await lookup(h, { all: true });
	if (!addrs.length || !addrs.every((x) => isLoopbackAddress(x.address))) throw new NotLocalError(`Refusing ${host}: on this machine it resolves to ${addrs.map((x) => x.address).join(', ')}, which is not loopback.`);
}

/**
 * fetch() for loopback URLs only. Redirects are not followed automatically: each hop is checked again.
 * @returns {Promise<Response>}
 */
export async function localFetch(url, init = {}, hops = 0) {
	const u = new URL(url);
	if (!/^https?:$/.test(u.protocol)) throw new NotLocalError(`Refusing ${u.protocol} URLs.`);
	await assertLocal(u.hostname);
	const r = await fetch(u, { ...init, redirect: 'manual', signal: init.signal ?? AbortSignal.timeout(10000) });
	if (r.status >= 300 && r.status < 400 && r.headers.get('location') && init.follow !== false && hops < 5) {
		return localFetch(new URL(r.headers.get('location'), u).href, { ...init, method: r.status === 303 ? 'GET' : init.method, body: r.status === 303 ? undefined : init.body }, hops + 1);
	}
	return r;
}
