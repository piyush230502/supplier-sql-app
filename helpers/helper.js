/**
 * MySQL connection helper using mysql2/promise.
 * Configuration is loaded from environment variables via dotenv.
 */

require('dotenv').config();
const mysql = require('mysql2/promise');

/**
 * Dedicated function to obtain a connection from the MySQL pool.
 * Creates the connection pool and returns a pooled connection.
 * @returns {Promise<import('mysql2/promise').Connection>}
 */
const getConnection = async () => {
  const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'CodamiddleDb',
    connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT || '10', 10),
    acquireTimeout: 60000,
    timeout: 60000,
  });
  return pool.getConnection();
};

module.exports = {
  getConnection,
};