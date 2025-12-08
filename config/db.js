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

// Enhanced database configuration for Render compatibility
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
    // Enhanced SSL configuration for Render
    ssl: {
        rejectUnauthorized: false
    },
    // Add connection retry options
    maxUses: 1000,
    // Add keepalive settings for better connection stability
    keepAlive: true,
    keepAliveInitialDelayMillis: 10000,
});

// Enhanced connection test with better error handling and retry logic
let connectionAttempts = 0;
const maxConnectionAttempts = 5;

function testConnection() {
    pool.query('SELECT NOW()', (err, res) => {
        if (err) {
            console.error('Database connection error:', err.message);
            console.error('Error code:', err.code);
            console.error('Error detail:', err.detail);
            
            // Handle specific Render-related connection issues
            if (err.code === 'ENOTFOUND' || err.code === 'EAI_AGAIN') {
                console.log('🔧 DNS resolution issue. This is expected when running locally with Render database.');
                console.log('💡 The application should work correctly when deployed to Render.');
            } else if (err.code === 'ECONNREFUSED') {
                console.log('🔧 Connection refused. Check if the database server is running.');
            }
            
            // Retry connection with exponential backoff
            connectionAttempts++;
            if (connectionAttempts < maxConnectionAttempts) {
                const delay = Math.pow(2, connectionAttempts) * 1000; // Exponential backoff
                console.log(`🔄 Retrying connection in ${delay/1000} seconds... (Attempt ${connectionAttempts}/${maxConnectionAttempts})`);
                setTimeout(testConnection, delay);
            } else {
                console.log('❌ Max connection attempts reached. Database connection failed.');
            }
        } else {
            console.log('✅ Database connected successfully at:', res.rows[0].now);
            connectionAttempts = 0; // Reset counter on success
        }
    });
}

// Test connection immediately and then periodically
testConnection();
setInterval(testConnection, 30000); // Test every 30 seconds

module.exports = {
    query: (text, params) => pool.query(text, params),
};