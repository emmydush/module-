const TenantDb = require('../utils/tenantDb');
const db = require('../config/db');

// Get main dashboard data
const getDashboard = async (req, res) => {
    try {
        // Fetch user data (from users table, not businesses)
        const userResult = await db.query(`
            SELECT owner_name, email, role 
            FROM users 
            WHERE id = $1
        `, [req.userId]);

        const user = userResult.rows[0];

        // Fetch basic metrics for main dashboard (tenant-specific)
        const [productCountResult, salesTotalResult, todaySalesResult, lowStockResult] = await Promise.all([
            TenantDb.queryWithTenant(req.businessId, 'SELECT COUNT(*) as count FROM products'),
            TenantDb.queryWithTenant(req.businessId, 'SELECT COALESCE(SUM(grand_total), 0) as total FROM sales'),
            TenantDb.queryWithTenant(req.businessId, `SELECT COALESCE(SUM(grand_total), 0) as total FROM sales WHERE DATE(created_at) = CURRENT_DATE`),
            TenantDb.queryWithTenant(req.businessId, 'SELECT COUNT(*) as count FROM products WHERE stock < 10')
        ]);

        const metrics = {
            totalProducts: parseInt(productCountResult.rows[0].count),
            totalSales: parseFloat(salesTotalResult.rows[0].total),
            todaySales: parseFloat(todaySalesResult.rows[0].total),
            lowStockItems: parseInt(lowStockResult.rows[0].count)
        };

        // Render main dashboard with basic metrics and user data
        res.render('dashboard/index', {
            metrics: metrics,
            user: user,
            pageTitle: 'Dashboard'
        });
    } catch (error) {
        console.error('Error fetching dashboard data:', error);
        res.status(500).send('Error loading dashboard');
    }
};

// Get dashboard analytics data
const getAnalytics = async (req, res) => {
    try {
        // Fetch user data (from users table, not businesses)
        const userResult = await db.query(`
            SELECT owner_name, email, role 
            FROM users 
            WHERE id = $1
        `, [req.userId]);

        const user = userResult.rows[0];

        // Fetch key metrics (tenant-specific)
        const [productCountResult, salesTotalResult, todaySalesResult, lowStockResult] = await Promise.all([
            TenantDb.queryWithTenant(req.businessId, 'SELECT COUNT(*) as count FROM products'),
            TenantDb.queryWithTenant(req.businessId, 'SELECT COALESCE(SUM(grand_total), 0) as total FROM sales'),
            TenantDb.queryWithTenant(req.businessId, `SELECT COALESCE(SUM(grand_total), 0) as total FROM sales WHERE DATE(created_at) = CURRENT_DATE`),
            TenantDb.queryWithTenant(req.businessId, 'SELECT COUNT(*) as count FROM products WHERE stock < 10')
        ]);

        const metrics = {
            totalProducts: parseInt(productCountResult.rows[0].count),
            totalSales: parseFloat(salesTotalResult.rows[0].total),
            todaySales: parseFloat(todaySalesResult.rows[0].total),
            lowStockItems: parseInt(lowStockResult.rows[0].count)
        };

        // Fetch chart data for sales performance (last 7 days) (tenant-specific)
        const salesChartData = await TenantDb.queryWithTenant(req.businessId, `
            SELECT 
                DATE(created_at) as date_value,
                COALESCE(SUM(grand_total), 0) as total_sales
            FROM sales 
            WHERE created_at >= CURRENT_DATE - INTERVAL '7 days'
            GROUP BY DATE(created_at)
            ORDER BY date_value
        `);

        // Format sales data for chart
        const salesData = {
            labels: salesChartData.rows.map(row => {
                // Handle the date properly
                const dateValue = row.date_value;
                if (dateValue instanceof Date) {
                    return dateValue.toLocaleDateString();
                } else if (typeof dateValue === 'string') {
                    // Try to parse the string as a date
                    const parsedDate = new Date(dateValue);
                    return isNaN(parsedDate.getTime()) ? dateValue : parsedDate.toLocaleDateString();
                } else {
                    return String(dateValue);
                }
            }),
            data: salesChartData.rows.map(row => parseFloat(row.total_sales))
        };

        // Fetch inventory distribution by category (tenant-specific)
        const inventoryData = await TenantDb.queryWithTenant(req.businessId, `
            SELECT 
                c.name as category_name,
                COUNT(p.id) as product_count
            FROM categories c
            LEFT JOIN products p ON c.id = p.category_id
            WHERE c.id IS NOT NULL
            GROUP BY c.id, c.name
            ORDER BY product_count DESC
        `);

        const inventoryDistribution = {
            labels: inventoryData.rows.map(row => row.category_name),
            data: inventoryData.rows.map(row => parseInt(row.product_count))
        };

        // Fetch top selling products (tenant-specific)
        const topProductsData = await TenantDb.queryWithTenant(req.businessId, `
            SELECT 
                p.name as product_name,
                SUM(si.quantity) as total_sold
            FROM products p
            JOIN sale_items si ON p.id = si.product_id
            WHERE p.id IS NOT NULL
            GROUP BY p.id, p.name
            ORDER BY total_sold DESC
            LIMIT 5
        `);

        const topProducts = {
            labels: topProductsData.rows.map(row => row.product_name),
            data: topProductsData.rows.map(row => parseInt(row.total_sold))
        };

        // Render dashboard with real data and user info
        res.render('dashboard/analytics', {
            metrics: metrics,
            salesData: salesData,
            inventoryData: inventoryDistribution,
            topProducts: topProducts,
            user: user
        });
    } catch (error) {
        console.error('Error fetching dashboard data:', error);
        res.status(500).send('Error loading dashboard');
    }
};

module.exports = {
    getDashboard,
    getAnalytics
};