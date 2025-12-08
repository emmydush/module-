const fs = require('fs');
const path = require('path');
const { Client } = require('pg');
require('dotenv').config();

// Function to test if tables exist
async function checkTablesExist(client) {
    try {
        const result = await client.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_name IN ('users', 'businesses', 'products', 'categories', 'units')
        `);
        return result.rows.map(row => row.table_name);
    } catch (err) {
        console.error('Error checking existing tables:', err.message);
        return [];
    }
}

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

        // Check if tables already exist
        const existingTables = await checkTablesExist(client);
        console.log('Existing tables:', existingTables);
        
        if (existingTables.length >= 5) {
            console.log('✅ All required tables already exist. Skipping migration.');
            return;
        }

        // Read the migration file
        const migrationPath = path.join(__dirname, '../migrations/init.sql');
        const migrationSQL = fs.readFileSync(migrationPath, 'utf8');

        // Split the migration into individual statements
        // Use a more robust approach that handles multi-line statements
        const statements = [];
        let currentStatement = '';
        
        const lines = migrationSQL.split('\n');
        for (const line of lines) {
            // Skip comment lines
            if (line.trim().startsWith('--')) continue;
            
            currentStatement += line + '\n';
            
            // If line ends with semicolon, we have a complete statement
            if (line.trim().endsWith(';')) {
                const trimmedStmt = currentStatement.trim();
                if (trimmedStmt.length > 0) {
                    statements.push(trimmedStmt);
                }
                currentStatement = '';
            }
        }
        
        // Add any remaining statement (in case it doesn't end with semicolon)
        const remainingStmt = currentStatement.trim();
        if (remainingStmt.length > 0) {
            statements.push(remainingStmt);
        }

        console.log(`Found ${statements.length} statements to execute`);
        
        // Execute each statement
        for (let i = 0; i < statements.length; i++) {
            const statement = statements[i];
            if (statement.trim().length > 0) {
                console.log(`Executing statement ${i + 1}/${statements.length}:`, statement.substring(0, 100) + '...');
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