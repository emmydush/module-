<?php
// Clean test for reports API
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
$_GET['type'] = 'summary';

// Capture output
ob_start();

// Include the reports API
require_once 'api/reports.php';

$output = ob_get_clean();
echo $output;
?>