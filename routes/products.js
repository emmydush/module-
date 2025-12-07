const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { authenticate } = require('../middleware/auth');

// Apply authentication middleware to all routes
router.use(authenticate);

// Products list
router.get('/', productController.getProducts);

// Add product
router.get('/add', productController.getAddProduct);
router.post('/add', productController.postAddProduct);

// Edit product
router.get('/edit/:id', productController.getEditProduct);
router.post('/edit/:id', productController.postEditProduct);

// Delete product
router.post('/delete/:id', productController.deleteProduct);

module.exports = router;