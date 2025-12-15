<?php
// Final test to verify signup functionality
echo "=== Signup Functionality Test ===\n\n";

// Test 1: Check if all required files exist
$required_files = [
    'signup.php',
    'api/auth/signup.php',
    'public/js/auth.js',
    'config/database.php'
];

echo "1. Checking required files:\n";
$all_files_exist = true;
foreach ($required_files as $file) {
    $full_path = "c:\\xampp\\htdocs\\Inventory-Flow\\" . $file;
    if (file_exists($full_path)) {
        echo "   ✓ $file exists\n";
    } else {
        echo "   ✗ $file missing\n";
        $all_files_exist = false;
    }
}

if (!$all_files_exist) {
    echo "   ERROR: Some required files are missing!\n";
    exit(1);
}

echo "\n2. Testing database connection:\n";
require_once 'config/database.php';

$database = new Database();
$conn = $database->getConnection();

if ($conn) {
    echo "   ✓ Database connection successful\n";
} else {
    echo "   ✗ Database connection failed\n";
    exit(1);
}

echo "\n3. Testing API endpoint directly:\n";
// Create test data
$test_data = [
    'full_name' => 'End-to-End Test User',
    'username' => 'e2etestuser_' . time(),
    'email' => 'e2etest_' . time() . '@example.com',
    'password' => 'password123'
];

// Simulate API call
$context = stream_context_create([
    'http' => [
        'method' => 'POST',
        'header' => "Content-Type: application/json\r\n",
        'content' => json_encode($test_data)
    ]
]);

$response = file_get_contents('http://localhost:8000/api/auth/signup.php', false, $context);
$result = json_decode($response, true);

if ($result && isset($result['success']) && $result['success']) {
    echo "   ✓ API endpoint working correctly\n";
    echo "   ✓ User created: " . $result['user']['username'] . "\n";
} else {
    echo "   ✗ API endpoint failed\n";
    echo "   Response: " . $response . "\n";
    exit(1);
}

echo "\n4. Verifying user in database:\n";
$stmt = $conn->prepare("SELECT * FROM users WHERE username = :username");
$stmt->execute(['username' => $test_data['username']]);
$user = $stmt->fetch();

if ($user) {
    echo "   ✓ User found in database\n";
    echo "   ✓ User ID: " . $user['id'] . "\n";
} else {
    echo "   ✗ User not found in database\n";
    exit(1);
}

echo "\n=== All tests passed! Signup functionality is working correctly ===\n";
?>