'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const root = path.resolve(__dirname, '..');

describe('secret hygiene', () => {
	it('does not track production env files', () => {
		const tracked = execSync('git ls-files', { cwd: root, encoding: 'utf8' });
		assert.equal(tracked.split('\n').includes('.env.prod'), false);
		assert.equal(fs.existsSync(path.join(root, '.env.prod')), false);
	});

	it('keeps dotenv files ignored except the example', () => {
		const gitignore = fs.readFileSync(path.join(root, '.gitignore'), 'utf8');
		assert.equal(
			gitignore.includes('.env\n') || gitignore.includes('.env\r\n'),
			true,
		);
		assert.equal(gitignore.includes('.env.*'), true);
		assert.equal(gitignore.includes('!.env.example'), true);
		assert.equal(fs.existsSync(path.join(root, '.env.example')), true);
	});

	it('uses placeholder values in .env.example', () => {
		const example = fs.readFileSync(path.join(root, '.env.example'), 'utf8');
		assert.equal(example.includes('MYSQL_PASSWORD=change_me'), true);
		assert.equal(/MYSQL_PASSWORD\s*=\s*(?!change_me)\S+/.test(example), false);
	});
});
