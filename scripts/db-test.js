const { Client } = require('pg');
require('dotenv').config();

console.log('🔍 Testing database connection...');
console.log('DB_HOST:', process.env.DB_HOST);
console.log('DB_PORT:', process.env.DB_PORT);
console.log('DB_NAME:', process.env.DB_NAME);
console.log('DB_USER:', process.env.DB_USER);
// Don't log password for security

async function testConnection() {
    const client = new Client({
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        database: process.env.DB_NAME,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        connectionTimeoutMillis: 5000,
        idleTimeoutMillis: 30000,
    });

    try {
        console.log('🔌 Attempting to connect to database...');
        await client.connect();
        console.log('✅ Database connected successfully!');
        
        // Test a simple query
        console.log('🔍 Testing simple query...');
        const res = await client.query('SELECT NOW() as now');
        console.log('✅ Query executed successfully:', res.rows[0]);
        
        // Test if tables exist
        console.log('🔍 Checking if required tables exist...');
        const tableCheck = await client.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_name IN ('users', 'businesses', 'products', 'categories', 'units')
        `);
        
        const existingTables = tableCheck.rows.map(row => row.table_name);
        console.log('📋 Existing tables:', existingTables);
        
        if (existingTables.length >= 5) {
            console.log('✅ All required tables exist');
        } else {
            console.log('⚠️  Some tables are missing. Required tables: users, businesses, products, categories, units');
            console.log('💡 Run migrations with: npm run migrate');
        }
        
        await client.end();
        console.log('🎉 Database connection test completed successfully');
        process.exit(0);
    } catch (err) {
        console.error('❌ Database connection failed:', err.message);
        console.error('Error code:', err.code);
        console.error('Error detail:', err.detail);
        
        // Try to provide more specific error information
        if (err.code === 'ECONNREFUSED') {
            console.error('🔧 Connection refused. Check if the database server is running and accessible.');
        } else if (err.code === 'ENOTFOUND') {
            console.error('🔧 Host not found. Check DB_HOST configuration.');
        } else if (err.code === '28P01') {
            console.error('🔧 Authentication failed. Check DB_USER and DB_PASSWORD.');
        } else if (err.code === '3D000') {
            console.error('🔧 Database does not exist. Check DB_NAME configuration.');
        } else if (err.code === '42P01') {
            console.error('🔧 Table does not exist. Run migrations with: npm run migrate');
        }
        
        try {
            await client.end();
        } catch (closeErr) {
            // Ignore errors when closing connection
        }
        
        process.exit(1);
    }
}

testConnection();