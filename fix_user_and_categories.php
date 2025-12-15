<?php
require_once 'config/database.php';

$db = new Database();
$conn = $db->getConnection();

if ($conn) {
    echo "Database connection successful\n";
    
    try {
        // Get the default organization ID
        $stmt = $conn->prepare("SELECT id FROM organizations WHERE slug = 'default-org' LIMIT 1");
        $stmt->execute();
        $org = $stmt->fetch();
        
        if ($org) {
            $defaultOrgId = $org['id'];
            echo "Default organization ID: " . $defaultOrgId . "\n";
            
            // Update user "dush" to be part of the default organization
            $stmt = $conn->prepare("UPDATE users SET organization_id = :orgId WHERE username = 'dush'");
            $stmt->execute([':orgId' => $defaultOrgId]);
            echo "Updated user 'dush' to organization ID: " . $defaultOrgId . "\n";
            
            // Update existing categories to be part of the default organization
            $stmt = $conn->prepare("UPDATE categories SET organization_id = :orgId WHERE organization_id IS NULL");
            $stmt->execute([':orgId' => $defaultOrgId]);
            $updatedCategories = $stmt->rowCount();
            echo "Updated " . $updatedCategories . " categories to organization ID: " . $defaultOrgId . "\n";
            
            echo "\nVerification:\n";
            
            // Verify user organization
            $stmt = $conn->prepare("SELECT u.*, o.name as org_name FROM users u LEFT JOIN organizations o ON u.organization_id = o.id WHERE u.username = 'dush'");
            $stmt->execute();
            $user = $stmt->fetch();
            if ($user) {
                echo "User 'dush' is now in organization: " . ($user['org_name'] ?? 'Unknown') . " (ID: " . ($user['organization_id'] ?? 'NULL') . ")\n";
            }
            
            // Verify categories
            $stmt = $conn->prepare("SELECT COUNT(*) FROM categories WHERE organization_id = :orgId");
            $stmt->execute([':orgId' => $defaultOrgId]);
            $categoryCount = $stmt->fetchColumn();
            echo "Categories in organization: " . $categoryCount . "\n";
            
        } else {
            echo "Default organization not found!\n";
        }
        
    } catch (PDOException $e) {
        echo "Query error: " . $e->getMessage() . "\n";
    }
} else {
    echo "Database connection failed\n";
}
?>