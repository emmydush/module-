const fs = require('fs');
const db = require('./config/db');

// Read the SQL file
const sql = fs.readFileSync('./migrations/init.sql', 'utf8');

// Execute the SQL
db.query(sql)
  .then(() => {
    console.log('Database initialized successfully');
    process.exit(0);
  })
  .catch((err) => {
    console.error('Error initializing database:', err);
    process.exit(1);
  });