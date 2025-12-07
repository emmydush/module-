const jwt = require('jsonwebtoken');
require('dotenv').config();

// Authentication middleware
const authenticate = (req, res, next) => {
    // Get token from cookies
    const token = req.cookies.token;
    
    // Check if token exists
    if (!token) {
        return res.redirect('/auth/login');
    }
    
    try {
        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_key');
        req.userId = decoded.userId;
        req.userEmail = decoded.email;
        next();
    } catch (error) {
        res.redirect('/auth/login');
    }
};

// Authorization middleware for admin users
const authorizeAdmin = (req, res, next) => {
    // In a real application, you would check the user's role in the database
    // For now, we'll assume all authenticated users are admins
    authenticate(req, res, () => {
        // Add role checking logic here in a real application
        next();
    });
};

module.exports = {
    authenticate,
    authorizeAdmin
};