const TenantDb = require('../utils/tenantDb');
const db = require('../config/db');

// Get super admin dashboard data
const getDashboard = async (req, res) => {
    try {
        // Fetch platform-wide statistics
        const [businessCountResult, userCountResult, revenueResult, salesCountResult] = await Promise.all([
            db.query('SELECT COUNT(*) as count FROM businesses'),
            db.query('SELECT COUNT(*) as count FROM users'),
            db.query('SELECT COALESCE(SUM(grand_total), 0) as total FROM sales'),
            db.query('SELECT COUNT(*) as count FROM sales')
        ]);

        const stats = {
            totalBusinesses: parseInt(businessCountResult.rows[0].count),
            totalUsers: parseInt(userCountResult.rows[0].count),
            totalRevenue: parseFloat(revenueResult.rows[0].total),
            totalSales: parseInt(salesCountResult.rows[0].count)
        };

        // Fetch business status distribution
        const businessStatusResult = await db.query(`
            SELECT 
                CASE 
                    WHEN b.id IS NOT NULL THEN 'Active'
                    ELSE 'Inactive'
                END as status,
                COUNT(*) as count
            FROM users u
            LEFT JOIN businesses b ON u.id = b.owner_id
            GROUP BY status
        `);

        const businessStatusData = {
            labels: businessStatusResult.rows.map(row => row.status),
            data: businessStatusResult.rows.map(row => parseInt(row.count))
        };

        // Fetch subscription plan distribution (using role as proxy for now)
        const subscriptionResult = await db.query(`
            SELECT 
                role as plan,
                COUNT(*) as count
            FROM users
            GROUP BY role
        `);

        const subscriptionData = {
            labels: subscriptionResult.rows.map(row => row.plan.charAt(0).toUpperCase() + row.plan.slice(1)),
            data: subscriptionResult.rows.map(row => parseInt(row.count))
        };

        // Fetch recent businesses
        const recentBusinessesResult = await db.query(`
            SELECT 
                b.id,
                b.name as business_name,
                u.owner_name,
                u.email,
                b.created_at
            FROM businesses b
            JOIN users u ON b.owner_id = u.id
            ORDER BY b.created_at DESC
            LIMIT 10
        `);

        const recentBusinesses = recentBusinessesResult.rows;

        // Fetch user data for display
        const userResult = await db.query(`
            SELECT owner_name, email, role 
            FROM users 
            WHERE id = $1
        `, [req.userId]);

        const user = userResult.rows[0];

        // Render super admin dashboard
        res.render('superadmin/dashboard', {
            stats: stats,
            businessStatusData: businessStatusData,
            subscriptionData: subscriptionData,
            recentBusinesses: recentBusinesses,
            user: user,
            pageTitle: 'Super Admin Dashboard'
        });
    } catch (error) {
        console.error('Error fetching super admin dashboard data:', error);
        res.status(500).send('Error loading super admin dashboard');
    }
};

module.exports = {
    getDashboard
};