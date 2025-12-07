const TenantDb = require('../utils/tenantDb');

class Supplier {
    // Get all suppliers for a business
    static async getAll(businessId) {
        const query = 'SELECT * FROM suppliers ORDER BY name';
        const result = await TenantDb.queryWithTenant(businessId, query);
        return result.rows;
    }
    
    // Get supplier by ID for a business
    static async getById(businessId, id) {
        const query = 'SELECT * FROM suppliers WHERE id = $1';
        const result = await TenantDb.queryWithTenant(businessId, query, [id]);
        return result.rows[0];
    }
    
    // Create a new supplier for a business
    static async create(businessId, supplierData) {
        const { name, contactPerson, email, phone, address } = supplierData;
        const query = 'INSERT INTO suppliers (name, contact_person, email, phone, address) VALUES ($1, $2, $3, $4, $5) RETURNING *';
        const values = [name, contactPerson, email, phone, address];
        const result = await TenantDb.insertWithTenant(businessId, query, values);
        return result.rows[0];
    }
    
    // Update a supplier for a business
    static async update(businessId, id, supplierData) {
        const { name, contactPerson, email, phone, address } = supplierData;
        const query = 'UPDATE suppliers SET name = $1, contact_person = $2, email = $3, phone = $4, address = $5 WHERE id = $6 RETURNING *';
        const values = [name, contactPerson, email, phone, address, id];
        const result = await TenantDb.updateWithTenant(businessId, query, values);
        return result.rows[0];
    }
    
    // Delete a supplier for a business
    static async delete(businessId, id) {
        const query = 'DELETE FROM suppliers WHERE id = $1';
        await TenantDb.deleteWithTenant(businessId, query, [id]);
    }
}

module.exports = Supplier;