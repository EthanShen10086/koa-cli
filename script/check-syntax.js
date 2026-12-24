'use strict';
/* eslint-disable no-process-exit */

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.resolve(__dirname, '..');
const skipDirs = new Set(['node_modules', '.git', 'logs', 'coverage']);

function collectJsFiles(dir, files = []) {
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		if (skipDirs.has(entry.name)) {
			continue;
		}
		const fullPath = path.join(dir, entry.name);
		if (entry.isDirectory()) {
			collectJsFiles(fullPath, files);
		} else if (entry.isFile() && entry.name.endsWith('.js')) {
			files.push(fullPath);
		}
	}
	return files;
}

const files = collectJsFiles(root);
let failed = false;
for (const file of files) {
	const result = spawnSync(process.execPath, ['--check', file], {
		encoding: 'utf8',
	});
	if (result.status !== 0) {
		failed = true;
		process.stderr.write(result.stderr || `syntax check failed: ${file}\n`);
	}
}

if (failed) {
	process.exit(1);
}

process.stdout.write(`syntax check passed for ${files.length} files\n`);
