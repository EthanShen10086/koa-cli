'use strict';

require('./setup');

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const Koa = require('koa');
const { errorMiddleware } = require('../app/middleware/error.middleware');

describe('error middleware', () => {
	it('does not leak stack traces in production responses', async () => {
		const previousEnv = process.env.NODE_ENV;
		process.env.NODE_ENV = 'production';
		const app = new Koa();
		app.use(errorMiddleware);
		app.use(async () => {
			throw new Error('database password=super-secret failed');
		});

		const server = app.listen(0);
		await new Promise((resolve) => server.once('listening', resolve));
		const { port } = server.address();

		try {
			const response = await fetch(`http://127.0.0.1:${port}/boom`);
			const body = await response.json();
			assert.equal(response.status, 500);
			assert.equal(body.msg, 'Internal Server Error');
			assert.equal(JSON.stringify(body).includes('super-secret'), false);
			assert.equal(JSON.stringify(body).includes('stack'), false);
		} finally {
			process.env.NODE_ENV = previousEnv;
			await new Promise((resolve, reject) => {
				server.close((err) => (err ? reject(err) : resolve()));
			});
		}
	});
});
