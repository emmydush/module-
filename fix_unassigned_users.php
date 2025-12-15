<?php
require_once 'config/database.php';

$db = new Database();
$conn = $db->getConnection();

if ($conn) {
    echo "Database connection successful\n";
    
    try {
        // Check for users without organization_id
        $stmt = $conn->prepare("SELECT * FROM users WHERE organization_id IS NULL");
        $stmt->execute();
        $unassignedUsers = $stmt->fetchAll();
        
        if (count($unassignedUsers) > 0) {
            echo "Found " . count($unassignedUsers) . " users without organization assignment:\n";
            
            // Get the default organization
            $stmt = $conn->prepare("SELECT id FROM organizations WHERE slug = 'default-org' LIMIT 1");
            $stmt->execute();
            $defaultOrg = $stmt->fetch();
            
            if ($defaultOrg) {
                $defaultOrgId = $defaultOrg['id'];
                echo "Using default organization ID: " . $defaultOrgId . "\n";
                
                // Assign all unassigned users to the default organization
                foreach ($unassignedUsers as $user) {
                    $updateStmt = $conn->prepare("UPDATE users SET organization_id = :orgId WHERE id = :userId");
                    $result = $updateStmt->execute([
                        'orgId' => $defaultOrgId,
                        'userId' => $user['id']
                    ]);
                    
                    if ($result) {
                        echo "Assigned user '" . $user['username'] . "' (ID: " . $user['id'] . ") to organization ID: " . $defaultOrgId . "\n";
                    } else {
                        echo "Failed to assign user '" . $user['username'] . "' (ID: " . $user['id'] . ")\n";
                    }
                }
            } else {
                echo "Default organization not found.\n";
            }
        } else {
            echo "All users are already assigned to organizations.\n";
        }
        
        echo "\nFinal verification:\n";
        // Final verification
        $stmt = $conn->prepare("SELECT u.*, o.name as org_name FROM users u LEFT JOIN organizations o ON u.organization_id = o.id ORDER BY u.id");
        $stmt->execute();
        $users = $stmt->fetchAll();
        
        echo "All users and their organization associations:\n";
        foreach ($users as $user) {
            echo "- ID: " . $user['id'] . ", Username: " . $user['username'] . ", Role: " . $user['role'] . ", Organization: " . ($user['org_name'] ?? 'None') . " (ID: " . ($user['organization_id'] ?? 'NULL') . ")\n";
        }
        
        // Check for any remaining unassigned users
        $stmt = $conn->prepare("SELECT COUNT(*) FROM users WHERE organization_id IS NULL");
        $stmt->execute();
        $remainingUnassigned = $stmt->fetchColumn();
        echo "\nRemaining unassigned users: " . $remainingUnassigned . "\n";
        
    } catch (PDOException $e) {
        echo "Query error: " . $e->getMessage() . "\n";
    }
} else {
    echo "Database connection failed\n";
}
?>