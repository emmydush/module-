const { Client } = require('pg');
require('dotenv').config();

console.log('🔍 Testing Render database connection...');

// Test with the provided Render database URL
const renderDbUrl = 'postgresql://smart_inventory_6ry9_user:saGBIb4WE9HjZwlo5MBsPBm3rPIHdaBi@dpg-d4raocruibrs73dhskbg-a/smart_inventory_6ry9';

console.log('Using Render database URL:', renderDbUrl);

async function testRenderDatabase() {
    // Test 1: Using the URL directly
    console.log('\n--- Test 1: Using database URL directly ---');
    const client1 = new Client({
        connectionString: renderDbUrl,
        connectionTimeoutMillis: 5000,
    });

    try {
        console.log('🔌 Connecting to database using URL...');
        await client1.connect();
        console.log('✅ Connected successfully using URL!');

        // Test basic query
        console.log('🔍 Testing basic query...');
        const result = await client1.query('SELECT NOW() as now');
        console.log('✅ Basic query successful:', result.rows[0].now);

        // Check if users table exists
        console.log('🔍 Checking if users table exists...');
        const tableCheck = await client1.query(`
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
            console.log('❌ Users table not found.');
        }

    } catch (err) {
        console.error('❌ Database connection failed with URL:', err.message);
        console.error('Error code:', err.code);
    } finally {
        try {
            await client1.end();
            console.log('🔌 Database connection closed');
        } catch (closeErr) {
            // Ignore errors when closing connection
        }
    }

    // Test 2: Using individual environment variables
    console.log('\n--- Test 2: Using environment variables ---');
    const client2 = new Client({
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        database: process.env.DB_NAME,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        connectionTimeoutMillis: 5000,
    });

    try {
        console.log('🔌 Connecting to database using environment variables...');
        await client2.connect();
        console.log('✅ Connected successfully using environment variables!');

        // Test basic query
        console.log('🔍 Testing basic query...');
        const result = await client2.query('SELECT NOW() as now');
        console.log('✅ Basic query successful:', result.rows[0].now);

        // Check if users table exists
        console.log('🔍 Checking if users table exists...');
        const tableCheck = await client2.query(`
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
            console.log('❌ Users table not found.');
        }

    } catch (err) {
        console.error('❌ Database connection failed with environment variables:', err.message);
        console.error('Error code:', err.code);
    } finally {
        try {
            await client2.end();
            console.log('🔌 Database connection closed');
        } catch (closeErr) {
            // Ignore errors when closing connection
        }
    }

    console.log('\n🏁 Database testing completed!');
}

testRenderDatabase();