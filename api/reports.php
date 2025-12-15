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

$reportType = isset($_GET['type']) ? $_GET['type'] : 'summary';

switch ($reportType) {
    case 'summary':
        getSummaryReport($conn, $orgId);
        break;
    case 'sales':
        getSalesReport($conn, $orgId);
        break;
    case 'inventory':
        getInventoryReport($conn, $orgId);
        break;
    case 'credit':
        getCreditReport($conn, $orgId);
        break;
    case 'top_products':
        getTopProducts($conn, $orgId);
        break;
    default:
        echo json_encode(['error' => 'Invalid report type']);
}

function getSummaryReport($conn, $orgId) {
    try {
        $today = date('Y-m-d');
        $thisMonth = date('Y-m');
        
        $stmt = $conn->prepare("SELECT COALESCE(SUM(total), 0) as total, COUNT(*) as count FROM sales WHERE DATE(created_at) = :today AND organization_id = :orgId");
        $stmt->execute([':today' => $today, ':orgId' => $orgId]);
        $todaySales = $stmt->fetch();
        $stmt = $conn->prepare("SELECT COALESCE(SUM(total), 0) as total, COUNT(*) as count FROM sales WHERE DATE_FORMAT(created_at, '%Y-%m') = :thisMonth AND organization_id = :orgId");
        $stmt->execute([':thisMonth' => $thisMonth, ':orgId' => $orgId]);
        $monthSales = $stmt->fetch();
        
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
        $inventoryValue = $stmt->fetchColumn();
        
        $stmt = $conn->prepare("SELECT COUNT(*) FROM customers WHERE organization_id = :orgId");
        $stmt->execute([':orgId' => $orgId]);
        $totalCustomers = $stmt->fetchColumn();
        $stmt = $conn->prepare("SELECT COUNT(*) FROM suppliers WHERE organization_id = :orgId");
        $stmt->execute([':orgId' => $orgId]);
        $totalSuppliers = $stmt->fetchColumn();
        
        $stmt = $conn->prepare("SELECT COALESCE(SUM(balance), 0) as total, COUNT(*) as count FROM credit_sales WHERE status != 'paid' AND organization_id = :orgId");
        $stmt->execute([':orgId' => $orgId]);
        $pendingCredits = $stmt->fetch();
        
        echo json_encode([
            'success' => true,
            'data' => [
                'today_sales' => ['total' => round((float)$todaySales['total'], 2), 'count' => (int)$todaySales['count']],
                'month_sales' => ['total' => round((float)$monthSales['total'], 2), 'count' => (int)$monthSales['count']],
                'total_products' => (int)$totalProducts,
                'low_stock_count' => (int)$lowStockCount,
                'out_of_stock_count' => (int)$outOfStockCount,
                'inventory_value' => round((float)$inventoryValue, 2),
                'total_customers' => (int)$totalCustomers,
                'total_suppliers' => (int)$totalSuppliers,
                'pending_credits' => ['total' => round((float)$pendingCredits['total'], 2), 'count' => (int)$pendingCredits['count']]
            ]
        ]);
    } catch(PDOException $e) {
        echo json_encode(['success' => false, 'error' => $e->getMessage()]);
    }
}

function getSalesReport($conn, $orgId) {
    try {
        $dateFrom = isset($_GET['date_from']) ? $_GET['date_from'] : date('Y-m-01');
        $dateTo = isset($_GET['date_to']) ? $_GET['date_to'] : date('Y-m-d');
        
        $stmt = $conn->prepare("SELECT DATE(created_at) as date, 
                                       COUNT(*) as transactions, 
                                       SUM(total) as total_sales,
                                       SUM(CASE WHEN payment_status = 'paid' THEN total ELSE 0 END) as paid_sales,
                                       SUM(CASE WHEN payment_status = 'pending' THEN total ELSE 0 END) as credit_sales
                                FROM sales 
                                WHERE DATE(created_at) BETWEEN :date_from AND :date_to AND organization_id = :orgId
                                GROUP BY DATE(created_at) 
                                ORDER BY date DESC");
        $stmt->execute([':date_from' => $dateFrom, ':date_to' => $dateTo, ':orgId' => $orgId]);        $dailySales = $stmt->fetchAll();
        
        $totals = $conn->prepare("SELECT COUNT(*) as transactions, 
                                         COALESCE(SUM(total), 0) as total_sales,
                                         COALESCE(SUM(CASE WHEN payment_status = 'paid' THEN total ELSE 0 END), 0) as paid_sales,
                                         COALESCE(SUM(CASE WHEN payment_status = 'pending' THEN total ELSE 0 END), 0) as credit_sales
                                  FROM sales 
                                  WHERE DATE(created_at) BETWEEN :date_from AND :date_to AND organization_id = :orgId");
        $totals->execute([':date_from' => $dateFrom, ':date_to' => $dateTo, ':orgId' => $orgId]);
        $summary = $totals->fetch();
        
        echo json_encode([
            'success' => true,
            'data' => [
                'daily' => $dailySales,
                'summary' => [
                    'transactions' => (int)$summary['transactions'],
                    'total_sales' => round((float)$summary['total_sales'], 2),
                    'paid_sales' => round((float)$summary['paid_sales'], 2),
                    'credit_sales' => round((float)$summary['credit_sales'], 2)
                ]
            ]
        ]);
    } catch(PDOException $e) {
        echo json_encode(['success' => false, 'error' => $e->getMessage()]);
    }
}

function getInventoryReport($conn, $orgId) {
    try {
        $stmt = $conn->prepare("SELECT p.*, c.name as category_name,
                                     (p.quantity * p.price) as stock_value,
                                     (p.quantity * p.cost_price) as cost_value
                              FROM products p 
                              LEFT JOIN categories c ON p.category_id = c.id 
                              WHERE p.organization_id = :orgId
                              ORDER BY p.quantity ASC");
        $stmt->execute([':orgId' => $orgId]);
        $products = $stmt->fetchAll();
        
        $stmt = $conn->prepare("SELECT c.name, 
                                              COUNT(p.id) as product_count, 
                                              COALESCE(SUM(p.quantity), 0) as total_quantity,
                                              COALESCE(SUM(p.quantity * p.price), 0) as total_value
                                       FROM categories c 
                                       LEFT JOIN products p ON c.id = p.category_id AND p.organization_id = :orgId
                                       WHERE c.organization_id = :orgId
                                       GROUP BY c.id, c.name 
                                       ORDER BY total_value DESC");
        $stmt->execute([':orgId' => $orgId]);
        $categoryStats = $stmt->fetchAll();
        
        echo json_encode([
            'success' => true,
            'data' => [
                'products' => $products,
                'by_category' => $categoryStats
            ]
        ]);
    } catch(PDOException $e) {
        echo json_encode(['success' => false, 'error' => $e->getMessage()]);
    }
}

function getCreditReport($conn, $orgId) {
    try {
        $stmt = $conn->prepare("SELECT c.name as customer_name, 
                                     c.credit_limit,
                                     c.credit_balance,
                                     COUNT(cs.id) as credit_count,
                                     COALESCE(SUM(CASE WHEN cs.status != 'paid' THEN cs.balance ELSE 0 END), 0) as pending_amount
                              FROM customers c 
                              LEFT JOIN credit_sales cs ON c.id = cs.customer_id AND cs.organization_id = :orgId
                              WHERE c.organization_id = :orgId
                              GROUP BY c.id, c.name, c.credit_limit, c.credit_balance 
                              HAVING c.credit_balance > 0 OR COUNT(cs.id) > 0
                              ORDER BY pending_amount DESC");
        $stmt->execute([':orgId' => $orgId]);
        $customerCredits = $stmt->fetchAll();
        
        $stmt = $conn->prepare("SELECT cs.*, c.name as customer_name, s.invoice_number 
                                 FROM credit_sales cs 
                                 JOIN customers c ON cs.customer_id = c.id 
                                 JOIN sales s ON cs.sale_id = s.id 
                                 WHERE cs.status != 'paid' AND cs.due_date < CURRENT_DATE AND cs.organization_id = :orgId 
                                 ORDER BY cs.due_date ASC");
        $stmt->execute([':orgId' => $orgId]);
        $overdue = $stmt->fetchAll();
        
        echo json_encode([
            'success' => true,
            'data' => [
                'customer_credits' => $customerCredits,
                'overdue' => $overdue
            ]
        ]);
    } catch(PDOException $e) {
        echo json_encode(['success' => false, 'error' => $e->getMessage()]);
    }
}

function getTopProducts($conn, $orgId) {
    try {
        $limit = isset($_GET['limit']) ? intval($_GET['limit']) : 10;
        
        $stmt = $conn->prepare("SELECT p.name, p.sku, 
                                       COALESCE(SUM(si.quantity), 0) as total_sold,
                                       COALESCE(SUM(si.total), 0) as total_revenue
                                FROM products p 
                                LEFT JOIN sale_items si ON p.id = si.product_id AND si.organization_id = :orgId
                                WHERE p.organization_id = :orgId
                                GROUP BY p.id, p.name, p.sku 
                                ORDER BY total_sold DESC 
                                LIMIT :limit");
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->execute([':orgId' => $orgId]);
        $topProducts = $stmt->fetchAll();
        
        echo json_encode(['success' => true, 'data' => $topProducts]);
    } catch(PDOException $e) {
        echo json_encode(['success' => false, 'error' => $e->getMessage()]);
    }
}
?>
