#!/usr/bin/env node

/**
 * Deployment Verification Script
 * This script verifies that the application is properly deployed and functioning
 */

console.log('🔍 Starting deployment verification...\n');

// Check 1: Environment variables
console.log('1. Checking environment variables...');
const requiredEnvVars = ['PORT', 'JWT_SECRET', 'DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];
const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  console.error(`❌ Missing environment variables: ${missingEnvVars.join(', ')}`);
  process.exit(1);
} else {
  console.log('✅ All required environment variables are set');
  console.log(`   PORT: ${process.env.PORT}`);
  console.log(`   DB_HOST: ${process.env.DB_HOST}`);
  console.log(`   DB_NAME: ${process.env.DB_NAME}`);
}

// Check 2: Required dependencies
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

// Check 3: Database connection
console.log('\n3. Testing database connection...');
const { Client } = require('pg');

const dbConfig = {
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
};

const client = new Client(dbConfig);

async function testDatabaseConnection() {
  try {
    await client.connect();
    console.log('✅ Database connected successfully!');
    
    // Test a simple query
    const res = await client.query('SELECT NOW() as now');
    console.log('✅ Database query executed successfully');
    
    await client.end();
    return true;
  } catch (err) {
    console.error('❌ Database connection failed:', err.message);
    try {
      await client.end();
    } catch (e) {
      // Ignore errors when closing connection
    }
    return false;
  }
}

// Check 4: File structure
console.log('\n4. Checking file structure...');
const fs = require('fs');
const path = require('path');

const requiredDirs = ['views', 'public', 'controllers', 'models', 'routes'];
const missingDirs = [];

for (const dir of requiredDirs) {
  if (!fs.existsSync(path.join(__dirname, '..', dir))) {
    missingDirs.push(dir);
  }
}

if (missingDirs.length > 0) {
  console.error(`❌ Missing required directories: ${missingDirs.join(', ')}`);
  process.exit(1);
} else {
  console.log('✅ All required directories are present');
}

// Check 5: Auth pages consistency
console.log('\n5. Checking authentication pages...');
const authViews = ['login.ejs', 'signup.ejs', 'forgot-password.ejs', 'reset-password.ejs'];
const missingAuthViews = [];

for (const view of authViews) {
  const viewPath = path.join(__dirname, '..', 'views', 'auth', view);
  if (!fs.existsSync(viewPath)) {
    missingAuthViews.push(view);
  }
}

if (missingAuthViews.length > 0) {
  console.error(`❌ Missing authentication views: ${missingAuthViews.join(', ')}`);
  process.exit(1);
} else {
  console.log('✅ All authentication views are present');
}

// Run database test
testDatabaseConnection().then(success => {
  if (success) {
    console.log('\n🎉 Deployment verification completed successfully!');
    console.log('✅ Application is ready for production use');
    process.exit(0);
  } else {
    console.error('\n❌ Deployment verification failed!');
    console.error('⚠️  Please check the database connection and configuration');
    process.exit(1);
  }
});