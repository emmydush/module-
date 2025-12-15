<?php
require_once 'config/database.php';

$db = new Database();
$conn = $db->getConnection();

if ($conn) {
    echo "Database connection successful\n";
    
    try {
        // Get all organizations
        $stmt = $conn->prepare("SELECT id, name FROM organizations ORDER BY id");
        $stmt->execute();
        $organizations = $stmt->fetchAll();
        
        $addedCount = 0;
        $updatedCount = 0;
        
        // Ensure all organizations have currency settings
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
                    $updatedCount++;
                } else {
                    echo "Organization " . $org['name'] . " (ID: " . $org['id'] . ") already has FRW currency symbol\n";
                }
            } else {
                // Add missing currency symbol setting
                $insertStmt = $conn->prepare("INSERT INTO settings (setting_key, setting_value, setting_type, organization_id) VALUES ('currency_symbol', 'FRW', 'text', :orgId)");
                $insertStmt->execute(['orgId' => $org['id']]);
                echo "Added currency symbol setting for organization: " . $org['name'] . " (ID: " . $org['id'] . ")\n";
                $addedCount++;
            }
        }
        
        echo "\nSummary:\n";
        echo "- Added: $addedCount currency settings\n";
        echo "- Updated: $updatedCount currency settings\n";
        
        echo "\nVerification:\n";
        // Verify the updates
        $stmt = $conn->prepare("SELECT o.id, o.name, s.setting_key, s.setting_value 
                               FROM organizations o 
                               LEFT JOIN settings s ON o.id = s.organization_id 
                               WHERE s.setting_key = 'currency_symbol' 
                               ORDER BY o.id");
        $stmt->execute();
        $settings = $stmt->fetchAll();
        
        echo "Currency settings by organization:\n";
        foreach ($settings as $setting) {
            echo "- Organization: " . $setting['name'] . " (ID: " . $setting['id'] . ") - Currency Symbol: " . $setting['setting_value'] . "\n";
        }
        
        echo "\nAll currency symbols are now set to FRW!\n";
        
    } catch (PDOException $e) {
        echo "Query error: " . $e->getMessage() . "\n";
    }
} else {
    echo "Database connection failed\n";
}
?>