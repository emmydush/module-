const { Client } = require('pg');
require('dotenv').config();

console.log('🔍 Testing database connection and table existence...');

async function testDatabase() {
    const client = new Client({
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        database: process.env.DB_NAME,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        connectionTimeoutMillis: 5000,
    });

    try {
        console.log('🔌 Connecting to database...');
        await client.connect();
        console.log('✅ Connected successfully!');

        // Test basic query
        console.log('🔍 Testing basic query...');
        const result = await client.query('SELECT NOW() as now');
        console.log('✅ Basic query successful:', result.rows[0].now);

        // Check if users table exists
        console.log('🔍 Checking if users table exists...');
        try {
            const tableCheck = await client.query(`
                SELECT EXISTS (
                    SELECT FROM information_schema.tables 
                    WHERE table_schema = 'public' 
                    AND table_name = 'users'
                );
            `);
            
            const tableExists = tableCheck.rows[0].exists;
            console.log('📋 Users table exists:', tableExists);
            
            if (tableExists) {
                console.log('✅ Users table found! Authentication should work.');
            } else {
                console.log('❌ Users table not found. Running initialization...');
                // Try to run initialization
                const { execSync } = require('child_process');
                try {
                    execSync('node scripts/init-db.js', { stdio: 'inherit' });
                    console.log('✅ Database initialization completed!');
                } catch (initErr) {
                    console.error('❌ Database initialization failed:', initErr.message);
                }
            }
        } catch (tableErr) {
            console.error('❌ Error checking table existence:', tableErr.message);
        }

        // List all tables
        console.log('🔍 Listing all tables...');
        const allTables = await client.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
            ORDER BY table_name;
        `);
        
        console.log('📋 All tables:');
        allTables.rows.forEach(row => {
            console.log('   -', row.table_name);
        });

    } catch (err) {
        console.error('❌ Database connection failed:', err.message);
        console.error('Error code:', err.code);
        
        if (err.code === 'ECONNREFUSED') {
            console.error('🔧 Connection refused. Check if the database server is running.');
        } else if (err.code === 'ENOTFOUND') {
            console.error('🔧 Host not found. Check DB_HOST configuration.');
        } else if (err.code === '28P01') {
            console.error('🔧 Authentication failed. Check DB_USER and DB_PASSWORD.');
        } else if (err.code === '3D000') {
            console.error('🔧 Database does not exist. Check DB_NAME configuration.');
        }
    } finally {
        try {
            await client.end();
            console.log('🔌 Database connection closed');
        } catch (closeErr) {
            // Ignore errors when closing connection
        }
    }
}

testDatabase();