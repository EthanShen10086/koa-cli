'use strict';

const Logger = require('../utils/Logger');
const ErrorCodeMap = require('../common/constant/errorCode');

function isProduction() {
	return process.env.NODE_ENV === 'production';
}

function errorHandler(ctx, err) {
	const status = err.status || err.statusCode || 500;
	const fallback = ErrorCodeMap.ERROR_Default_ERROR;
	Logger.error(err, fallback);

	ctx.status = status;
	ctx.body = {
		type: -2,
		code: err.code || fallback[0],
		msg:
			isProduction() && status >= 500
				? 'Internal Server Error'
				: err.message || fallback[1],
		data: {},
	};
}

async function errorMiddleware(ctx, next) {
	try {
		await next();
	} catch (err) {
		errorHandler(ctx, err);
	}
}

module.exports = {
	errorMiddleware,
	errorHandler,
};
