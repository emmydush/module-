const express = require('express');
const router = express.Router();
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const superAdminController = require('../controllers/superAdminController');

// Super admin dashboard (protected and admin-only)
router.get('/dashboard', authenticate, authorizeAdmin, superAdminController.getDashboard);

module.exports = router;