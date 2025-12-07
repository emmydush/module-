const TenantDb = require('../utils/tenantDb');

class Product {
    // Get all products for a business
    static async getAll(businessId) {
        const query = `
            SELECT p.*, c.name as category_name, u.name as unit_name
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.id
            LEFT JOIN units u ON p.unit_id = u.id
            ORDER BY p.created_at DESC
        `;
        const result = await TenantDb.queryWithTenant(businessId, query);
        return result.rows;
    }
    
    // Get product by ID for a business
    static async getById(businessId, id) {
        const query = 'SELECT * FROM products WHERE id = $1';
        const result = await TenantDb.queryWithTenant(businessId, query, [id]);
        return result.rows[0];
    }
    
    // Create a new product for a business
    static async create(businessId, productData) {
        const { name, categoryId, unitId, price, stock, barcode } = productData;
        const query = `
            INSERT INTO products (name, category_id, unit_id, price, stock, barcode)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *
        `;
        const values = [name, categoryId, unitId, price, stock, barcode];
        const result = await TenantDb.insertWithTenant(businessId, query, values);
        return result.rows[0];
    }
    
    // Update a product for a business
    static async update(businessId, id, productData) {
        const { name, categoryId, unitId, price, stock, barcode } = productData;
        const query = `
            UPDATE products 
            SET name = $1, category_id = $2, unit_id = $3, price = $4, stock = $5, barcode = $6
            WHERE id = $7
            RETURNING *
        `;
        const values = [name, categoryId, unitId, price, stock, barcode, id];
        const result = await TenantDb.updateWithTenant(businessId, query, values);
        return result.rows[0];
    }
    
    // Delete a product for a business
    static async delete(businessId, id) {
        const query = 'DELETE FROM products WHERE id = $1';
        await TenantDb.deleteWithTenant(businessId, query, [id]);
    }
    
    // Get low stock products for a business
    static async getLowStock(businessId, threshold = 10) {
        const query = 'SELECT * FROM products WHERE stock <= $1 ORDER BY stock ASC';
        const result = await TenantDb.queryWithTenant(businessId, query, [threshold]);
        return result.rows;
    }
}

module.exports = Product;