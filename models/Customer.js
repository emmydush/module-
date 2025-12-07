const TenantDb = require('../utils/tenantDb');

class Customer {
    // Get all customers for a business
    static async getAll(businessId) {
        const query = 'SELECT * FROM customers ORDER BY name';
        const result = await TenantDb.queryWithTenant(businessId, query);
        return result.rows;
    }
    
    // Get customer by ID for a business
    static async getById(businessId, id) {
        const query = 'SELECT * FROM customers WHERE id = $1';
        const result = await TenantDb.queryWithTenant(businessId, query, [id]);
        return result.rows[0];
    }
    
    // Create a new customer for a business
    static async create(businessId, customerData) {
        const { name, email, phone } = customerData;
        const query = 'INSERT INTO customers (name, email, phone) VALUES ($1, $2, $3) RETURNING *';
        const values = [name, email, phone];
        const result = await TenantDb.insertWithTenant(businessId, query, values);
        return result.rows[0];
    }
    
    // Update a customer for a business
    static async update(businessId, id, customerData) {
        const { name, email, phone } = customerData;
        const query = 'UPDATE customers SET name = $1, email = $2, phone = $3 WHERE id = $4 RETURNING *';
        const values = [name, email, phone, id];
        const result = await TenantDb.updateWithTenant(businessId, query, values);
        return result.rows[0];
    }
    
    // Delete a customer for a business
    static async delete(businessId, id) {
        const query = 'DELETE FROM customers WHERE id = $1';
        await TenantDb.deleteWithTenant(businessId, query, [id]);
    }
}

module.exports = Customer;