#!/usr/bin/env node

/**
 * Database Initialization Script
 * This script ensures the database is properly initialized with all required tables
 */

const { Client } = require('pg');
require('dotenv').config();

console.log('🚀 Starting database initialization...');

// Validate environment variables
const requiredEnvVars = ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];
const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

if (missingEnvVars.length > 0) {
    console.error('❌ Missing required environment variables:', missingEnvVars.join(', '));
    process.exit(1);
}

console.log('📋 Environment variables validated');

// Database configuration with Render compatibility
const dbConfig = {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    connectionTimeoutMillis: 5000,
    idleTimeoutMillis: 30000,
    ssl: {
        rejectUnauthorized: false
    },
};

console.log('🔌 Database configuration:', {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
});

async function initializeDatabase() {
    const client = new Client(dbConfig);
    
    try {
        console.log('⏳ Connecting to database...');
        await client.connect();
        console.log('✅ Connected to database successfully');
        
        // Check if tables already exist
        console.log('🔍 Checking existing tables...');
        const tableCheck = await client.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_name IN ('users', 'businesses', 'products', 'categories', 'units', 'suppliers', 'customers', 'expenses', 'expense_categories', 'sales', 'sale_items')
        `);
        
        const existingTables = tableCheck.rows.map(row => row.table_name);
        console.log('📋 Found tables:', existingTables);
        
        // If all core tables exist, we're done
        const coreTables = ['users', 'businesses', 'products', 'categories', 'units', 'sales', 'sale_items'];
        const missingCoreTables = coreTables.filter(table => !existingTables.includes(table));
        
        if (missingCoreTables.length === 0) {
            console.log('✅ All core tables already exist. Database initialization complete.');
        } else {
            console.log('🛠️  Creating missing tables:', missingCoreTables.join(', '));
            
            // Create tables in the correct order
            const createTablesSQL = `
                -- Create users table
                CREATE TABLE IF NOT EXISTS users (
                    id SERIAL PRIMARY KEY,
                    business_name VARCHAR(255) NOT NULL,
                    owner_name VARCHAR(255) NOT NULL,
                    email VARCHAR(255) UNIQUE NOT NULL,
                    password VARCHAR(255) NOT NULL,
                    role VARCHAR(50) DEFAULT 'admin',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
                
                -- Create businesses table for multi-tenancy
                CREATE TABLE IF NOT EXISTS businesses (
                    id SERIAL PRIMARY KEY,
                    name VARCHAR(255) NOT NULL,
                    owner_id INTEGER REFERENCES users(id),
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
                
                -- Create categories table with tenant isolation
                CREATE TABLE IF NOT EXISTS categories (
                    id SERIAL PRIMARY KEY,
                    business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
                    name VARCHAR(255) NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
                
                -- Create units table with tenant isolation
                CREATE TABLE IF NOT EXISTS units (
                    id SERIAL PRIMARY KEY,
                    business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
                    name VARCHAR(100) NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
                
                -- Create products table with tenant isolation
                CREATE TABLE IF NOT EXISTS products (
                    id SERIAL PRIMARY KEY,
                    business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
                    name VARCHAR(255) NOT NULL,
                    category_id INTEGER REFERENCES categories(id),
                    unit_id INTEGER REFERENCES units(id),
                    price DECIMAL(10, 2) NOT NULL,
                    stock INTEGER NOT NULL DEFAULT 0,
                    barcode VARCHAR(100),
                    image_url TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
                
                -- Create suppliers table
                CREATE TABLE IF NOT EXISTS suppliers (
                    id SERIAL PRIMARY KEY,
                    business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
                    name VARCHAR(255) NOT NULL,
                    contact_person VARCHAR(255),
                    email VARCHAR(255),
                    phone VARCHAR(50),
                    address TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
                
                -- Create customers table
                CREATE TABLE IF NOT EXISTS customers (
                    id SERIAL PRIMARY KEY,
                    business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
                    name VARCHAR(255) NOT NULL,
                    email VARCHAR(255),
                    phone VARCHAR(50),
                    address TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
                
                -- Create expense_categories table
                CREATE TABLE IF NOT EXISTS expense_categories (
                    id SERIAL PRIMARY KEY,
                    business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
                    name VARCHAR(255) NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
                
                -- Create expenses table
                CREATE TABLE IF NOT EXISTS expenses (
                    id SERIAL PRIMARY KEY,
                    business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
                    category_id INTEGER REFERENCES expense_categories(id),
                    amount DECIMAL(10, 2) NOT NULL,
                    description TEXT,
                    expense_date DATE NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
                
                -- Create sales table
                CREATE TABLE IF NOT EXISTS sales (
                    id SERIAL PRIMARY KEY,
                    business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
                    customer_id INTEGER REFERENCES customers(id),
                    total_amount DECIMAL(10, 2) NOT NULL,
                    tax_amount DECIMAL(10, 2) DEFAULT 0,
                    discount_amount DECIMAL(10, 2) DEFAULT 0,
                    payment_method VARCHAR(50),
                    sale_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
                
                -- Create sale_items table
                CREATE TABLE IF NOT EXISTS sale_items (
                    id SERIAL PRIMARY KEY,
                    sale_id INTEGER NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
                    product_id INTEGER NOT NULL REFERENCES products(id),
                    quantity INTEGER NOT NULL,
                    unit_price DECIMAL(10, 2) NOT NULL,
                    total_price DECIMAL(10, 2) NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
                
                -- Add indexes for better performance
                CREATE INDEX IF NOT EXISTS idx_products_business_id ON products(business_id);
                CREATE INDEX IF NOT EXISTS idx_categories_business_id ON categories(business_id);
                CREATE INDEX IF NOT EXISTS idx_units_business_id ON units(business_id);
                CREATE INDEX IF NOT EXISTS idx_suppliers_business_id ON suppliers(business_id);
                CREATE INDEX IF NOT EXISTS idx_customers_business_id ON customers(business_id);
                CREATE INDEX IF NOT EXISTS idx_expenses_business_id ON expenses(business_id);
                CREATE INDEX IF NOT EXISTS idx_expense_categories_business_id ON expense_categories(business_id);
                CREATE INDEX IF NOT EXISTS idx_sales_business_id ON sales(business_id);
                CREATE INDEX IF NOT EXISTS idx_sales_date ON sales(sale_date);
                CREATE INDEX IF NOT EXISTS idx_sale_items_sale_id ON sale_items(sale_id);
                CREATE INDEX IF NOT EXISTS idx_sale_items_product_id ON sale_items(product_id);
            `;
            
            console.log('💾 Executing database schema creation...');
            await client.query(createTablesSQL);
            console.log('✅ Database tables created successfully');
        }
        
        // Test the connection one more time
        console.log('🔍 Final connection test...');
        const testResult = await client.query('SELECT NOW() as now');
        console.log('✅ Final test successful:', testResult.rows[0]);
        
        console.log('🎉 Database initialization completed successfully!');
        
    } catch (err) {
        console.error('❌ Database initialization failed:', err.message);
        console.error('Error code:', err.code);
        console.error('Error detail:', err.detail);
        
        // Provide specific troubleshooting advice
        if (err.code === 'ECONNREFUSED') {
            console.error('🔧 Connection refused. Check if the database server is running.');
        } else if (err.code === 'ENOTFOUND' || err.code === 'EAI_AGAIN') {
            console.error('🔧 DNS resolution issue. This is expected when running locally with Render database.');
            console.error('💡 The application should work correctly when deployed to Render.');
        } else if (err.code === '28P01') {
            console.error('🔧 Authentication failed. Check DB_USER and DB_PASSWORD.');
        } else if (err.code === '3D000') {
            console.error('🔧 Database does not exist. Check DB_NAME configuration.');
        }
        
        process.exit(1);
    } finally {
        try {
            await client.end();
            console.log('🔌 Database connection closed');
        } catch (closeErr) {
            // Ignore errors when closing connection
        }
    }
}

// Run the initialization
initializeDatabase();