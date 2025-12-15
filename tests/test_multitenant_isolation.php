<?php
require_once __DIR__ . "/../config/database.php";

$database = new Database();
$conn = $database->getConnection();

if (!$conn) {
    echo "Database connection failed\n";
    exit(1);
}

try {
    // Create two organizations
    $conn->beginTransaction();
    $orgStmt = $conn->prepare("INSERT INTO organizations (name, slug, description) VALUES (:name, :slug, :desc)");
    $orgStmt->execute([':name' => 'Tenant A', ':slug' => 'tenant-a', ':desc' => 'Org A']);
    $orgA = $conn->lastInsertId();
    $orgStmt->execute([':name' => 'Tenant B', ':slug' => 'tenant-b', ':desc' => 'Org B']);
    $orgB = $conn->lastInsertId();

    // Create two users
    $pwdA = password_hash('PasswordA123', PASSWORD_BCRYPT);
    $pwdB = password_hash('PasswordB123', PASSWORD_BCRYPT);

    $userStmt = $conn->prepare("INSERT INTO users (username, email, password_hash, full_name, role, status, organization_id) VALUES (:username, :email, :pwd, :full_name, :role, 'active', :org)");
    $userStmt->execute([':username' => 'userA', ':email' => 'usera@tenant.local', ':pwd' => $pwdA, ':full_name' => 'User A', ':role' => 'admin', ':org' => $orgA]);
    $userA = $conn->lastInsertId();
    $userStmt->execute([':username' => 'userB', ':email' => 'userb@tenant.local', ':pwd' => $pwdB, ':full_name' => 'User B', ':role' => 'admin', ':org' => $orgB]);
    $userB = $conn->lastInsertId();

    // Create a product under orgA
    $prodStmt = $conn->prepare("INSERT INTO products (sku, name, description, category_id, quantity, price, cost_price, min_stock, created_by, organization_id) VALUES ('SKU-A1', 'OrgA Product', 'OrgA product description', NULL, 10, 9.99, 5.00, 1, :created_by, :org)");
    $prodStmt->execute([':created_by' => $userA, ':org' => $orgA]);
    $productId = $conn->lastInsertId();

    $conn->commit();

    // Use curl to login as userB and fetch products
    $cookieFile = tempnam(sys_get_temp_dir(), 'cookie');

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
        if ($err) {
            echo "Curl error: $err\n";
            return false;
        }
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
        if ($err) {
            echo "Curl error: $err\n";
            return false;
        }
        return $res;
    }

    $baseUrl = 'http://localhost:8000';

    // Login as userB
    $loginResp = http_post($baseUrl . '/api/auth/login.php', ['username' => 'userB', 'password' => 'PasswordB123'], $cookieFile);
    $json = json_decode($loginResp, true);
    if (!$json || !isset($json['success']) || !$json['success']) {
        echo "Login as userB failed: $loginResp\n";
        exit(1);
    }

    // Fetch products as userB
    $productsResp = http_get($baseUrl . '/api/products.php', $cookieFile);
    $productsJson = json_decode($productsResp, true);

    echo "Products returned for userB: \n";
    print_r($productsJson);

    if (!isset($productsJson['data']) || empty($productsJson['data'])) {
        echo "PASS: userB cannot see products from orgA (as expected)\n";
    } else {
        foreach ($productsJson['data'] as $p) {
            if ($p['id'] == $productId) {
                echo "FAIL: userB can see product from another org!\n";
                exit(1);
            }
        }
        echo "PASS: userB cannot see orgA product\n";
    }

    // Login as userA and confirm product visible
    $cookieFileA = tempnam(sys_get_temp_dir(), 'cookieA');
    $loginRespA = http_post($baseUrl . '/api/auth/login.php', ['username' => 'userA', 'password' => 'PasswordA123'], $cookieFileA);
    $jsonA = json_decode($loginRespA, true);
    if (!$jsonA || !isset($jsonA['success']) || !$jsonA['success']) {
        echo "Login as userA failed: $loginRespA\n";
        exit(1);
    }

    $productsRespA = http_get($baseUrl . '/api/products.php', $cookieFileA);
    $productsJsonA = json_decode($productsRespA, true);

    echo "Products returned for userA (orgA): \n";
    print_r($productsJsonA);

    $found = false;
    if (isset($productsJsonA['data'])) {
        foreach ($productsJsonA['data'] as $p) {
            if ($p['id'] == $productId) {
                $found = true;
                break;
            }
        }
    }

    if ($found) {
        echo "PASS: userA can see their product (expected)\n";
    } else {
        echo "FAIL: userA cannot see their product!\n";
        exit(1);
    }

    // Cleanup created data (optional): delete inserted products, users, orgs
    unlink($cookieFile);
    unlink($cookieFileA);

    echo "Test completed\n";

} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
    exit(1);
}

?>
