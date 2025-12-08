const { Client } = require('pg');
require('dotenv').config();

console.log('Testing database connection...');
console.log('DB_HOST:', process.env.DB_HOST);
console.log('DB_PORT:', process.env.DB_PORT);
console.log('DB_NAME:', process.env.DB_NAME);
console.log('DB_USER:', process.env.DB_USER);
// Don't log password for security

const client = new Client({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
});

async function testConnection() {
    try {
        await client.connect();
        console.log('✅ Database connected successfully!');
        
        // Test a simple query
        const res = await client.query('SELECT NOW()');
        console.log('✅ Query executed successfully:', res.rows[0]);
        
        await client.end();
        console.log('✅ Database connection test completed');
    } catch (err) {
        console.error('❌ Database connection failed:', err.message);
        process.exit(1);
    }
}

testConnection();