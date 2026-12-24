'use strict';

const crypto = require('crypto');

process.env.NODE_ENV = 'test';
process.env.APP_SECRET = process.env.APP_SECRET || 'test-app-secret-value';
process.env.APP_PORT = process.env.APP_PORT || '0';
process.env.CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:8000';
process.env.MYSQL_HOST = process.env.MYSQL_HOST || '127.0.0.1';
process.env.MYSQL_PORT = process.env.MYSQL_PORT || '3306';
process.env.MYSQL_DATABASE = process.env.MYSQL_DATABASE || 'koa_cli_test';
process.env.MYSQL_USER = process.env.MYSQL_USER || 'koa_cli';
process.env.MYSQL_PASSWORD = process.env.MYSQL_PASSWORD || 'test-password';

if (!process.env.JWT_PRIVATE_KEY || !process.env.JWT_PUBLIC_KEY) {
	const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', {
		modulusLength: 2048,
		publicKeyEncoding: { type: 'spki', format: 'pem' },
		privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
	});
	process.env.JWT_PRIVATE_KEY = privateKey;
	process.env.JWT_PUBLIC_KEY = publicKey;
}
