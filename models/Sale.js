const TenantDb = require('../utils/tenantDb');

class Sale {
    // Get all sales for a business
    static async getAll(businessId) {
        const query = `
            SELECT s.*, c.name as customer_name
            FROM sales s
            LEFT JOIN customers c ON s.customer_id = c.id
            ORDER BY s.created_at DESC
        `;
        const result = await TenantDb.queryWithTenant(businessId, query);
        return result.rows;
    }
    
    // Get sale by ID for a business
    static async getById(businessId, id) {
        const query = `
            SELECT s.*, c.name as customer_name
            FROM sales s
            LEFT JOIN customers c ON s.customer_id = c.id
            WHERE s.id = $1
        `;
        const result = await TenantDb.queryWithTenant(businessId, query, [id]);
        return result.rows[0];
    }
    
    // Create a new sale for a business
    static async create(businessId, saleData) {
        const { customerId, totalAmount, discount, tax, grandTotal, paymentMethod } = saleData;
        const query = `
            INSERT INTO sales (customer_id, total_amount, discount, tax, grand_total, payment_method)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *
        `;
        const values = [customerId, totalAmount, discount, tax, grandTotal, paymentMethod];
        const result = await TenantDb.insertWithTenant(businessId, query, values);
        return result.rows[0];
    }
    
    // Get sale items for a sale
    static async getSaleItems(businessId, saleId) {
        const query = `
            SELECT si.*, p.name as product_name
            FROM sale_items si
            LEFT JOIN products p ON si.product_id = p.id
            WHERE si.sale_id = $1
        `;
        const result = await TenantDb.queryWithTenant(businessId, query, [saleId]);
        return result.rows;
    }
    
    // Add items to a sale
    static async addSaleItems(businessId, saleId, items) {
        // First, delete existing items for this sale
        await TenantDb.deleteWithTenant(businessId, 'DELETE FROM sale_items WHERE sale_id = $1', [saleId]);
        
        // Then insert new items
        for (const item of items) {
            const { productId, quantity, unitPrice, totalPrice } = item;
            const query = `
                INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, total_price)
                VALUES ($1, $2, $3, $4, $5)
            `;
            const values = [saleId, productId, quantity, unitPrice, totalPrice];
            await TenantDb.insertWithTenant(businessId, query, values);
        }
    }
    
    // Delete a sale for a business
    static async delete(businessId, id) {
        // First delete sale items
        await TenantDb.deleteWithTenant(businessId, 'DELETE FROM sale_items WHERE sale_id = $1', [id]);
        // Then delete the sale
        await TenantDb.deleteWithTenant(businessId, 'DELETE FROM sales WHERE id = $1', [id]);
    }
}

module.exports = Sale;