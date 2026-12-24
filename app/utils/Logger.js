const fs = require('fs');
const path = require('path');

const log4js = require('log4js');
const log4jsConfig = require('../../log4js.config');
const { redact } = require('./redact');

log4js.configure(log4jsConfig);

class Logger {
	static level = 'DEBUG';
	static logDir = path.join(__dirname, '../../logs');
	static initialize(logDir = '../../logs') {
		const logDirectory = path.join(__dirname, logDir);
		if (!fs.existsSync(logDirectory)) {
			fs.mkdirSync(logDirectory, { recursive: true });
		}
		if (process.env.NODE_ENV === 'production') {
			Logger.setLevel('INFO');
		}
	}
	static setLevel(newLevel) {
		this.level = newLevel;
	}
	static shouldLog(level) {
		const levelList = ['DEBUG', 'INFO', 'WARN', 'ERROR', 'FATAL'];
		return levelList.indexOf(level) >= levelList.indexOf(this.level);
	}
	static formatEntry(level, message, extra) {
		const entry = {
			timestamp: new Date().toISOString(),
			level: level.toUpperCase(),
			...(extra || {}),
		};
		if (typeof message === 'string') {
			entry.message = message;
		} else if (message instanceof Error) {
			entry.message = message.message;
			entry.detail = message;
		} else if (message && typeof message === 'object') {
			Object.assign(entry, message);
			if (!entry.message) {
				entry.message = 'log event';
			}
		} else if (message !== undefined) {
			entry.message = String(message);
		}
		return redact(entry);
	}
	static log(level, message, businessError) {
		if (!this.shouldLog(level)) {
			return;
		}
		const extra = {};
		if (businessError) {
			const [code, msg] = businessError;
			extra.code = code;
			extra.businessMessage = msg;
		}
		const formattedMessage = `${JSON.stringify(this.formatEntry(level, message, extra))}\n`;
		switch (level) {
			case 'DEBUG':
				this.writeLog(formattedMessage);
				console.debug(formattedMessage.trim());
				break;
			case 'INFO':
				this.writeLog(formattedMessage);
				console.info(formattedMessage.trim());
				break;
			case 'WARN':
				this.writeLog(formattedMessage);
				console.warn(formattedMessage.trim());
				break;
			case 'ERROR':
			case 'FATAL':
				this.writeLog(formattedMessage);
				console.error(formattedMessage.trim());
				break;
			default:
				this.writeLog(formattedMessage);
				console.log(formattedMessage.trim());
		}
	}
	static error(message, businessError) {
		this.log('ERROR', message, businessError);
	}
	static warn(message) {
		this.log('WARN', message);
	}
	static debug(message) {
		this.log('DEBUG', message);
	}
	static info(message, extra) {
		if (extra) {
			this.log('INFO', { message, ...extra });
			return;
		}
		this.log('INFO', message);
	}
	static writeLog(log) {
		let logContent;
		if (typeof log === 'string') {
			logContent = log;
		} else {
			logContent = `${JSON.stringify(redact(log))}\n`;
		}
		try {
			if (!fs.existsSync(this.logDir)) {
				fs.mkdirSync(this.logDir, { recursive: true });
			}
			fs.appendFileSync(path.join(this.logDir, 'app.log'), logContent);
		} catch (err) {
			console.error(
				JSON.stringify({
					timestamp: new Date().toISOString(),
					level: 'ERROR',
					message: 'failed to write log file',
					detail: err.message,
				}),
			);
		}
	}
}

Logger.initialize();
module.exports = Logger;
