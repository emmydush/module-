const TenantDb = require('./utils/tenantDb');

async function testTenantIsolation() {
    try {
        console.log('Testing tenant isolation...');
        
        // Test for business 1
        console.log('\n--- Testing Business 1 ---');
        const business1Products = await TenantDb.queryWithTenant(1, `
            SELECT p.*, c.name as category_name, u.name as unit_name
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.id
            LEFT JOIN units u ON p.unit_id = u.id
            ORDER BY p.created_at DESC
        `);
        console.log(`Business 1 has ${business1Products.rows.length} products`);
        
        // Test for business 2 (should have 0 products)
        console.log('\n--- Testing Business 2 ---');
        const business2Products = await TenantDb.queryWithTenant(2, `
            SELECT p.*, c.name as category_name, u.name as unit_name
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.id
            LEFT JOIN units u ON p.unit_id = u.id
            ORDER BY p.created_at DESC
        `);
        console.log(`Business 2 has ${business2Products.rows.length} products`);
        
        console.log('\nTenant isolation test completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Error testing tenant isolation:', error);
        process.exit(1);
    }
}

testTenantIsolation();