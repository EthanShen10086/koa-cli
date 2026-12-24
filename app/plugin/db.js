const mysql = require('mysql2');
const initConfig = require('../../config/config.default');
const Logger = require('../utils/Logger');
const ErrorCodeMap = require('../common/constant/errorCode');

const defaultConfig = initConfig();
const pool = mysql.createPool({
	...defaultConfig.mysql,
	waitForConnections: true,
	connectionLimit: 10,
});

if (process.env.NODE_ENV !== 'test') {
	pool.getConnection((error, conn) => {
		if (error || !conn) {
			Logger.error(
				error || new Error('database connection unavailable'),
				ErrorCodeMap.ERROR_DATABASE_INIT,
			);
			return;
		}
		Logger.info('database connect success');
		conn.release();
	});
}

const connection = pool.promise();
connection.close = () => pool.end();

module.exports = connection;
