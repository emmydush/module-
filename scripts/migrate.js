const fs = require('fs');
const path = require('path');
const { Client } = require('pg');
require('dotenv').config();

async function runMigrations() {
    // Log database configuration for debugging
    console.log('Migration database configuration:', {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        database: process.env.DB_NAME,
        user: process.env.DB_USER,
    });
    
    const client = new Client({
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        database: process.env.DB_NAME,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        connectionTimeoutMillis: 5000,
    });

    try {
        await client.connect();
        console.log('✅ Connected to database successfully');

        // Read the migration file
        const migrationPath = path.join(__dirname, '../migrations/init.sql');
        const migrationSQL = fs.readFileSync(migrationPath, 'utf8');

        // Split the migration into individual statements
        const statements = migrationSQL
            .split(';')
            .map(stmt => stmt.trim())
            .filter(stmt => stmt.length > 0);

        console.log(`Found ${statements.length} statements to execute`);
        
        // Execute each statement
        for (let i = 0; i < statements.length; i++) {
            const statement = statements[i];
            if (statement.trim().length > 0) {
                console.log(`Executing statement ${i + 1}/${statements.length}:`, statement.substring(0, 50) + '...');
                try {
                    await client.query(statement);
                    console.log(`✅ Statement ${i + 1} executed successfully`);
                } catch (stmtErr) {
                    console.error(`❌ Failed to execute statement ${i + 1}:`, stmtErr.message);
                    console.error('Statement:', statement);
                    throw stmtErr;
                }
            }
        }

        console.log('🎉 Migrations completed successfully');
    } catch (err) {
        console.error('💥 Migration failed:', err.message);
        console.error('Error code:', err.code);
        console.error('Error detail:', err.detail);
        process.exit(1);
    } finally {
        await client.end();
    }
}

runMigrations();