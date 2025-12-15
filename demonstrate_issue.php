<?php
require_once 'config/database.php';

echo "=== Demonstrating Why Data Reappears ===\n\n";

try {
    $database = new Database();
    $conn = $database->getConnection();
    
    if (!$conn) {
        echo "Database connection failed\n";
        exit;
    }
    
    // First, let's make sure database is empty
    echo "1. Resetting database to ensure it's empty...\n";
    $tables = [
        'activity_logs', 'audit_logs', 'credit_payments', 'credit_sales', 
        'sale_items', 'sales', 'purchase_items', 'purchases', 'stock_transactions',
        'products', 'categories', 'suppliers', 'customers', 'user_sessions',
        'user_permissions', 'individual_permissions', 'settings', 'users',
        'departments', 'organizations'
    ];
    
    // Disable foreign key checks temporarily
    $conn->exec("SET FOREIGN_KEY_CHECKS = 0");
    
    // Truncate each table
    foreach ($tables as $table) {
        $conn->exec("TRUNCATE TABLE `$table`");
    }
    
    // Re-enable foreign key checks
    $conn->exec("SET FOREIGN_KEY_CHECKS = 1");
    
    echo "   Database reset completed.\n\n";
    
    // Check that database is empty
    echo "2. Confirming database is empty:\n";
    $totalCount = 0;
    foreach ($tables as $table) {
        $count = $conn->query("SELECT COUNT(*) FROM `$table`")->fetchColumn();
        $totalCount += $count;
        if ($count > 0) {
            echo "   $table: $count records\n";
        }
    }
    echo "   Total records: $totalCount\n";
    
    if ($totalCount == 0) {
        echo "   ✅ Database is completely empty\n\n";
    }
    
    // Now demonstrate what happens when init_db.php is executed (simulating app load)
    echo "3. Simulating what happens when the application loads (calling init_db.php):\n";
    echo "   This is equivalent to what happens when you access the web interface.\n\n";
    
    // Capture the output of init_db.php
    ob_start();
    include 'config/init_db.php';
    $initOutput = ob_get_clean();
    
    // Filter out the JSON response part
    $lines = explode("\n", $initOutput);
    foreach ($lines as $line) {
        if (strpos($line, '{"success":true') === false && trim($line) !== '') {
            echo "   $line\n";
        }
    }
    
    // Check data counts after initialization
    echo "\n4. Data counts after initialization:\n";
    $totalCount = 0;
    foreach ($tables as $table) {
        $count = $conn->query("SELECT COUNT(*) FROM `$table`")->fetchColumn();
        $totalCount += $count;
        if ($count > 0) {
            echo "   $table: $count records\n";
        }
    }
    echo "   Total records: $totalCount\n\n";
    
    echo "=== EXPLANATION ===\n";
    echo "The data reappears because:\n";
    echo "1. When you access the web application, it automatically calls initDatabase()\n";
    echo "2. initDatabase() fetches /config/init_db.php\n";
    echo "3. init_db.php not only creates tables but also INSERTS default data if tables are empty\n";
    echo "4. This is why data comes back after you delete it and then access the application\n\n";
    echo "To prevent this behavior, you would need to modify either:\n";
    echo "- The init_db.php script to not insert default data\n";
    echo "- The JavaScript initDatabase() function to not call init_db.php\n";
    echo "- Or create a separate reset mechanism that prevents re-initialization\n";
    
} catch(PDOException $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
?>