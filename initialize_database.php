<?php
require_once 'config/database.php';

try {
    $database = new Database();
    $conn = $database->getConnection();
    
    if (!$conn) {
        echo "Database connection failed\n";
        exit;
    }
    
    echo "Setting up default organization and admin user...\n";
    
    // Create a default organization if it doesn't exist
    $stmt = $conn->prepare("SELECT id FROM organizations WHERE name = 'Default Organization'");
    $stmt->execute();
    $org = $stmt->fetch();
    
    if ($org) {
        $orgId = $org['id'];
        echo "Using existing organization with ID: $orgId\n";
    } else {
        $stmt = $conn->prepare("
            INSERT INTO organizations (name, slug, description) VALUES 
            ('Default Organization', 'default-org', 'Default organization for the system')
        ");
        $stmt->execute();
        $orgId = $conn->lastInsertId();
        echo "Created default organization with ID: $orgId\n";
    }
    
    // Create a default admin user (password will be 'admin123') if it doesn't exist
    $stmt = $conn->prepare("SELECT id FROM users WHERE username = 'admin' AND organization_id = :orgId");
    $stmt->execute([':orgId' => $orgId]);
    $user = $stmt->fetch();
    
    if ($user) {
        echo "Admin user already exists with ID: " . $user['id'] . "\n";
    } else {
        $passwordHash = password_hash('admin123', PASSWORD_DEFAULT);
        $stmt = $conn->prepare("
            INSERT INTO users (username, email, password_hash, full_name, role, organization_id, status) VALUES 
            ('admin', 'admin@example.com', :password, 'Administrator', 'admin', :orgId, 'active')
        ");
        $stmt->execute([':password' => $passwordHash, ':orgId' => $orgId]);
        $userId = $conn->lastInsertId();
        echo "Created admin user with ID: $userId\n";
        echo "Admin login credentials:\n";
        echo "  Username: admin\n";
        echo "  Password: admin123\n";
    }
    
    // Settings module removed: default settings insertion skipped
    echo "Database initialization completed successfully!\n";
    echo "You can now start using the application.\n";
    echo "Navigate to http://localhost:8000 and log in with the admin credentials above.\n";
    
} catch(PDOException $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
?>