const TenantDb = require('../utils/tenantDb');
const db = require('../config/db');

// Get modern dashboard data
const getModern = async (req, res) => {
    try {
        // Fetch user data (from users table, not businesses)
        const userResult = await db.query(`
            SELECT owner_name, email, role 
            FROM users 
            WHERE id = $1
        `, [req.userId]);

        const user = (userResult && userResult.rows && userResult.rows[0]) ? userResult.rows[0] : {};

        // Fetch basic metrics for main dashboard (tenant-specific)
        const [productCountResult, salesTotalResult, todaySalesResult, lowStockResult] = await Promise.all([
            TenantDb.queryWithTenant(req.businessId, 'SELECT COUNT(*) as count FROM products'),
            TenantDb.queryWithTenant(req.businessId, 'SELECT COALESCE(SUM(total_amount), 0) as total FROM sales'),
            TenantDb.queryWithTenant(req.businessId, `SELECT COALESCE(SUM(total_amount), 0) as total FROM sales WHERE DATE(sale_date) = CURRENT_DATE`),
            TenantDb.queryWithTenant(req.businessId, 'SELECT COUNT(*) as count FROM products WHERE stock < 10')
        ]);

        const metrics = {
            totalProducts: parseInt((productCountResult && productCountResult.rows && productCountResult.rows[0] && productCountResult.rows[0].count) || 0, 10),
            totalSales: parseFloat((salesTotalResult && salesTotalResult.rows && salesTotalResult.rows[0] && salesTotalResult.rows[0].total) || 0),
            todaysSalesAmount: parseFloat((todaySalesResult && todaySalesResult.rows && todaySalesResult.rows[0] && todaySalesResult.rows[0].total) || 0),
            lowStockCount: parseInt((lowStockResult && lowStockResult.rows && lowStockResult.rows[0] && lowStockResult.rows[0].count) || 0, 10)
        };

        // Mock data for additional metrics
        const additionalMetrics = {
            profitMargin: 24,
            inventoryTurnover: 8,
            customerRetention: 76,
            orderFulfillment: 92
        };

        // Mock data for recent activities
        const recentActivities = [
            {
                action: 'CREATE',
                model_name: 'Product',
                object_repr: 'Wireless Headphones',
                user: { username: 'admin' },
                timestamp: new Date()
            },
            {
                action: 'UPDATE',
                model_name: 'Sale',
                object_repr: 'INV-00124',
                user: { username: 'john_doe' },
                timestamp: new Date(Date.now() - 86400000)
            },
            {
                action: 'LOGIN',
                model_name: 'User',
                object_repr: 'jane_smith',
                user: { username: 'jane_smith' },
                timestamp: new Date(Date.now() - 172800000)
            }
        ];

        // Render modern dashboard with all data
        res.render('dashboard/modern', {
            ...metrics,
            ...additionalMetrics,
            recentActivities: recentActivities,
            user: user,
            businessName: 'Smart Inventory',
            pageTitle: 'Modern Dashboard'
        });
    } catch (error) {
        console.error('Error fetching modern dashboard data:', error && error.stack ? error.stack : error);
        // Render a friendly error page (if exists) otherwise send plain message
        try {
            return res.status(500).render('error', { message: 'Error loading modern dashboard', error: error });
        } catch (e) {
            return res.status(500).send('Error loading modern dashboard');
        }
    }
};



module.exports = {
    getModern
};