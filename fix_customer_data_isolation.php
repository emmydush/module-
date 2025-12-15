<?php
require_once 'config/database.php';

$db = new Database();
$conn = $db->getConnection();

if ($conn) {
    // Update customers with NULL organization_id to organization_id = 1
    $stmt = $conn->prepare('UPDATE customers SET organization_id = 1 WHERE organization_id IS NULL');
    $rowCount = $stmt->execute();
    
    echo "Fixed " . $stmt->rowCount() . " customers by setting organization_id to 1\n";
    
    // Also set created_by for customers that don't have it
    $stmt = $conn->prepare('UPDATE customers SET created_by = 1 WHERE created_by IS NULL');
    $stmt->execute();
    
    echo "Fixed " . $stmt->rowCount() . " customers by setting created_by to 1\n";
    
    echo "Data isolation issue has been fixed!\n";
} else {
    echo "Database connection failed\n";
}
?>