const db = require('../config/db');
const bcrypt = require('bcryptjs');

class User {
    // Create a new user and business
    static async create(userData) {
        const { businessName, ownerName, email, password } = userData;
        
        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        
        try {
            // Start transaction
            await db.query('BEGIN');
            
            // Create user
            const userQuery = `
                INSERT INTO users (business_name, owner_name, email, password, role)
                VALUES ($1, $2, $3, $4, $5)
                RETURNING id, business_name, owner_name, email, role
            `;
            
            const userValues = [businessName, ownerName, email, hashedPassword, 'admin'];
            const userResult = await db.query(userQuery, userValues);
            const user = userResult.rows[0];
            
            // Create business
            const businessQuery = `
                INSERT INTO businesses (name, owner_id)
                VALUES ($1, $2)
                RETURNING id
            `;
            
            const businessValues = [businessName, user.id];
            const businessResult = await db.query(businessQuery, businessValues);
            const businessId = businessResult.rows[0].id;
            
            // Update user with business_id (if needed in future)
            // For now, we'll use the relationship through businesses.owner_id
            
            // Create default categories for this business
            const categoriesQuery = `
                INSERT INTO categories (business_id, name) VALUES 
                ($1, 'Electronics'),
                ($1, 'Clothing'),
                ($1, 'Food & Beverages'),
                ($1, 'Home & Garden'),
                ($1, 'Sports & Outdoors')
            `;
            await db.query(categoriesQuery, [businessId]);
            
            // Create default units for this business
            const unitsQuery = `
                INSERT INTO units (business_id, name) VALUES 
                ($1, 'pcs'),
                ($1, 'kg'),
                ($1, 'g'),
                ($1, 'lb'),
                ($1, 'oz'),
                ($1, 'ml'),
                ($1, 'l'),
                ($1, 'box'),
                ($1, 'pack')
            `;
            await db.query(unitsQuery, [businessId]);
            
            // Create default expense categories for this business
            const expenseCategoriesQuery = `
                INSERT INTO expense_categories (business_id, name) VALUES 
                ($1, 'Rent'),
                ($1, 'Utilities'),
                ($1, 'Salaries'),
                ($1, 'Marketing'),
                ($1, 'Maintenance'),
                ($1, 'Office Supplies')
            `;
            await db.query(expenseCategoriesQuery, [businessId]);
            
            // Commit transaction
            await db.query('COMMIT');
            
            return {
                user: user,
                businessId: businessId
            };
        } catch (error) {
            console.error('User creation error:', error);
            console.error('Error code:', error.code);
            console.error('Error detail:', error.detail);
            console.error('Error position:', error.position);
            
            // Rollback transaction
            try {
                await db.query('ROLLBACK');
                console.log('Transaction rolled back successfully');
            } catch (rollbackError) {
                console.error('Error rolling back transaction:', rollbackError);
            }
            
            throw error;
        }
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
    
    // Get user's business ID
    static async getBusinessId(userId) {
        const query = 'SELECT id FROM businesses WHERE owner_id = $1';
        const result = await db.query(query, [userId]);
        
        return result.rows[0] ? result.rows[0].id : null;
    }
    
    // Compare password
    static async comparePassword(inputPassword, hashedPassword) {
        return await bcrypt.compare(inputPassword, hashedPassword);
    }
}

module.exports = User;