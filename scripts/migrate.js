const fs = require('fs');
const path = require('path');
const { Client } = require('pg');
require('dotenv').config();

async function runMigrations() {
    const client = new Client({
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        database: process.env.DB_NAME,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
    });

    try {
        await client.connect();
        console.log('Connected to database');

        // Read the migration file
        const migrationPath = path.join(__dirname, '../migrations/init.sql');
        const migrationSQL = fs.readFileSync(migrationPath, 'utf8');

        // Split the migration into individual statements
        const statements = migrationSQL
            .split(';')
            .map(stmt => stmt.trim())
            .filter(stmt => stmt.length > 0);

        // Execute each statement
        for (const statement of statements) {
            if (statement.trim().length > 0) {
                console.log('Executing:', statement.substring(0, 50) + '...');
                await client.query(statement);
            }
        }

        console.log('Migrations completed successfully');
    } catch (err) {
        console.error('Migration failed:', err);
    } finally {
        await client.end();
    }
}

runMigrations();