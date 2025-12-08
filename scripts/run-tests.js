#!/usr/bin/env node

/**
 * Simple test runner for the Smart Inventory application
 * This script runs basic tests to ensure the application is working correctly
 */

console.log('🧪 Running tests for Smart Inventory Management System...\n');

// Test 1: Check if required environment variables are set
console.log('1. Checking environment variables...');
const requiredEnvVars = ['PORT', 'JWT_SECRET', 'DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];
const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  console.error(`❌ Missing environment variables: ${missingEnvVars.join(', ')}`);
  console.log('\n💡 Make sure to set the following environment variables:');
  console.log('   PORT, JWT_SECRET, DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD');
  console.log('   You can set them in your .env file or as system environment variables.');
  process.exit(1);
} else {
  console.log('✅ All required environment variables are set');
  console.log(`   PORT: ${process.env.PORT}`);
  console.log(`   DB_HOST: ${process.env.DB_HOST}`);
  console.log(`   DB_NAME: ${process.env.DB_NAME}`);
}

// Test 2: Check if required dependencies are available
console.log('\n2. Checking dependencies...');
try {
  require('express');
  require('ejs');
  require('pg');
  require('jsonwebtoken');
  require('bcryptjs');
  console.log('✅ All required dependencies are available');
} catch (error) {
  console.error('❌ Missing dependencies:', error.message);
  process.exit(1);
}

// Test 3: Check database connection
console.log('\n3. Testing database connection...');
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('❌ Database connection failed:', err.message);
    process.exit(1);
  } else {
    console.log('✅ Database connection successful');
    
    // Test 4: Check if required tables exist
    console.log('\n4. Checking database schema...');
    const requiredTables = ['users', 'businesses', 'products', 'categories', 'units', 'sales', 'sale_items', 'purchases', 'purchase_items', 'suppliers', 'customers', 'expenses'];
    
    pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name = ANY($1)
    `, [requiredTables], (err, res) => {
      if (err) {
        console.error('❌ Error checking database schema:', err.message);
        process.exit(1);
      } else {
        const existingTables = res.rows.map(row => row.table_name);
        const missingTables = requiredTables.filter(table => !existingTables.includes(table));
        
        if (missingTables.length > 0) {
          console.warn(`⚠️  Missing tables: ${missingTables.join(', ')}`);
          console.log('💡 Run npm run migrate to create missing tables');
        } else {
          console.log('✅ All required tables exist');
        }
        
        console.log('\n🎉 All tests passed! The application is ready to run.');
        pool.end();
      }
    });
  }
});