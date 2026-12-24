'use strict';

const Logger = require('../utils/Logger');

async function securityHeaders(ctx, next) {
	ctx.set('X-Content-Type-Options', 'nosniff');
	ctx.set('X-Frame-Options', 'DENY');
	ctx.set('Referrer-Policy', 'no-referrer');
	ctx.set('X-DNS-Prefetch-Control', 'off');
	await next();
}

async function requestLogger(ctx, next) {
	const startedAt = Date.now();
	try {
		await next();
	} finally {
		if (ctx.path !== '/healthz') {
			Logger.info('request completed', {
				method: ctx.method,
				path: ctx.path,
				status: ctx.status,
				durationMs: Date.now() - startedAt,
			});
		}
	}
}

module.exports = {
	securityHeaders,
	requestLogger,
};
