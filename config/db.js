const { Pool } = require('pg');
require('dotenv').config();

// Log database configuration (without password) for debugging
console.log('Database configuration:', {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    // password is intentionally not logged
});

const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    // Add connection timeout and other options for better reliability
    connectionTimeoutMillis: 5000,
    idleTimeoutMillis: 30000,
    max: 10,
    // Add reconnection options
    reconnect: true,
    // Add SSL configuration for production
    ssl: process.env.NODE_ENV === 'production' ? {
        rejectUnauthorized: false
    } : false,
});

// Enhanced connection test with better error handling
pool.query('SELECT NOW()', (err, res) => {
    if (err) {
        console.error('Database connection error:', err.message);
        console.error('Error code:', err.code);
        console.error('Error detail:', err.detail);
    } else {
        console.log('Database connected successfully at:', res.rows[0].now);
    }
});

module.exports = {
    query: (text, params) => pool.query(text, params),
};