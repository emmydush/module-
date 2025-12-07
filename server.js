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

// Products routes
app.get('/products', (req, res) => {
    res.render('products/list');
});

app.get('/products/add', (req, res) => {
    res.render('products/add');
});

app.get('/products/edit/:id', (req, res) => {
    res.render('products/edit');
});

// Categories routes
app.get('/categories', (req, res) => {
    res.render('categories/list');
});

// Units routes
app.get('/units', (req, res) => {
    res.render('units/list');
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});