'use strict';

const SENSITIVE_KEY =
	/pass(word)?|secret|token|authorization|cookie|jwt|private[_-]?key|mysql/i;

function redactString(value) {
	return value
		.replace(
			/(password|passwd|pwd|secret|token|authorization)\s*[:=]\s*([^\s,;]+)/gi,
			'$1=[REDACTED]',
		)
		.replace(/Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi, 'Bearer [REDACTED]');
}

function redact(value, seen = new WeakSet()) {
	if (value == null) {
		return value;
	}
	if (typeof value === 'string') {
		return redactString(value);
	}
	if (typeof value !== 'object') {
		return value;
	}
	if (seen.has(value)) {
		return '[Circular]';
	}
	seen.add(value);

	if (value instanceof Error) {
		return {
			name: value.name,
			message: redactString(String(value.message || '')),
			code: value.code,
			stack:
				process.env.NODE_ENV === 'production'
					? undefined
					: redactString(String(value.stack || '')),
		};
	}

	if (Array.isArray(value)) {
		return value.map((item) => redact(item, seen));
	}

	const output = {};
	for (const [key, nested] of Object.entries(value)) {
		output[key] = SENSITIVE_KEY.test(key) ? '[REDACTED]' : redact(nested, seen);
	}
	return output;
}

module.exports = {
	redact,
	redactString,
};
