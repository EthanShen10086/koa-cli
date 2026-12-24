/* eslint-disable no-process-exit */
const Koa = require('koa');
const cors = require('@koa/cors');
const Router = require('@koa/router');
const { bodyParser } = require('@koa/bodyparser');
const initConfig = require('./config/config.default');
const initApiRouter = require('./app/router/index');
const Logger = require('./app/utils/Logger');
const {
	errorMiddleware,
	errorHandler,
} = require('./app/middleware/error.middleware');
const {
	securityHeaders,
	requestLogger,
} = require('./app/middleware/security.middleware');
const db = require('./app/plugin/db');
const sequelize = require('./app/plugin/dbSequelize');

function resolveCorsOrigin(allowedOrigin) {
	if (!allowedOrigin) {
		return () => '';
	}
	if (allowedOrigin === '*') {
		return '*';
	}
	const allowList = allowedOrigin.split(',').map((item) => item.trim());
	return (ctx) => {
		const requestOrigin = ctx.get('Origin');
		if (requestOrigin && allowList.includes(requestOrigin)) {
			return requestOrigin;
		}
		return allowList[0] || '';
	};
}

function createApp() {
	const app = new Koa();
	const defaultConfig = initConfig(app);

	app.proxy = true;
	app.use(errorMiddleware);
	app.use(securityHeaders);
	app.use(requestLogger);
	app.use(
		cors({
			origin: resolveCorsOrigin(defaultConfig.corsOrigin),
		}),
	);

	const healthRouter = new Router();
	healthRouter.get('/healthz', (ctx) => {
		ctx.status = 200;
		ctx.body = { status: 'ok' };
	});
	app.use(healthRouter.routes()).use(healthRouter.allowedMethods());

	app.use(
		bodyParser({
			jsonLimit: '1mb',
			formLimit: '1mb',
			textLimit: '1mb',
		}),
	);
	initApiRouter(app);

	app.on('error', (err, ctx) => {
		if (ctx && !ctx.headerSent) {
			errorHandler(ctx, err);
			return;
		}
		Logger.error(err, ['0x0000', 'unhandled application error']);
	});

	return app;
}

async function closeResources() {
	const closers = [];
	if (db && typeof db.close === 'function') {
		closers.push(db.close());
	}
	if (sequelize && typeof sequelize.close === 'function') {
		closers.push(sequelize.close());
	}
	await Promise.allSettled(closers);
}

function startServer() {
	const app = createApp();
	const defaultConfig = initConfig(app);
	const server = app.listen(defaultConfig.app.port, () => {
		Logger.info('server started', {
			host: defaultConfig.app.host,
			port: defaultConfig.app.port,
		});
	});

	let shuttingDown = false;
	const shutdown = (signal) => {
		if (shuttingDown) {
			return;
		}
		shuttingDown = true;
		Logger.info('shutdown signal received', { signal });
		server.close(async () => {
			try {
				await closeResources();
				process.exit(0);
			} catch (err) {
				Logger.error(err, ['0x0000', 'graceful shutdown failed']);
				process.exit(1);
			}
		});
		setTimeout(() => {
			Logger.error(new Error('forced shutdown after timeout'), [
				'0x0000',
				'graceful shutdown timed out',
			]);
			process.exit(1);
		}, 10000).unref();
	};

	process.on('SIGTERM', () => shutdown('SIGTERM'));
	process.on('SIGINT', () => shutdown('SIGINT'));

	return { app, server, shutdown };
}

if (require.main === module) {
	startServer();
}

module.exports = {
	createApp,
	startServer,
	closeResources,
};
