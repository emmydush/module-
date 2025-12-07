const db = require('../config/db');

// Tenant-aware database query helper
class TenantDb {
    // Execute a SELECT query with tenant isolation
    static async queryWithTenant(tenantId, text, params = []) {
        // Add tenant_id condition to WHERE clause
        const tenantText = this.addTenantCondition(text, params.length + 1);
        const tenantParams = [...params, tenantId];
        
        return await db.query(tenantText, tenantParams);
    }
    
    // Execute an INSERT query with tenant isolation
    static async insertWithTenant(tenantId, text, params = []) {
        // Add tenant_id to INSERT statement
        const tenantText = this.addTenantToInsert(text, params.length + 1);
        const tenantParams = [...params, tenantId];
        
        return await db.query(tenantText, tenantParams);
    }
    
    // Execute an UPDATE query with tenant isolation
    static async updateWithTenant(tenantId, text, params = []) {
        // Add tenant_id condition to WHERE clause
        const tenantText = this.addTenantCondition(text, params.length + 1);
        const tenantParams = [...params, tenantId];
        
        return await db.query(tenantText, tenantParams);
    }
    
    // Execute a DELETE query with tenant isolation
    static async deleteWithTenant(tenantId, text, params = []) {
        // Add tenant_id condition to WHERE clause
        const tenantText = this.addTenantCondition(text, params.length + 1);
        const tenantParams = [...params, tenantId];
        
        return await db.query(tenantText, tenantParams);
    }
    
    // Add tenant_id condition to WHERE clause
    static addTenantCondition(text, paramIndex) {
        // Check if query already has a WHERE clause
        const lowerText = text.toLowerCase();
        if (lowerText.includes('where')) {
            // Add tenant_id condition with AND
            return `${text} AND business_id = $${paramIndex}`;
        } else {
            // Add WHERE clause with tenant_id condition
            return `${text} WHERE business_id = $${paramIndex}`;
        }
    }
    
    // Add tenant_id to INSERT statement
    static addTenantToInsert(text, businessParamIndex) {
        // Find the position of VALUES
        const valuesIndex = text.toLowerCase().indexOf('values');
        if (valuesIndex === -1) {
            throw new Error('Invalid INSERT statement: VALUES not found');
        }
        
        // Split the query at VALUES
        const beforeValues = text.substring(0, valuesIndex);
        const afterValues = text.substring(valuesIndex);
        
        // Add business_id to column list
        const columnsMatch = beforeValues.match(/\(([^)]+)\)/);
        if (!columnsMatch) {
            throw new Error('Invalid INSERT statement: Columns not found');
        }
        
        const columns = columnsMatch[1];
        const newColumns = `(${columns}, business_id)`;
        const newBeforeValues = beforeValues.replace(`(${columns})`, newColumns);
        
        // Add placeholder for business_id to VALUES
        const valuesMatch = afterValues.match(/\(([^)]+)\)/);
        if (!valuesMatch) {
            throw new Error('Invalid INSERT statement: Values not found');
        }
        
        const values = valuesMatch[1];
        const newValues = `(${values}, $${businessParamIndex})`;
        const newAfterValues = afterValues.replace(`(${values})`, newValues);
        
        return newBeforeValues + newAfterValues;
    }
}

module.exports = TenantDb;