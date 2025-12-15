<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/../../config/database.php';

session_start();

// Check if user is logged in and is an admin
if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'admin') {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'Unauthorized. Only admins can add users.']);
    exit;
}

$database = new Database();
$conn = $database->getConnection();

if (!$conn) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Database connection failed']);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method not allowed']);
    exit;
}

$input = file_get_contents('php://input');
$data = json_decode($input, true);

$required_fields = ['username', 'email', 'full_name', 'password', 'role'];
foreach ($required_fields as $field) {
    if (!isset($data[$field]) || empty($data[$field])) {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => ucfirst(str_replace('_', ' ', $field)) . ' is required']);
        exit;
    }
}

$username = $data['username'];
$email = $data['email'];
$full_name = $data['full_name'];
$password = $data['password'];
$role = $data['role']; // 'admin', 'manager', or 'cashier'

// Validate role
if (!in_array($role, ['admin', 'manager', 'cashier'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Invalid role. Must be admin, manager, or cashier.']);
    exit;
}

// Get the organization ID of the requesting admin
$admin_org_id = $_SESSION['organization_id'];

if (empty($admin_org_id)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Admin organization not found']);
    exit;
}

try {
    // Check if username or email already exists
    $check_sql = "SELECT id FROM users WHERE username = :username OR email = :email";
    $check_stmt = $conn->prepare($check_sql);
    $check_stmt->execute(['username' => $username, 'email' => $email]);
    
    if ($check_stmt->fetch()) {
        http_response_code(409);
        echo json_encode(['success' => false, 'error' => 'Username or email already exists']);
        exit;
    }
    
    $hashed_password = password_hash($password, PASSWORD_BCRYPT);
    $status = 'active';
    
    // Insert new user and associate with the admin's organization
    $insert_sql = "INSERT INTO users (username, email, full_name, password_hash, role, status, organization_id) VALUES (:username, :email, :full_name, :password_hash, :role, :status, :organization_id)";
    $insert_stmt = $conn->prepare($insert_sql);
    $result = $insert_stmt->execute([
        'username' => $username,
        'email' => $email,
        'full_name' => $full_name,
        'password_hash' => $hashed_password,
        'role' => $role,
        'status' => $status,
        'organization_id' => $admin_org_id
    ]);
    
    if (!$result) {
        throw new Exception("Failed to insert user");
    }
    
    $user_id = $conn->lastInsertId();
    
    http_response_code(201);
    echo json_encode([
        'success' => true,
        'message' => 'User added successfully.',
        'user' => [
            'id' => $user_id,
            'username' => $username,
            'email' => $email,
            'full_name' => $full_name,
            'role' => $role,
            'organization_id' => $admin_org_id
        ]
    ]);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'An error occurred: ' . $e->getMessage()]);
}
?>