const express = require('express');
const dotenv = require('dotenv');
const path = require('path');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const flash = require('express-flash');

// Load environment variables
dotenv.config();

// Initialize app
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Session middleware
app.use(session({
    secret: process.env.JWT_SECRET || 'smart_inventory_secret_key',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false } // Set to true if using HTTPS
}));

// Flash middleware
app.use(flash());

app.use(express.static(path.join(__dirname, 'public')));

// Set view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Auth routes
app.use('/auth', require('./routes/auth'));

// Super admin routes
app.use('/superadmin', require('./routes/superadmin'));

// Authentication middleware
const { authenticate } = require('./middleware/auth');

// Root route - redirect to main dashboard if authenticated, otherwise to login
app.get('/', authenticate, (req, res) => {
    res.redirect('/dashboard');
});

// Dashboard routes (protected)
const dashboardController = require('./controllers/dashboardController');

app.get('/dashboard', authenticate, dashboardController.getModern);

app.get('/dashboard/modern', authenticate, dashboardController.getModern);

// Products routes (protected)
const productController = require('./controllers/productController');

app.get('/products', authenticate, productController.getProducts);

app.get('/products/add', authenticate, productController.getAddProduct);
app.post('/products/add', authenticate, productController.postAddProduct);

app.get('/products/edit/:id', authenticate, productController.getEditProduct);
app.post('/products/edit/:id', authenticate, productController.postEditProduct);

app.post('/products/delete/:id', authenticate, productController.deleteProduct);

// Categories routes (protected)
app.get('/categories', authenticate, async (req, res) => {
    try {
        // Fetch user data
        const db = require('./config/db');
        const userResult = await db.query(
            'SELECT owner_name, email, role FROM users WHERE id = $1', 
            [req.userId]
        );
        
        const user = userResult.rows[0];
        
        res.render('categories/list', { user: user });
    } catch (error) {
        console.error('Error fetching user data:', error);
        res.render('categories/list', { user: null });
    }
});

// Units routes (protected)
app.get('/units', authenticate, async (req, res) => {
    try {
        // Fetch user data
        const db = require('./config/db');
        const userResult = await db.query(
            'SELECT owner_name, email, role FROM users WHERE id = $1', 
            [req.userId]
        );
        
        const user = userResult.rows[0];
        
        res.render('units/list', { user: user });
    } catch (error) {
        console.error('Error fetching user data:', error);
        res.render('units/list', { user: null });
    }
});

// Customers routes (protected)
app.get('/customers', authenticate, async (req, res) => {
    try {
        // Fetch user data
        const db = require('./config/db');
        const userResult = await db.query(
            'SELECT owner_name, email, role FROM users WHERE id = $1', 
            [req.userId]
        );
        
        const user = userResult.rows[0];
        
        res.render('customers/list', { user: user });
    } catch (error) {
        console.error('Error fetching user data:', error);
        res.render('customers/list', { user: null });
    }
});

// Suppliers routes (protected)
app.get('/suppliers', authenticate, async (req, res) => {
    try {
        // Fetch user data
        const db = require('./config/db');
        const userResult = await db.query(
            'SELECT owner_name, email, role FROM users WHERE id = $1', 
            [req.userId]
        );
        
        const user = userResult.rows[0];
        
        res.render('suppliers/list', { user: user });
    } catch (error) {
        console.error('Error fetching user data:', error);
        res.render('suppliers/list', { user: null });
    }
});

// Sales routes (protected)
app.get('/sales', authenticate, async (req, res) => {
    try {
        // Fetch user data
        const db = require('./config/db');
        const userResult = await db.query(
            'SELECT owner_name, email, role FROM users WHERE id = $1', 
            [req.userId]
        );
        
        const user = userResult.rows[0];
        
        res.render('sales/list', { user: user });
    } catch (error) {
        console.error('Error fetching user data:', error);
        res.render('sales/list', { user: null });
    }
});

// Purchases routes (protected)
app.get('/purchases', authenticate, async (req, res) => {
    try {
        // Fetch user data
        const db = require('./config/db');
        const userResult = await db.query(
            'SELECT owner_name, email, role FROM users WHERE id = $1', 
            [req.userId]
        );
        
        const user = userResult.rows[0];
        
        res.render('purchases/list', { user: user });
    } catch (error) {
        console.error('Error fetching user data:', error);
        res.render('purchases/list', { user: null });
    }
});

// Expenses routes (protected)
app.get('/expenses', authenticate, async (req, res) => {
    try {
        // Fetch user data
        const db = require('./config/db');
        const userResult = await db.query(
            'SELECT owner_name, email, role FROM users WHERE id = $1', 
            [req.userId]
        );
        
        const user = userResult.rows[0];
        
        res.render('expenses/list', { user: user });
    } catch (error) {
        console.error('Error fetching user data:', error);
        res.render('expenses/list', { user: null });
    }
});

// Reports routes (protected)
app.get('/reports', authenticate, async (req, res) => {
    try {
        // Fetch user data
        const db = require('./config/db');
        const userResult = await db.query(
            'SELECT owner_name, email, role FROM users WHERE id = $1', 
            [req.userId]
        );
        
        const user = userResult.rows[0];
        
        res.render('reports/list', { user: user });
    } catch (error) {
        console.error('Error fetching user data:', error);
        res.render('reports/list', { user: null });
    }
});

// Settings routes (protected)
app.get('/settings', authenticate, async (req, res) => {
    try {
        // Fetch user data
        const db = require('./config/db');
        const userResult = await db.query(
            'SELECT owner_name, email, role FROM users WHERE id = $1', 
            [req.userId]
        );
        
        const user = userResult.rows[0];
        
        res.render('settings/list', { user: user });
    } catch (error) {
        console.error('Error fetching user data:', error);
        res.render('settings/list', { user: null });
    }
});

// POS routes (protected)
app.get('/pos', authenticate, (req, res) => {
    res.render('pos/index');
});

// Profile routes (protected)
const profileController = require('./controllers/profileController');
app.get('/profile', authenticate, profileController.getProfile);
app.post('/profile/update', authenticate, profileController.updateProfile);
app.post('/profile/change-password', authenticate, profileController.changePassword);

// Health check endpoint
app.get('/health', async (req, res) => {
    try {
        // Test database connection
        const db = require('./config/db');
        await db.query('SELECT NOW()');
        
        res.status(200).json({ 
            status: 'OK', 
            timestamp: new Date().toISOString(),
            database: 'connected'
        });
    } catch (err) {
        console.error('Health check failed:', err.message);
        res.status(500).json({ 
            status: 'ERROR', 
            timestamp: new Date().toISOString(),
            database: 'disconnected',
            error: err.message
        });
    }
});

// Initialize database on startup
async function initializeApp() {
    try {
        console.log('🚀 Initializing application...');
        
        // Run database initialization
        console.log('💾 Initializing database...');
        const { execSync } = require('child_process');
        try {
            const result = execSync('node scripts/init-db.js', { stdio: 'inherit' });
            console.log('✅ Database initialization completed');
        } catch (initErr) {
            console.error('❌ Database initialization failed:', initErr.message);
            // Continue anyway as tables might already exist
        }
        
        // Test database connection
        const db = require('./config/db');
        await db.query('SELECT NOW()');
        console.log('✅ Database connection established');
        
        // Start server
        app.listen(PORT, () => {
            console.log(`🎉 Server running on port ${PORT}`);
            console.log(`🔗 Access application at http://localhost:${PORT}`);
        });
    } catch (err) {
        console.error('❌ Failed to initialize application:', err.message);
        console.error('Error code:', err.code);
        
        // Provide specific troubleshooting advice
        if (err.code === 'ECONNREFUSED') {
            console.error('🔧 Connection refused. Check if the database server is running.');
        } else if (err.code === 'ENOTFOUND') {
            console.error('🔧 Host not found. Check DB_HOST configuration.');
        } else if (err.code === '28P01') {
            console.error('🔧 Authentication failed. Check DB_USER and DB_PASSWORD.');
        } else if (err.code === '3D000') {
            console.error('🔧 Database does not exist. Check DB_NAME configuration.');
        }
        
        process.exit(1);
    }
}

// Initialize the application
initializeApp();