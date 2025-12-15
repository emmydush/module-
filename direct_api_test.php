<?php
// Direct API test
$data = [
    'full_name' => 'Direct API Test',
    'username' => 'directapitest',
    'email' => 'directapi@test.com',
    'password' => 'password123'
];

$context = stream_context_create([
    'http' => [
        'method' => 'POST',
        'header' => "Content-Type: application/json\r\n",
        'content' => json_encode($data)
    ]
]);

$response = file_get_contents('http://localhost:8000/api/auth/signup.php', false, $context);
echo "Response: " . $response . "\n";
?>