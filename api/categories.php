<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/../config/database.php';

session_start();
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'Unauthorized']);
    exit;
}

$orgId = $_SESSION['organization_id'];

$database = new Database();
$conn = $database->getConnection();

if (!$conn) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Database connection failed']);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        getCategories($conn);
        break;
    case 'POST':
        createCategory($conn);
        break;
    case 'DELETE':
        deleteCategory($conn);
        break;
    default:
        echo json_encode(['error' => 'Method not allowed']);
}

function getCategories($conn) {
    try {
        $stmt = $conn->prepare("SELECT c.*, COUNT(p.id) as product_count 
                              FROM categories c 
                              LEFT JOIN products p ON c.id = p.category_id AND p.organization_id = :orgId
                              WHERE c.organization_id = :orgId
                              GROUP BY c.id 
                              ORDER BY c.name");
        $stmt->execute([':orgId' => $GLOBALS['orgId']]);
        $categories = $stmt->fetchAll();
        
        echo json_encode(['success' => true, 'data' => $categories]);
    } catch(PDOException $e) {
        echo json_encode(['success' => false, 'error' => $e->getMessage()]);
    }
}    

function createCategory($conn) {
    try {
        $input = file_get_contents('php://input');
        $data = json_decode($input, true);

        if (!$data) {
            echo json_encode(['success' => false, 'error' => 'Invalid request data']);
            return;
        }

        if (!isset($data['name']) || empty($data['name'])) {
            echo json_encode(['success' => false, 'error' => 'Category name is required']);
            return;
        }

        $stmt = $conn->prepare("INSERT INTO categories (name, description, organization_id) VALUES (:name, :description, :organization_id)");
        $stmt->execute([
            ':name' => $data['name'],
            ':description' => $data['description'] ?? '',
            ':organization_id' => $GLOBALS['orgId']
        ]);
        
        $result['id'] = $conn->lastInsertId();
        
        echo json_encode(['success' => true, 'id' => $result['id'], 'message' => 'Category created successfully']);
    } catch(PDOException $e) {
        error_log('Create category error: ' . $e->getMessage());
        echo json_encode(['success' => false, 'error' => $e->getMessage()]);
    }
}    

function deleteCategory($conn) {
    try {
        $input = file_get_contents('php://input');
        $data = json_decode($input, true);

        if (!$data || !isset($data['id'])) {
            echo json_encode(['success' => false, 'error' => 'Category ID is required']);
            return;
        }

        $stmt = $conn->prepare("DELETE FROM categories WHERE id = :id AND organization_id = :organization_id");
        $stmt->execute([':id' => $data['id'], ':organization_id' => $GLOBALS['orgId']]);
        
        echo json_encode(['success' => true, 'message' => 'Category deleted successfully']);
    } catch(PDOException $e) {
        error_log('Delete category error: ' . $e->getMessage());
        echo json_encode(['success' => false, 'error' => $e->getMessage()]);
    }
}
?>
