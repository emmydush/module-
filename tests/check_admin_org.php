<?php
require_once __DIR__ . "/../config/database.php";

$database = new Database();
$conn = $database->getConnection();

if (!$conn) {
    echo "Database connection failed\n";
    exit(1);
}

$stmt = $conn->prepare("SELECT id, username, organization_id FROM users WHERE username = 'admin' LIMIT 1");
$stmt->execute();
$admin = $stmt->fetch();

if (!$admin) {
    echo "Admin user not found\n";
    exit(1);
}

echo "Admin user: {$admin['username']}, org_id: ";
if ($admin['organization_id'] === null) {
    echo "NULL\n";
    echo "Suggestion: run php verify_and_fix_multitenancy.php to assign default org for legacy NULLs.\n";
    exit(1);
} else {
    echo "{$admin['organization_id']}\n";
}

echo "Check completed.\n";
