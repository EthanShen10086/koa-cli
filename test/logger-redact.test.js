'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { redact } = require('../app/utils/redact');

describe('log redaction', () => {
	it('redacts secrets from objects and strings', () => {
		const result = redact({
			userName: 'alice',
			password: 'PlainTextSecret!',
			nested: {
				authorization: 'Bearer abc.def.ghi',
				MYSQL_PASSWORD: 'db-secret',
			},
			note: 'password=PlainTextSecret!',
		});

		assert.equal(result.userName, 'alice');
		assert.equal(result.password, '[REDACTED]');
		assert.equal(result.nested.authorization, '[REDACTED]');
		assert.equal(result.nested.MYSQL_PASSWORD, '[REDACTED]');
		assert.equal(result.note.includes('PlainTextSecret!'), false);
		assert.equal(result.note.includes('[REDACTED]'), true);
	});
});
