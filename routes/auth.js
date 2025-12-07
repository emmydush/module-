const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Login page
router.get('/login', authController.getLogin);

// Login form submission
router.post('/login', authController.postLogin);

// Signup page
router.get('/signup', authController.getSignup);

// Signup form submission
router.post('/signup', authController.postSignup);

// Forgot password page
router.get('/forgot-password', authController.getForgotPassword);

// Forgot password form submission
router.post('/forgot-password', authController.postForgotPassword);

// Reset password page
router.get('/reset-password/:token', authController.getResetPassword);

// Reset password form submission
router.post('/reset-password/:token', authController.postResetPassword);

// Logout
router.get('/logout', authController.logout);

module.exports = router;