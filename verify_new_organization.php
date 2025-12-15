<?php
require_once 'config/database.php';

$db = new Database();
$conn = $db->getConnection();

if ($conn) {
    echo "Database connection successful\n";
    
    try {
        // Check all organizations
        $stmt = $conn->prepare("SELECT * FROM organizations ORDER BY id");
        $stmt->execute();
        $orgs = $stmt->fetchAll();
        
        echo "All organizations:\n";
        foreach ($orgs as $org) {
            echo "- ID: " . $org['id'] . ", Name: " . $org['name'] . ", Slug: " . $org['slug'] . "\n";
        }
        
        echo "\n";
        
        // Check all users and their organizations
        $stmt = $conn->prepare("SELECT u.*, o.name as org_name FROM users u LEFT JOIN organizations o ON u.organization_id = o.id ORDER BY u.id");
        $stmt->execute();
        $users = $stmt->fetchAll();
        
        echo "All users and their organizations:\n";
        foreach ($users as $user) {
            echo "- ID: " . $user['id'] . ", Username: " . $user['username'] . ", Role: " . $user['role'] . ", Organization: " . ($user['org_name'] ?? 'None') . " (ID: " . ($user['organization_id'] ?? 'NULL') . ")\n";
        }
        
    } catch (PDOException $e) {
        echo "Query error: " . $e->getMessage() . "\n";
    }
} else {
    echo "Database connection failed\n";
}
?>