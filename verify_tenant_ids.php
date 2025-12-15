<?php
require_once 'config/database.php';

$db = new Database();
$conn = $db->getConnection();

if ($conn) {
    echo "Database connection successful\n";
    
    try {
        // Check all users and their organization associations
        $stmt = $conn->prepare("SELECT u.*, o.name as org_name FROM users u LEFT JOIN organizations o ON u.organization_id = o.id ORDER BY u.id");
        $stmt->execute();
        $users = $stmt->fetchAll();
        
        echo "All users and their organization associations:\n";
        foreach ($users as $user) {
            $orgInfo = ($user['organization_id'] !== null) ? 
                ($user['org_name'] ?? 'Unknown Org') . " (ID: " . $user['organization_id'] . ")" : 
                "NO ORGANIZATION ASSIGNED";
            
            echo "- ID: " . $user['id'] . ", Username: " . $user['username'] . ", Role: " . $user['role'] . ", Organization: " . $orgInfo . "\n";
        }
        
        echo "\n";
        
        // Check for users without organization_id
        $stmt = $conn->prepare("SELECT COUNT(*) FROM users WHERE organization_id IS NULL");
        $stmt->execute();
        $unassignedCount = $stmt->fetchColumn();
        echo "Users without organization assignment: " . $unassignedCount . "\n";
        
        if ($unassignedCount > 0) {
            echo "WARNING: Found users without organization assignment!\n";
        } else {
            echo "All users are properly assigned to organizations.\n";
        }
        
        echo "\n";
        
        // Check all organizations
        $stmt = $conn->prepare("SELECT * FROM organizations");
        $stmt->execute();
        $orgs = $stmt->fetchAll();
        
        echo "All organizations:\n";
        foreach ($orgs as $org) {
            echo "- ID: " . $org['id'] . ", Name: " . $org['name'] . ", Slug: " . $org['slug'] . "\n";
        }
        
    } catch (PDOException $e) {
        echo "Query error: " . $e->getMessage() . "\n";
    }
} else {
    echo "Database connection failed\n";
}
?>