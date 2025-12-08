const db = require('./config/db');
const TenantDb = require('./utils/tenantDb');

async function seedDatabase() {
    try {
        // Assuming we're using business_id = 1 for testing
        const businessId = 1;
        
        // Insert sample categories
        console.log('Inserting sample categories...');
        const categories = ['Electronics', 'Clothing', 'Groceries', 'Furniture', 'Books'];
        for (const category of categories) {
            await TenantDb.insertWithTenant(businessId, 
                'INSERT INTO categories (name) VALUES ($1)', 
                [category]
            );
        }
        
        // Insert sample units
        console.log('Inserting sample units...');
        const units = ['pcs', 'kg', 'g', 'lb', 'oz', 'ml', 'l', 'box', 'pack'];
        for (const unit of units) {
            await TenantDb.insertWithTenant(businessId, 
                'INSERT INTO units (name) VALUES ($1)', 
                [unit]
            );
        }
        
        // Insert sample products
        console.log('Inserting sample products...');
        const products = [
            { name: 'Wireless Headphones', category_id: 1, unit_id: 1, price: 99.99, stock: 50 },
            { name: 'Smartphone', category_id: 1, unit_id: 1, price: 699.99, stock: 25 },
            { name: 'T-Shirt', category_id: 2, unit_id: 1, price: 19.99, stock: 100 },
            { name: 'Jeans', category_id: 2, unit_id: 1, price: 49.99, stock: 75 },
            { name: 'Apples', category_id: 3, unit_id: 2, price: 2.99, stock: 200 },
            { name: 'Office Chair', category_id: 4, unit_id: 1, price: 199.99, stock: 15 },
            { name: 'Programming Book', category_id: 5, unit_id: 1, price: 39.99, stock: 30 }
        ];
        
        for (const product of products) {
            await TenantDb.insertWithTenant(businessId, 
                'INSERT INTO products (name, category_id, unit_id, price, stock) VALUES ($1, $2, $3, $4, $5)', 
                [product.name, product.category_id, product.unit_id, product.price, product.stock]
            );
        }
        
        // Insert sample customers
        console.log('Inserting sample customers...');
        const customers = [
            { name: 'John Smith', email: 'john@example.com', phone: '555-1234' },
            { name: 'Jane Doe', email: 'jane@example.com', phone: '555-5678' },
            { name: 'Bob Johnson', email: 'bob@example.com', phone: '555-9012' }
        ];
        
        for (const customer of customers) {
            await TenantDb.insertWithTenant(businessId, 
                'INSERT INTO customers (name, email, phone) VALUES ($1, $2, $3)', 
                [customer.name, customer.email, customer.phone]
            );
        }
        
        // Insert sample sales
        console.log('Inserting sample sales...');
        const sales = [
            { customer_id: 1, total_amount: 119.98, discount: 0, tax: 9.98, grand_total: 129.96, payment_method: 'Credit Card' },
            { customer_id: 2, total_amount: 749.98, discount: 0, tax: 62.48, grand_total: 812.46, payment_method: 'Cash' },
            { customer_id: 3, total_amount: 69.97, discount: 5, tax: 5.83, grand_total: 70.80, payment_method: 'Debit Card' }
        ];
        
        for (const sale of sales) {
            await TenantDb.insertWithTenant(businessId, 
                'INSERT INTO sales (customer_id, total_amount, discount, tax, grand_total, payment_method) VALUES ($1, $2, $3, $4, $5, $6)', 
                [sale.customer_id, sale.total_amount, sale.discount, sale.tax, sale.grand_total, sale.payment_method]
            );
        }
        
        console.log('Database seeding completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
}

seedDatabase();