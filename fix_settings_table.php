<?php
require_once 'config/database.php';

$db = new Database();
$conn = $db->getConnection();

if ($conn) {
    echo "Database connection successful\n";
    
    try {
        // First, let's check what constraints exist
        $stmt = $conn->prepare("SHOW CREATE TABLE settings");
        $stmt->execute();
        $tableInfo = $stmt->fetchAll(PDO::FETCH_NUM);
        echo "Current table structure:\n";
        echo $tableInfo[0][1] . "\n\n";
        
        // Remove the incorrect unique constraint on setting_key only
        echo "Removing incorrect unique constraint...\n";
        $conn->exec("ALTER TABLE settings DROP INDEX setting_key");
        
        // Add the correct composite unique constraint (setting_key + organization_id)
        echo "Adding correct composite unique constraint...\n";
        $conn->exec("ALTER TABLE settings ADD UNIQUE KEY unique_setting_per_org (setting_key, organization_id)");
        
        echo "Successfully fixed settings table structure!\n\n";
        
        // Verify the new structure
        $stmt = $conn->prepare("SHOW CREATE TABLE settings");
        $stmt->execute();
        $tableInfo = $stmt->fetchAll(PDO::FETCH_NUM);
        echo "New table structure:\n";
        echo $tableInfo[0][1] . "\n\n";
        
        // Now we can properly set currency symbols for each organization
        echo "Setting currency symbols for all organizations...\n";
        
        // Get all organizations
        $stmt = $conn->prepare("SELECT id, name FROM organizations ORDER BY id");
        $stmt->execute();
        $organizations = $stmt->fetchAll();
        
        foreach ($organizations as $org) {
            // Check if this organization already has a currency symbol setting
            $checkStmt = $conn->prepare("SELECT id, setting_value FROM settings WHERE organization_id = :orgId AND setting_key = 'currency_symbol'");
            $checkStmt->execute(['orgId' => $org['id']]);
            $existingSetting = $checkStmt->fetch();
            
            if ($existingSetting) {
                // Update existing setting if it's not FRW
                if ($existingSetting['setting_value'] !== 'FRW') {
                    $updateStmt = $conn->prepare("UPDATE settings SET setting_value = 'FRW' WHERE id = :id");
                    $updateStmt->execute(['id' => $existingSetting['id']]);
                    echo "Updated currency symbol for organization: " . $org['name'] . " (ID: " . $org['id'] . ") from '" . $existingSetting['setting_value'] . "' to 'FRW'\n";
                } else {
                    echo "Organization " . $org['name'] . " (ID: " . $org['id'] . ") already has FRW currency symbol\n";
                }
            } else {
                // Add missing currency symbol setting
                $insertStmt = $conn->prepare("INSERT INTO settings (setting_key, setting_value, setting_type, organization_id) VALUES ('currency_symbol', 'FRW', 'text', :orgId)");
                $insertStmt->execute(['orgId' => $org['id']]);
                echo "Added currency symbol setting for organization: " . $org['name'] . " (ID: " . $org['id'] . ")\n";
            }
        }
        
        echo "\nAll currency symbols are now properly set to FRW for each organization!\n";
        
    } catch (PDOException $e) {
        echo "Query error: " . $e->getMessage() . "\n";
    }
} else {
    echo "Database connection failed\n";
}
?>