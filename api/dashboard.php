<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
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

try {
    $stmt = $conn->prepare("SELECT COUNT(*) FROM products WHERE organization_id = :orgId");
    $stmt->execute([':orgId' => $orgId]);
    $totalProducts = $stmt->fetchColumn();
    
    $stmt = $conn->prepare("SELECT COUNT(*) FROM products WHERE quantity <= min_stock AND organization_id = :orgId");
    $stmt->execute([':orgId' => $orgId]);
    $lowStockCount = $stmt->fetchColumn();
    
    $stmt = $conn->prepare("SELECT COUNT(*) FROM products WHERE quantity = 0 AND organization_id = :orgId");
    $stmt->execute([':orgId' => $orgId]);
    $outOfStockCount = $stmt->fetchColumn();
    
    $stmt = $conn->prepare("SELECT COALESCE(SUM(quantity * price), 0) FROM products WHERE organization_id = :orgId");
    $stmt->execute([':orgId' => $orgId]);
    $totalValue = $stmt->fetchColumn();
    
    $stmt = $conn->prepare("SELECT COUNT(*) FROM categories WHERE organization_id = :orgId");
    $stmt->execute([':orgId' => $orgId]);
    $totalCategories = $stmt->fetchColumn();
    
    $stmt = $conn->prepare("SELECT p.*, c.name as category_name 
                                   FROM products p 
                                   LEFT JOIN categories c ON p.category_id = c.id 
                                   WHERE p.quantity <= p.min_stock AND p.organization_id = :orgId
                                   ORDER BY p.quantity ASC 
                                   LIMIT 10");
    $stmt->execute([':orgId' => $orgId]);
    $lowStockItems = $stmt->fetchAll();
    
    $stmt = $conn->prepare("SELECT st.*, p.name as product_name, p.sku 
                                        FROM stock_transactions st 
                                        JOIN products p ON st.product_id = p.id 
                                        WHERE p.organization_id = :orgId
                                        ORDER BY st.created_at DESC 
                                        LIMIT 5");
    $stmt->execute([':orgId' => $orgId]);
    $recentTransactions = $stmt->fetchAll();
    
    echo json_encode([
        'success' => true,
        'data' => [
            'total_products' => (int)$totalProducts,
            'low_stock_count' => (int)$lowStockCount,
            'out_of_stock_count' => (int)$outOfStockCount,
            'total_value' => round((float)$totalValue, 2),
            'total_categories' => (int)$totalCategories,
            'low_stock_items' => $lowStockItems,
            'recent_transactions' => $recentTransactions
        ]
    ]);
} catch(PDOException $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>
