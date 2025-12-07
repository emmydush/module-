const TenantDb = require('../utils/tenantDb');

class Category {
    // Get all categories for a business
    static async getAll(businessId) {
        const query = 'SELECT * FROM categories ORDER BY name';
        const result = await TenantDb.queryWithTenant(businessId, query);
        return result.rows;
    }
    
    // Get category by ID for a business
    static async getById(businessId, id) {
        const query = 'SELECT * FROM categories WHERE id = $1';
        const result = await TenantDb.queryWithTenant(businessId, query, [id]);
        return result.rows[0];
    }
    
    // Create a new category for a business
    static async create(businessId, categoryData) {
        const { name } = categoryData;
        const query = 'INSERT INTO categories (name) VALUES ($1) RETURNING *';
        const values = [name];
        const result = await TenantDb.insertWithTenant(businessId, query, values);
        return result.rows[0];
    }
    
    // Update a category for a business
    static async update(businessId, id, categoryData) {
        const { name } = categoryData;
        const query = 'UPDATE categories SET name = $1 WHERE id = $2 RETURNING *';
        const values = [name, id];
        const result = await TenantDb.updateWithTenant(businessId, query, values);
        return result.rows[0];
    }
    
    // Delete a category for a business
    static async delete(businessId, id) {
        const query = 'DELETE FROM categories WHERE id = $1';
        await TenantDb.deleteWithTenant(businessId, query, [id]);
    }
}

module.exports = Category;