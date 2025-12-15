<?php
// Destroy any existing session first
session_destroy();

// Start a fresh session
session_start();

// Set up proper session data
$_SESSION['user_id'] = 1;
$_SESSION['organization_id'] = 1;
$_SESSION['username'] = 'testuser';
$_SESSION['full_name'] = 'Test User';
$_SESSION['role'] = 'admin';
$_SESSION['email'] = 'test@example.com';
$_SESSION['organization_name'] = 'Test Organization';

echo "Session data set:\n";
echo "User ID: " . $_SESSION['user_id'] . "\n";
echo "Organization ID: " . $_SESSION['organization_id'] . "\n";

// Test the check-session endpoint
echo "\n--- Testing check-session ---\n";
ob_start();
require_once 'api/auth/check-session.php';
$response = ob_get_clean();
echo "Check session response: " . $response . "\n";

// Test the dashboard endpoint
echo "\n--- Testing dashboard ---\n";
ob_start();
// Mock the REQUEST_METHOD
$_SERVER['REQUEST_METHOD'] = 'GET';
require_once 'api/dashboard.php';
$response = ob_get_clean();
echo "Dashboard response: " . $response . "\n";

// Test the reports endpoint
echo "\n--- Testing reports ---\n";
ob_start();
$_GET['type'] = 'summary';
require_once 'api/reports.php';
$response = ob_get_clean();
echo "Reports response: " . $response . "\n";
?>