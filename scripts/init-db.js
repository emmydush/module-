const { Client } = require('pg');
require('dotenv').config();

// Connect to PostgreSQL server (without specifying a database)
const client = new Client({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    // Note: Not specifying a database to connect to the default 'postgres' database
});

async function initDatabase() {
    try {
        await client.connect();
        console.log('✅ Connected to PostgreSQL server');
        
        // Create the database
        const dbName = process.env.DB_NAME;
        await client.query(`CREATE DATABASE ${dbName}`);
        console.log(`✅ Database '${dbName}' created successfully`);
        
        // Close connection to the default database
        await client.end();
        
        // Now connect to the newly created database
        const newClient = new Client({
            host: process.env.DB_HOST,
            port: process.env.DB_PORT,
            database: process.env.DB_NAME,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
        });
        
        await newClient.connect();
        console.log(`✅ Connected to database '${dbName}'`);
        
        // Run the migration script
        const fs = require('fs');
        const path = require('path');
        
        const migrationPath = path.join(__dirname, '../migrations/init.sql');
        const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
        
        const statements = migrationSQL
            .split(';')
            .map(stmt => stmt.trim())
            .filter(stmt => stmt.length > 0);
        
        for (const statement of statements) {
            if (statement.trim().length > 0) {
                console.log('Executing:', statement.substring(0, 50) + '...');
                await newClient.query(statement);
            }
        }
        
        console.log('✅ Database schema initialized successfully');
        await newClient.end();
        
    } catch (err) {
        if (err.message.includes('already exists')) {
            console.log(`⚠️ Database already exists. Proceeding to initialize schema.`);
            
            // Close the initial connection
            await client.end();
            
            // Connect to the existing database
            const newClient = new Client({
                host: process.env.DB_HOST,
                port: process.env.DB_PORT,
                database: process.env.DB_NAME,
                user: process.env.DB_USER,
                password: process.env.DB_PASSWORD,
            });
            
            try {
                await newClient.connect();
                console.log(`✅ Connected to database '${process.env.DB_NAME}'`);
                
                // Run the migration script
                const fs = require('fs');
                const path = require('path');
                
                const migrationPath = path.join(__dirname, '../migrations/init.sql');
                const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
                
                const statements = migrationSQL
                    .split(';')
                    .map(stmt => stmt.trim())
                    .filter(stmt => stmt.length > 0);
                
                for (const statement of statements) {
                    if (statement.trim().length > 0) {
                        console.log('Executing:', statement.substring(0, 50) + '...');
                        await newClient.query(statement);
                    }
                }
                
                console.log('✅ Database schema initialized successfully');
                await newClient.end();
            } catch (migrationErr) {
                console.error('❌ Migration error:', migrationErr.message);
                await newClient.end();
                process.exit(1);
            }
        } else {
            console.error('❌ Database initialization error:', err.message);
            await client.end();
            process.exit(1);
        }
    }
}

initDatabase();