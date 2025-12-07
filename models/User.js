const db = require('../config/db');
const bcrypt = require('bcryptjs');

class User {
    // Create a new user
    static async create(userData) {
        const { businessName, ownerName, email, password } = userData;
        
        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        
        const query = `
            INSERT INTO users (business_name, owner_name, email, password, role)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING id, business_name, owner_name, email, role
        `;
        
        const values = [businessName, ownerName, email, hashedPassword, 'admin'];
        const result = await db.query(query, values);
        
        return result.rows[0];
    }
    
    // Find user by email
    static async findByEmail(email) {
        const query = 'SELECT * FROM users WHERE email = $1';
        const result = await db.query(query, [email]);
        
        return result.rows[0];
    }
    
    // Find user by ID
    static async findById(id) {
        const query = 'SELECT id, business_name, owner_name, email, role FROM users WHERE id = $1';
        const result = await db.query(query, [id]);
        
        return result.rows[0];
    }
    
    // Compare password
    static async comparePassword(inputPassword, hashedPassword) {
        return await bcrypt.compare(inputPassword, hashedPassword);
    }
}

module.exports = User;