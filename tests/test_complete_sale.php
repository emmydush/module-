<?php
require_once __DIR__ . "/../config/database.php";

$database = new Database();
$conn = $database->getConnection();
if (!$conn) { echo "Database connection failed\n"; exit(1); }

// Helper HTTP functions
function http_post($url, $data, $cookieFile) {
    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
    curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
    curl_setopt($ch, CURLOPT_COOKIEJAR, $cookieFile);
    curl_setopt($ch, CURLOPT_COOKIEFILE, $cookieFile);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, false);
    $res = curl_exec($ch);
    $err = curl_error($ch);
    curl_close($ch);
    if ($err) { echo "Curl error: $err\n"; return false; }
    return $res;
}

function http_get($url, $cookieFile) {
    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_COOKIEFILE, $cookieFile);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, false);
    $res = curl_exec($ch);
    $err = curl_error($ch);
    curl_close($ch);
    if ($err) { echo "Curl error: $err\n"; return false; }
    return $res;
}

$baseUrl = 'http://localhost:8000';
$cookieFile = tempnam(sys_get_temp_dir(), 'cookie');

// Use the first available product for the sale
$prodStmt = $conn->query("SELECT id, quantity FROM products LIMIT 1");
$product = $prodStmt->fetch(PDO::FETCH_ASSOC);
if (!$product) { echo "No products available to test\n"; exit(1); }

$originalQty = intval($product['quantity']);

// Login as default admin (created by init_db)
$loginResp = http_post($baseUrl . '/api/auth/login.php', ['username' => 'admin', 'password' => 'admin123'], $cookieFile);
$json = json_decode($loginResp, true);
if (!$json || !isset($json['success']) || !$json['success']) {
    echo "Login failed: $loginResp\n";
    unlink($cookieFile);
    exit(1);
}

// Build sale data
$saleData = [
    'customer_id' => null,
    'subtotal' => 0,
    'total' => 0,
    'payment_method' => 'cash',
    'items' => [
        [
            'product_id' => intval($product['id']),
            'product_name' => 'Test Item',
            'quantity' => 1,
            'unit_price' => 1.00,
            'total' => 1.00
        ]
    ]
];
// set totals
$saleData['subtotal'] = 1.00;
$saleData['total'] = 1.00;

$response = http_post($baseUrl . '/api/sales.php', $saleData, $cookieFile);
if ($response === false) { echo "Sale request failed\n"; unlink($cookieFile); exit(1); }

$resJson = json_decode($response, true);
print_r($resJson);

if (isset($resJson['success']) && $resJson['success']) {
    echo "Sale created successfully. Invoice: " . ($resJson['invoice_number'] ?? '') . "\n";
    // Verify product quantity decreased by 1
    $checkStmt = $conn->prepare('SELECT quantity FROM products WHERE id = :id');
    $checkStmt->execute([':id' => $product['id']]);
    $newQty = intval($checkStmt->fetchColumn());
    echo "Product quantity: before=$originalQty after=$newQty\n";
    if ($newQty === $originalQty - 1) echo "PASS: stock decremented\n"; else echo "FAIL: stock not decremented\n";
} else {
    echo "Sale failed: " . ($resJson['error'] ?? $response) . "\n";
}

unlink($cookieFile);

// Test insufficient stock handling
$cookieFile2 = tempnam(sys_get_temp_dir(), 'cookie2');
$loginResp2 = http_post($baseUrl . '/api/auth/login.php', ['username' => 'admin', 'password' => 'admin123'], $cookieFile2);
$json2 = json_decode($loginResp2, true);
if (!$json2 || !isset($json2['success']) || !$json2['success']) {
    echo "Login for insufficient stock test failed\n";
    unlink($cookieFile2);
    exit(1);
}

$checkStmt = $conn->prepare('SELECT quantity FROM products WHERE id = :id');
$checkStmt->execute([':id' => $product['id']]);
$currentQty = intval($checkStmt->fetchColumn());

$bigSale = [
    'customer_id' => null,
    'subtotal' => 0,
    'total' => 0,
    'payment_method' => 'cash',
    'items' => [
        [ 'product_id' => intval($product['id']), 'product_name' => 'Big Buy', 'quantity' => $currentQty + 1000, 'unit_price' => 1.00, 'total' => ($currentQty + 1000) * 1.00 ]
    ]
];
$bigSale['subtotal'] = $bigSale['items'][0]['total'];
$bigSale['total'] = $bigSale['subtotal'];

$bigResp = http_post($baseUrl . '/api/sales.php', $bigSale, $cookieFile2);
$bigJson = json_decode($bigResp, true);
print_r($bigJson);
if (isset($bigJson['success']) && $bigJson['success']) {
    echo "FAIL: Oversized sale succeeded unexpectedly\n";
} else {
    echo "PASS: Oversized sale was rejected: " . ($bigJson['error'] ?? 'no error message') . "\n";
}

unlink($cookieFile2);

?>