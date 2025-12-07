const express = require('express');
const dotenv = require('dotenv');
const path = require('path');
const cookieParser = require('cookie-parser');

// Load environment variables
dotenv.config();

// Initialize app
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Set view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Routes
app.get('/', (req, res) => {
    res.redirect('/auth/login');
});

// Auth routes
app.use('/auth', require('./routes/auth'));

// Dashboard routes
app.get('/dashboard', (req, res) => {
    res.render('dashboard/index', { pageTitle: 'Dashboard' });
});

app.get('/dashboard/analytics', (req, res) => {
    res.render('dashboard/analytics');
});

// Products routes (protected)
const { authenticate } = require('./middleware/auth');
app.get('/products', authenticate, (req, res) => {
    res.render('products/list');
});

app.get('/products/add', authenticate, (req, res) => {
    res.render('products/add');
});

app.get('/products/edit/:id', authenticate, (req, res) => {
    res.render('products/edit');
});

// Categories routes (protected)
app.get('/categories', authenticate, (req, res) => {
    res.render('categories/list');
});

// Units routes (protected)
app.get('/units', authenticate, (req, res) => {
    res.render('units/list');
});

// Customers routes (protected)
app.get('/customers', authenticate, (req, res) => {
    res.render('customers/list');
});

// Suppliers routes (protected)
app.get('/suppliers', authenticate, (req, res) => {
    res.render('suppliers/list');
});

// Sales routes (protected)
app.get('/sales', authenticate, (req, res) => {
    res.render('sales/list');
});

// Purchases routes (protected)
app.get('/purchases', authenticate, (req, res) => {
    res.render('purchases/list');
});

// Expenses routes (protected)
app.get('/expenses', authenticate, (req, res) => {
    res.render('expenses/list');
});

// Reports routes (protected)
app.get('/reports', authenticate, (req, res) => {
    res.render('reports/list');
});

// Settings routes (protected)
app.get('/settings', authenticate, (req, res) => {
    res.render('settings/list');
});

// POS routes (protected)
app.get('/pos', authenticate, (req, res) => {
    res.render('pos/index');
});

// Profile routes (protected)
app.get('/profile', authenticate, (req, res) => {
    res.render('profile/index');
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});