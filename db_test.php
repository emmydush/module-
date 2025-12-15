<?php
require_once 'config/database.php';

$db = new Database();
$conn = $db->getConnection();

if ($conn) {
    echo "Database connection successful\n";
    
    // Test if required tables exist
    try {
        $stmt = $conn->prepare("SHOW TABLES LIKE 'products'");
        $stmt->execute();
        $result = $stmt->fetchAll();
        
        if (count($result) > 0) {
            echo "Products table exists\n";
        } else {
            echo "Products table does not exist\n";
        }
        
        // Test dashboard query
        $stmt = $conn->prepare("SELECT COUNT(*) FROM products");
        $stmt->execute();
        $count = $stmt->fetchColumn();
        echo "Product count: " . $count . "\n";
        
    } catch (PDOException $e) {
        echo "Query error: " . $e->getMessage() . "\n";
    }
} else {
    echo "Database connection failed\n";
}
?>