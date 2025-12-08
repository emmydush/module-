const TenantDb = require('../utils/tenantDb');

// Render products list page
exports.getProducts = async (req, res) => {
    try {
        console.log('Fetching products for business ID:', req.businessId);
        const query = `
            SELECT p.*, c.name as category_name, u.name as unit_name
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.id
            LEFT JOIN units u ON p.unit_id = u.id
            ORDER BY p.created_at DESC
        `;
        const result = await TenantDb.queryWithTenant(req.businessId, query);
        const products = result.rows;
        
        console.log('Products fetched successfully:', products.length);
        
        res.render('products/list', { 
            pageTitle: 'Products',
            products,
            user: req.user
        });
    } catch (err) {
        console.error('Error fetching products:', err);
        res.status(500).render('error', { 
            pageTitle: 'Error', 
            message: 'Failed to load products', 
            error: err 
        });
    }
};

// Render add product page
exports.getAddProduct = async (req, res) => {
    try {
        // Get categories and units for dropdowns (tenant-specific)
        const categoriesResult = await TenantDb.queryWithTenant(req.businessId, 'SELECT id, name FROM categories ORDER BY name');
        const unitsResult = await TenantDb.queryWithTenant(req.businessId, 'SELECT id, name FROM units ORDER BY name');
        
        const categories = categoriesResult.rows;
        const units = unitsResult.rows;
        
        res.render('products/add', { 
            pageTitle: 'Add Product',
            categories,
            units,
            errorMessage: null,
            oldInput: {}
        });
    } catch (err) {
        console.error(err);
        res.redirect('/products');
    }
};

// Handle add product form submission
exports.postAddProduct = async (req, res) => {
    const { name, categoryId, unitId, price, stock, barcode } = req.body;
    
    try {
        const query = `
            INSERT INTO products (business_id, name, category_id, unit_id, price, stock, barcode)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING id
        `;
        const values = [req.businessId, name, categoryId, unitId, price, stock, barcode];
        await TenantDb.insertWithTenant(req.businessId, query, values);
        
        // Redirect with success message
        req.flash('success', 'Product added successfully!');
        res.redirect('/products');
    } catch (err) {
        console.error(err);
        
        // Get categories and units for dropdowns
        const categoriesResult = await TenantDb.queryWithTenant(req.businessId, 'SELECT id, name FROM categories ORDER BY name');
        const unitsResult = await TenantDb.queryWithTenant(req.businessId, 'SELECT id, name FROM units ORDER BY name');
        
        const categories = categoriesResult.rows;
        const units = unitsResult.rows;
        
        res.status(422).render('products/add', {
            pageTitle: 'Add Product',
            categories,
            units,
            errorMessage: 'Failed to add product. Please try again.',
            oldInput: { name, categoryId, unitId, price, stock, barcode }
        });
    }
};

// Render edit product page
exports.getEditProduct = async (req, res) => {
    const productId = req.params.id;
    
    try {
        // Get product details (tenant-specific)
        const productResult = await TenantDb.queryWithTenant(req.businessId, 'SELECT * FROM products WHERE id = $1', [productId]);
        if (productResult.rows.length === 0) {
            return res.redirect('/products');
        }
        const product = productResult.rows[0];
        
        // Get categories and units for dropdowns (tenant-specific)
        const categoriesResult = await TenantDb.queryWithTenant(req.businessId, 'SELECT id, name FROM categories ORDER BY name');
        const unitsResult = await TenantDb.queryWithTenant(req.businessId, 'SELECT id, name FROM units ORDER BY name');
        
        const categories = categoriesResult.rows;
        const units = unitsResult.rows;
        
        res.render('products/edit', { 
            pageTitle: 'Edit Product',
            product,
            categories,
            units,
            errorMessage: null
        });
    } catch (err) {
        console.error(err);
        res.redirect('/products');
    }
};

// Handle edit product form submission
exports.postEditProduct = async (req, res) => {
    const productId = req.params.id;
    const { name, categoryId, unitId, price, stock, barcode } = req.body;
    
    try {
        const query = `
            UPDATE products 
            SET name = $1, category_id = $2, unit_id = $3, price = $4, stock = $5, barcode = $6
            WHERE id = $7 AND business_id = $8
        `;
        const values = [name, categoryId, unitId, price, stock, barcode, productId, req.businessId];
        await TenantDb.updateWithTenant(req.businessId, query, values);
        
        // Redirect with success message
        req.flash('success', 'Product updated successfully!');
        res.redirect('/products');
    } catch (err) {
        console.error(err);
        
        // Get product details
        const productResult = await TenantDb.queryWithTenant(req.businessId, 'SELECT * FROM products WHERE id = $1', [productId]);
        const product = productResult.rows[0];
        
        // Get categories and units for dropdowns
        const categoriesResult = await TenantDb.queryWithTenant(req.businessId, 'SELECT id, name FROM categories ORDER BY name');
        const unitsResult = await TenantDb.queryWithTenant(req.businessId, 'SELECT id, name FROM units ORDER BY name');
        
        const categories = categoriesResult.rows;
        const units = unitsResult.rows;
        
        res.status(422).render('products/edit', {
            pageTitle: 'Edit Product',
            product,
            categories,
            units,
            errorMessage: 'Failed to update product. Please try again.'
        });
    }
};

// Handle delete product
exports.deleteProduct = async (req, res) => {
    const productId = req.params.id;
    
    try {
        await TenantDb.deleteWithTenant(req.businessId, 'DELETE FROM products WHERE id = $1 AND business_id = $2', [productId, req.businessId]);
        req.flash('success', 'Product deleted successfully!');
        res.redirect('/products');
    } catch (err) {
        console.error(err);
        req.flash('error', 'Failed to delete product. Please try again.');
        res.redirect('/products');
    }
};