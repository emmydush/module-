const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');

// Render login page
exports.getLogin = (req, res) => {
    res.render('auth/login', { 
        pageTitle: 'Login'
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
        .isLength({ min: 5 })
        .withMessage('Password must be at least 5 characters long.'),
    
    async (req, res) => {
        const errors = validationResult(req);
        const { email, password } = req.body;
        
        if (!errors.isEmpty()) {
            return res.status(422).render('auth/login', {
                pageTitle: 'Login',
                errorMessage: errors.array()[0].msg,
                oldInput: { email }
            });
        }
        
        try {
            // Find user by email
            const user = await User.findByEmail(email);
            if (!user) {
                return res.status(422).render('auth/login', {
                    pageTitle: 'Login',
                    errorMessage: 'Invalid email or password.',
                    oldInput: { email }
                });
            }
            
            // Compare passwords
            const doMatch = await bcrypt.compare(password, user.password);
            if (doMatch) {
                // Create JWT token
                const token = jwt.sign(
                    { userId: user.id, email: user.email },
                    process.env.JWT_SECRET || 'fallback_secret_key',
                    { expiresIn: '1h' }
                );
                
                // Set cookie and redirect
                res.cookie('token', token, { httpOnly: true });
                return res.redirect('/dashboard');
            }
            
            return res.status(422).render('auth/login', {
                pageTitle: 'Login',
                errorMessage: 'Invalid email or password.',
                oldInput: { email }
            });
        } catch (err) {
            console.error(err);
            res.redirect('/auth/login');
        }
    }
];

// Render signup page
exports.getSignup = (req, res) => {
    res.render('auth/signup', { 
        pageTitle: 'Sign Up'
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
        .isLength({ min: 5 })
        .withMessage('Password must be at least 5 characters long.'),
    
    async (req, res) => {
        const errors = validationResult(req);
        const { businessName, ownerName, email, password } = req.body;
        
        if (!errors.isEmpty()) {
            return res.status(422).render('auth/signup', {
                pageTitle: 'Signup',
                errorMessage: errors.array()[0].msg,
                oldInput: { businessName, ownerName, email }
            });
        }
        
        try {
            // Check if user already exists
            const userExists = await User.findByEmail(email);
            if (userExists) {
                return res.status(422).render('auth/signup', {
                    pageTitle: 'Signup',
                    errorMessage: 'Email already exists.',
                    oldInput: { businessName, ownerName, email }
                });
            }
            
            // Create new user
            const newUser = await User.create({
                businessName,
                ownerName,
                email,
                password
            });
            
            // Redirect to login
            res.redirect('/auth/login');
        } catch (err) {
            console.error(err);
            res.redirect('/auth/signup');
        }
    }
];

// Render forgot password page
exports.getForgotPassword = (req, res) => {
    res.render('auth/forgot-password', { 
        pageTitle: 'Forgot Password'
    });
};

// Handle forgot password form submission
exports.postForgotPassword = [
    // Validation
    body('email')
        .isEmail()
        .withMessage('Please enter a valid email address.')
        .normalizeEmail(),
    
    async (req, res) => {
        const errors = validationResult(req);
        const { email } = req.body;
        
        if (!errors.isEmpty()) {
            return res.status(422).render('auth/forgot-password', {
                pageTitle: 'Forgot Password',
                errorMessage: errors.array()[0].msg,
                successMessage: null
            });
        }
        
        try {
            // Check if user exists
            const user = await User.findByEmail(email);
            if (!user) {
                // We still show success message even if user doesn't exist for security reasons
                return res.render('auth/forgot-password', {
                    pageTitle: 'Forgot Password',
                    errorMessage: null,
                    successMessage: 'If an account with that email exists, we have sent a password reset link.'
                });
            }
            
            // In a real application, you would send an email with a reset link
            // For now, we'll just show a success message
            res.render('auth/forgot-password', {
                pageTitle: 'Forgot Password',
                errorMessage: null,
                successMessage: 'If an account with that email exists, we have sent a password reset link.'
            });
        } catch (err) {
            console.error(err);
            res.redirect('/auth/forgot-password');
        }
    }
];

// Render reset password page
exports.getResetPassword = (req, res) => {
    const token = req.params.token;
    
    // In a real application, you would verify the token
    // For now, we'll just render the page
    res.render('auth/reset-password', { 
        pageTitle: 'Reset Password',
        token
    });
};

// Handle reset password form submission
exports.postResetPassword = [
    // Validation
    body('password')
        .isLength({ min: 5 })
        .withMessage('Password must be at least 5 characters long.'),
    body('confirmPassword')
        .custom((value, { req }) => {
            if (value !== req.body.password) {
                throw new Error('Passwords do not match.');
            }
            return true;
        }),
    
    async (req, res) => {
        const errors = validationResult(req);
        const { password } = req.body;
        const token = req.params.token;
        
        if (!errors.isEmpty()) {
            return res.status(422).render('auth/reset-password', {
                pageTitle: 'Reset Password',
                errorMessage: errors.array()[0].msg,
                token
            });
        }
        
        try {
            // In a real application, you would verify the token and update the password
            // For now, we'll just redirect to login
            res.redirect('/auth/login');
        } catch (err) {
            console.error(err);
            res.redirect(`/auth/reset-password/${token}`);
        }
    }
];