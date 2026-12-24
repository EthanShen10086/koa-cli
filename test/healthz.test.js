'use strict';

require('./setup');

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createApp, closeResources } = require('../index');

describe('GET /healthz', () => {
	let server;
	let baseUrl;

	before(async () => {
		const app = createApp();
		server = app.listen(0);
		await new Promise((resolve) => server.once('listening', resolve));
		const { port } = server.address();
		baseUrl = `http://127.0.0.1:${port}`;
	});

	after(async () => {
		await new Promise((resolve, reject) => {
			server.close((err) => (err ? reject(err) : resolve()));
		});
		await closeResources().catch(() => {});
	});

	it('returns ok without requiring authentication', async () => {
		const response = await fetch(`${baseUrl}/healthz`);
		const body = await response.json();
		assert.equal(response.status, 200);
		assert.deepEqual(body, { status: 'ok' });
	});

	it('sets basic security headers', async () => {
		const response = await fetch(`${baseUrl}/healthz`);
		assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
		assert.equal(response.headers.get('x-frame-options'), 'DENY');
	});
});
