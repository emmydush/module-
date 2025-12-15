<?php
// Clean test for dashboard API
require_once 'config/database.php';

// Set up session properly
session_write_close();
session_destroy();
session_start();

$_SESSION['user_id'] = 1;
$_SESSION['organization_id'] = 1;
$_SESSION['username'] = 'testuser';
$_SESSION['full_name'] = 'Test User';
$_SESSION['role'] = 'admin';
$_SESSION['email'] = 'test@example.com';

// Mock request
$_SERVER['REQUEST_METHOD'] = 'GET';

// Capture output
ob_start();

// Include the dashboard API
require_once 'api/dashboard.php';

$output = ob_get_clean();
echo $output;
?>