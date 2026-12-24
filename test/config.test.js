'use strict';

require('./setup');

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const initConfig = require('../config/config.default');

describe('config defaults', () => {
	it('loads secrets from the environment instead of source defaults', () => {
		const config = initConfig();
		assert.equal(config.mysql.password, 'test-password');
		assert.equal(config.keys[0], 'test-app-secret-value');
		assert.notEqual(config.keys[0], 'yyh_12345');
		assert.equal(Boolean(config.jwt.PRIVATE_KEY), true);
		assert.equal(Boolean(config.jwt.PUBLIC_KEY), true);
	});
});
