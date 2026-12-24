'use strict';
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');
const Logger = require('../app/utils/Logger');
const ErrorCodeMap = require('../app/common/constant/errorCode');

function loadEnvFiles() {
	const files = [];
	if (process.env.NODE_ENV === 'production') {
		files.push('.env.prod', '.env.production');
	} else if (process.env.NODE_ENV) {
		files.push(`.env.${process.env.NODE_ENV}`);
	}
	files.push('.env');
	for (const file of files) {
		dotenv.config({ path: file });
	}
}

function readKeyMaterial(envName, filePath) {
	if (process.env[envName]) {
		return process.env[envName].replace(/\\n/g, '\n');
	}
	try {
		return fs.readFileSync(filePath, 'utf8');
	} catch {
		return '';
	}
}

loadEnvFiles();

module.exports = (app) => {
	const {
		APP_HOST = 'localhost',
		APP_PORT = 3000,
		MYSQL_HOST = 'localhost',
		MYSQL_PORT = 3306,
		MYSQL_DATABASE,
		MYSQL_USER,
		MYSQL_PASSWORD,
		APP_SECRET,
		CORS_ORIGIN,
	} = process.env;

	const config = {};

	config.componentID = 'yyh';
	config.contextPath = '/yyh-app';
	config.static = {
		adminStaticPath: path.resolve(__dirname, '../static/admin'),
		appStaticPath: path.resolve(__dirname, '../static/app'),
		webStaticPath: path.resolve(__dirname, '../static/web'),
		businessUploadFile: path.resolve(
			__dirname,
			'../app/common/business/upload/file',
		),
		businessUploadImg: path.resolve(
			__dirname,
			'../app/common/business/upload/img',
		),
		staticContext: '/yyh-app/index',
		isStaticBoost: false,
		outputFile: path.resolve(__dirname, '../public'),
	};
	config.staticOptions = {
		cacheTime: 7 * 24 * 60 * 60 * 1000,
	};

	if (!APP_SECRET) {
		if (process.env.NODE_ENV === 'production') {
			throw new Error('APP_SECRET is required in production');
		}
		Logger.warn(
			'APP_SECRET is not set; using an insecure development fallback',
		);
	}
	config.keys = [APP_SECRET || 'dev-only-insecure-secret'];
	if (app) {
		app.keys = config.keys;
	}

	config.corsOrigin =
		CORS_ORIGIN ||
		(process.env.NODE_ENV === 'production' ? '' : 'http://localhost:8000');

	config.app = {
		host: APP_HOST,
		port: APP_PORT,
		adminAPI: `${config.contextPath}/api/admin`,
		webAPI: `${config.contextPath}/api/web`,
		appAPI: `${config.contextPath}/api/app`,
		commonAPI: `${config.contextPath}/api/common`,
	};

	config.mysql = {
		host: MYSQL_HOST,
		port: MYSQL_PORT,
		database: MYSQL_DATABASE,
		user: MYSQL_USER,
		password: MYSQL_PASSWORD,
	};

	try {
		const PRIVATE_KEY = readKeyMaterial(
			'JWT_PRIVATE_KEY',
			path.resolve(__dirname, './keys/private.key'),
		);
		const PUBLIC_KEY = readKeyMaterial(
			'JWT_PUBLIC_KEY',
			path.resolve(__dirname, './keys/public.key'),
		);
		if (!PRIVATE_KEY || !PUBLIC_KEY) {
			throw new Error('JWT key material is not configured');
		}
		config.jwt = {
			PRIVATE_KEY,
			PUBLIC_KEY,
			cacheTime: 7 * 24 * 60 * 60,
		};
	} catch (err) {
		Logger.error(err, ErrorCodeMap.ERROR_JWT_INIT);
		config.jwt = {
			PRIVATE_KEY: '',
			PUBLIC_KEY: '',
			cacheTime: 7 * 24 * 60 * 60,
		};
	}

	return config;
};
