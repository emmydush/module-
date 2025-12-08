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
        console.log('Original query:', text);
        
        // Extract the main table name and alias from the FROM clause
        // Handle both simple and complex queries with JOINs
        let tableName = 'products'; // default to products
        let tableAlias = null;
        
        // Match the first table after FROM (the main table)
        const fromMatch = text.match(/FROM\s+(\w+)(?:\s+(\w+))?/i);
        if (fromMatch) {
            tableName = fromMatch[1];
            // If the token after the table name is a SQL keyword (e.g., WHERE, JOIN),
            // it is not an alias. Only treat it as an alias when it's a simple identifier.
            const possibleAlias = fromMatch[2] || null;
            if (possibleAlias && /^(where|join|left|right|inner|on|group|order|limit|having|values)$/i.test(possibleAlias)) {
                tableAlias = null;
            } else {
                tableAlias = possibleAlias;
            }
        }
        
        // Use alias if available, otherwise use table name
        const tableRef = tableAlias || tableName;
        
        // Check for ORDER BY clause to insert WHERE before it
        const lowerText = text.toLowerCase();
        const orderByIndex = lowerText.indexOf('order by');
        
        let result;
        if (orderByIndex !== -1) {
            // Insert WHERE clause before ORDER BY
            const beforeOrderBy = text.substring(0, orderByIndex);
            const afterOrderBy = text.substring(orderByIndex);
            
            // Check if there's already a WHERE clause
            const whereIndex = lowerText.indexOf('where');
            if (whereIndex !== -1 && whereIndex < orderByIndex) {
                // Add AND condition to existing WHERE clause
                // Make sure we're not adding to a subquery WHERE clause
                const beforeWhere = text.substring(0, whereIndex);
                const afterWhere = text.substring(whereIndex + 5, orderByIndex);
                result = `${beforeWhere} WHERE ${afterWhere} AND ${tableRef}.business_id = $${paramIndex} ${afterOrderBy}`;
            } else {
                // Add new WHERE clause
                result = `${beforeOrderBy} WHERE ${tableRef}.business_id = $${paramIndex} ${afterOrderBy}`;
            }
        } else {
            // No ORDER BY, use simple approach
            const whereIndex = lowerText.indexOf('where');
            if (whereIndex !== -1) {
                // Add AND condition to existing WHERE clause
                const beforeWhere = text.substring(0, whereIndex + 5); // Include 'WHERE'
                const afterWhere = text.substring(whereIndex + 5).trim();
                            
                // Check if there's already a business_id condition to avoid duplication
                if (!text.toLowerCase().includes(`${tableRef.toLowerCase()}.business_id`)) {
                    result = `${beforeWhere} ${afterWhere} AND ${tableRef}.business_id = $${paramIndex}`;
                } else {
                    result = text;
                }
            } else {
                // Add new WHERE clause only if business_id condition doesn't exist
                if (!text.toLowerCase().includes(`${tableRef.toLowerCase()}.business_id`)) {
                    result = `${text} WHERE ${tableRef}.business_id = $${paramIndex}`;
                } else {
                    result = text;
                }
            }
        }
        
        console.log('Modified query:', result);
        return result;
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