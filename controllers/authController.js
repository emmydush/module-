const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
require('dotenv').config();

// Log environment variables for debugging (without sensitive data)
console.log('Environment check:', {
    NODE_ENV: process.env.NODE_ENV,
    PORT: process.env.PORT,
    DB_HOST: process.env.DB_HOST,
    DB_PORT: process.env.DB_PORT,
    DB_NAME: process.env.DB_NAME,
    DB_USER: process.env.DB_USER,
    JWT_SECRET: process.env.JWT_SECRET ? 'SET' : 'MISSING'
});

// Render login page
exports.getLogin = (req, res) => {
    res.render('auth/login', { 
        pageTitle: 'Login',
        errorMessage: null,
        oldInput: { email: '' }
    });
};

// Handle login form submission
exports.postLogin = [
    // Validation
    body('email')
        .isEmail()
        .withMessage('Please enter a valid email address.')
        .normalizeEmail(),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long.'),
    
    // Controller logic
    async (req, res) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(422).render('auth/login', {
                    pageTitle: 'Login',
                    errorMessage: errors.array()[0].msg,
                    oldInput: { email: req.body.email }
                });
            }
            
            const { email, password } = req.body;
            
            // Find user by email
            const user = await User.findByEmail(email);
            if (!user) {
                return res.status(422).render('auth/login', {
                    pageTitle: 'Login',
                    errorMessage: 'Invalid email or password.',
                    oldInput: { email: req.body.email }
                });
            }
            
            // Compare passwords
            const isMatch = await User.comparePassword(password, user.password);
            if (!isMatch) {
                return res.status(422).render('auth/login', {
                    pageTitle: 'Login',
                    errorMessage: 'Invalid email or password.',
                    oldInput: { email: req.body.email }
                });
            }
            
            // Generate JWT token
            const token = jwt.sign(
                { userId: user.id, email: user.email },
                process.env.JWT_SECRET || 'fallback_secret_key',
                { expiresIn: '24h' }
            );
            
            // Set cookie and redirect
            res.cookie('token', token, { 
                httpOnly: true, 
                maxAge: 24 * 60 * 60 * 1000,
                secure: process.env.NODE_ENV === 'production'
            });
            
            res.redirect('/dashboard');
        } catch (err) {
            console.error('Login error:', err);
            console.error('Error stack:', err.stack);
            
            // Provide more specific error messages
            let errorMessage = 'An error occurred. Please try again.';
            if (err.code === '23505') {
                errorMessage = 'Email already exists. Please use a different email or try logging in.';
            } else if (err.code === '28P01') {
                errorMessage = 'Database authentication failed. Please contact support.';
            } else if (err.code === 'ECONNREFUSED') {
                errorMessage = 'Unable to connect to database. Please try again later.';
            } else if (process.env.NODE_ENV === 'development') {
                errorMessage += ` Details: ${err.message}`;
            }
            
            res.status(500).render('auth/login', {
                pageTitle: 'Login',
                errorMessage: errorMessage,
                oldInput: { email: req.body.email }
            });
        }
    }
];

// Render signup page
exports.getSignup = (req, res) => {
    res.render('auth/signup', { 
        pageTitle: 'Sign Up',
        errorMessage: null,
        oldInput: { businessName: '', ownerName: '', email: '' }
    });
};

// Handle signup form submission
exports.postSignup = [
    // Validation
    body('businessName')
        .isLength({ min: 2 })
        .withMessage('Business name must be at least 2 characters long.'),
    body('ownerName')
        .isLength({ min: 2 })
        .withMessage('Owner name must be at least 2 characters long.'),
    body('email')
        .isEmail()
        .withMessage('Please enter a valid email address.')
        .normalizeEmail(),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long.'),
    
    // Controller logic
    async (req, res) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(422).render('auth/signup', {
                    pageTitle: 'Sign Up',
                    errorMessage: errors.array()[0].msg,
                    oldInput: { 
                        businessName: req.body.businessName,
                        ownerName: req.body.ownerName,
                        email: req.body.email
                    }
                });
            }
            
            const { businessName, ownerName, email, password } = req.body;
            
            // Check if user already exists
            const existingUser = await User.findByEmail(email);
            if (existingUser) {
                return res.status(422).render('auth/signup', {
                    pageTitle: 'Sign Up',
                    errorMessage: 'Email already exists. Please use a different email.',
                    oldInput: { businessName, ownerName, email }
                });
            }
            
            // Create user and business
            const result = await User.create({ businessName, ownerName, email, password });
            
            // Generate JWT token
            const token = jwt.sign(
                { userId: result.user.id, email: result.user.email },
                process.env.JWT_SECRET || 'fallback_secret_key',
                { expiresIn: '24h' }
            );
            
            // Set cookie and redirect
            res.cookie('token', token, { 
                httpOnly: true, 
                maxAge: 24 * 60 * 60 * 1000,
                secure: process.env.NODE_ENV === 'production'
            });
            
            res.redirect('/dashboard');
        } catch (err) {
            console.error('Registration error:', err);
            console.error('Error stack:', err.stack);
            
            // Provide more specific error messages
            let errorMessage = 'An error occurred. Please try again.';
            if (err.code === '23505') {
                errorMessage = 'Email already exists. Please use a different email or try logging in.';
            } else if (err.code === '42P01') {
                errorMessage = 'Database tables not created. Please contact support.';
            } else if (err.code === '28P01') {
                errorMessage = 'Database authentication failed. Please contact support.';
            } else if (err.code === 'ECONNREFUSED') {
                errorMessage = 'Unable to connect to database. Please try again later.';
            } else if (err.code === 'ENOTFOUND') {
                errorMessage = 'Database host not found. Please contact support.';
            } else if (process.env.NODE_ENV === 'development') {
                errorMessage += ` Details: ${err.message}`;
            }
            
            res.status(500).render('auth/signup', {
                pageTitle: 'Sign Up',
                errorMessage: errorMessage,
                oldInput: { 
                    businessName: req.body.businessName,
                    ownerName: req.body.ownerName,
                    email: req.body.email
                }
            });
        }
    }
];

// Render forgot password page
exports.getForgotPassword = (req, res) => {
    res.render('auth/forgot-password', { 
        pageTitle: 'Forgot Password',
        errorMessage: null,
        successMessage: null,
        oldInput: { email: '' }
    });
};

// Handle forgot password form submission
exports.postForgotPassword = [
    // Validation
    body('email')
        .isEmail()
        .withMessage('Please enter a valid email address.')
        .normalizeEmail(),
    
    // Controller logic
    async (req, res) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(422).render('auth/forgot-password', {
                    pageTitle: 'Forgot Password',
                    errorMessage: errors.array()[0].msg,
                    successMessage: null,
                    oldInput: { email: req.body.email }
                });
            }
            
            const { email } = req.body;
            
            // In a real application, you would:
            // 1. Check if user exists
            // 2. Generate a password reset token
            // 3. Send email with reset link
            // For now, we'll just show a success message
            
            res.render('auth/forgot-password', {
                pageTitle: 'Forgot Password',
                errorMessage: null,
                successMessage: 'If your email exists in our system, you will receive a password reset link.',
                oldInput: { email: '' }
            });
        } catch (err) {
            console.error(err);
            res.status(500).render('auth/forgot-password', {
                pageTitle: 'Forgot Password',
                errorMessage: 'An error occurred. Please try again.',
                successMessage: null,
                oldInput: { email: req.body.email }
            });
        }
    }
];

// Render reset password page
exports.getResetPassword = (req, res) => {
    const { token } = req.params;
    
    // In a real application, you would verify the token
    // For now, we'll just render the page
    
    res.render('auth/reset-password', {
        pageTitle: 'Reset Password',
        errorMessage: null,
        successMessage: null,
        token
    });
};

// Handle reset password form submission
exports.postResetPassword = [
    // Validation
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long.'),
    
    // Controller logic
    async (req, res) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).render('auth/reset-password', {
                    pageTitle: 'Reset Password',
                    errorMessage: errors.array()[0].msg,
                    successMessage: null,
                    token: req.params.token
                });
            }
            
            const { password } = req.body;
            const { token } = req.params;
            
            // Verify token
            const decoded = jwt.verify(token, process.env.JWT_RESET_PASSWORD_SECRET || 'fallback_reset_secret');
            
            // Hash password
            const saltRounds = 12;
            const hashedPassword = await bcrypt.hash(password, saltRounds);
            
            // Update user password
            const db = require('../config/db');
            await db.query(
                'UPDATE users SET password_hash = $1 WHERE email = $2',
                [hashedPassword, decoded.email]
            );
            
            res.render('auth/reset-password', {
                pageTitle: 'Reset Password',
                errorMessage: null,
                successMessage: 'Password has been reset successfully. You can now log in with your new password.',
                token: null
            });
        } catch (error) {
            console.error('Reset password error:', error);
            res.status(500).render('auth/reset-password', {
                pageTitle: 'Reset Password',
                errorMessage: 'An error occurred. Please try again.',
                successMessage: null,
                token: req.params.token
            });
        }
    }
];

// Logout
exports.logout = (req, res) => {
    res.clearCookie('token');
    res.redirect('/auth/login');
};