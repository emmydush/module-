const jwt = require('jsonwebtoken');
const User = require('../models/User');
const TenantDb = require('../utils/tenantDb');
const db = require('../config/db');

// Authentication middleware
const authenticate = async (req, res, next) => {
    try {
        const token = req.cookies.token;
        
        if (!token) {
            return res.redirect('/auth/login');
        }
        
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = decoded.userId;
        
        // Get user's business ID
        const businessId = await User.getBusinessId(req.userId);
        
        // Check if business exists
        if (!businessId) {
            // If no business found, redirect to login
            return res.redirect('/auth/login');
        }
        
        req.businessId = businessId;
        
        next();
    } catch (error) {
        res.redirect('/auth/login');
    }
};

// Authorization middleware for admin users
const authorizeAdmin = async (req, res, next) => {
    try {
        // First authenticate the user
        await authenticate(req, res, async () => {
            // Check if user is a super admin
            const userResult = await db.query(
                'SELECT role FROM users WHERE id = $1',
                [req.userId]
            );
            
            if (userResult.rows.length === 0) {
                return res.status(403).send('User not found');
            }
            
            const user = userResult.rows[0];
            
            // Check if user has admin or superadmin role
            if (user.role !== 'admin' && user.role !== 'superadmin') {
                return res.status(403).send('Access denied. Admin rights required.');
            }
            
            next();
        });
    } catch (error) {
        res.status(500).send('Server error');
    }
};

module.exports = {
    authenticate,
    authorizeAdmin
};