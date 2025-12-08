require('dotenv').config();
const TenantDb = require('../utils/tenantDb');
const db = require('../config/db');

async function run() {
    try {
        console.log('Testing tenant queries (tenantId=1)');
        const tenantId = 1;

        const queries = [
            'SELECT COUNT(*) as count FROM products',
            "SELECT COALESCE(SUM(grand_total), 0) as total FROM sales",
            "SELECT COALESCE(SUM(grand_total), 0) as total FROM sales WHERE DATE(created_at) = CURRENT_DATE",
            'SELECT COUNT(*) as count FROM products WHERE stock < 10',
            `SELECT p.*, c.name as category_name, u.name as unit_name\nFROM products p\nLEFT JOIN categories c ON p.category_id = c.id\nLEFT JOIN units u ON p.unit_id = u.id\nORDER BY p.created_at DESC`
        ];

        for (const q of queries) {
            try {
                console.log('\n--- Local query ---');
                console.log(q);
                const res = await TenantDb.queryWithTenant(tenantId, q);
                console.log('Result rows length:', res.rows.length);
            } catch (err) {
                console.error('Query failed:', err && err.stack ? err.stack : err);
            }
        }

        process.exit(0);
    } catch (err) {
        console.error('Unexpected error:', err && err.stack ? err.stack : err);
        process.exit(1);
    }
}

run();
