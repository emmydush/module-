<?php
require_once 'config/database.php';

try {
    $database = new Database();
    $conn = $database->getConnection();
    
    if (!$conn) {
        echo "Database connection failed\n";
        exit;
    }
    
    // List of tables to truncate (in proper order to respect foreign key constraints)
    $tables = [
        'activity_logs',
        'audit_logs',
        'credit_payments',
        'credit_sales',
        'sale_items',
        'sales',
        'purchase_items',
        'purchases',
        'stock_transactions',
        'products',
        'categories',
        'suppliers',
        'customers',
        'user_sessions',
        'user_permissions',
        'individual_permissions',
        'users',
        'departments',
        'organizations'
    ];
    
    echo "Starting database reset...\n";
    
    // Disable foreign key checks temporarily
    $conn->exec("SET FOREIGN_KEY_CHECKS = 0");
    
    // Truncate each table
    foreach ($tables as $table) {
        try {
            $conn->exec("TRUNCATE TABLE `$table`");
            echo "Cleared data from $table table\n";
        } catch (Exception $e) {
            echo "Warning: Could not clear $table - " . $e->getMessage() . "\n";
        }
    }
    
    // Re-enable foreign key checks
    $conn->exec("SET FOREIGN_KEY_CHECKS = 1");
    
    echo "Database reset completed successfully!\n";
    echo "You can now start using the application with a clean database.\n";
    
} catch(PDOException $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
?>