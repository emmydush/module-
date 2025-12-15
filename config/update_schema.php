<?php
header('Content-Type: application/json');

try {
    require_once 'database.php';
    
    $database = new Database();
    $conn = $database->getConnection();
    
    if (!$conn) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        exit;
    }
    
    // Add created_by column to suppliers table if it doesn't exist
    try {
        $conn->exec("ALTER TABLE suppliers ADD COLUMN created_by INT NULL");
        $conn->exec("ALTER TABLE suppliers ADD CONSTRAINT fk_suppliers_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL");
    } catch (PDOException $e) {
        // Column might already exist, check if it's a duplicate column error
        if (strpos($e->getMessage(), 'Duplicate column name') === false) {
            throw $e; // Re-throw if it's not a duplicate column error
        }
    }
    
    // Add created_by column to products table if it doesn't exist
    try {
        $conn->exec("ALTER TABLE products ADD COLUMN created_by INT NULL");
        $conn->exec("ALTER TABLE products ADD CONSTRAINT fk_products_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL");
    } catch (PDOException $e) {
        // Column might already exist, check if it's a duplicate column error
        if (strpos($e->getMessage(), 'Duplicate column name') === false) {
            throw $e; // Re-throw if it's not a duplicate column error
        }
    }

    // Ensure products quantity and related columns exist and migrate stock_quantity -> quantity if needed
    try {
        // If stock_quantity exists and quantity doesn't, convert/rename it
        $stmt = $conn->query("SHOW COLUMNS FROM products LIKE 'stock_quantity'");
        $stockColExists = $stmt->fetch();
        $stmt = $conn->query("SHOW COLUMNS FROM products LIKE 'quantity'");
        $quantityColExists = $stmt->fetch();

        if ($stockColExists && !$quantityColExists) {
            $conn->exec("ALTER TABLE products CHANGE stock_quantity quantity INT NOT NULL DEFAULT 0");
        }

        // Add quantity if it still doesn't exist
        $stmt = $conn->query("SHOW COLUMNS FROM products LIKE 'quantity'");
        $quantityColExists = $stmt->fetch();
        if (!$quantityColExists) {
            $conn->exec("ALTER TABLE products ADD COLUMN quantity INT NOT NULL DEFAULT 0");
        }

        // Add cost_price if not exists
        $stmt = $conn->query("SHOW COLUMNS FROM products LIKE 'cost_price'");
        if (!$stmt->fetch()) {
            $conn->exec("ALTER TABLE products ADD COLUMN cost_price DECIMAL(10,2) DEFAULT 0");
        }

        // Add min_stock if not exists
        $stmt = $conn->query("SHOW COLUMNS FROM products LIKE 'min_stock'");
        if (!$stmt->fetch()) {
            $conn->exec("ALTER TABLE products ADD COLUMN min_stock INT DEFAULT 10");
        }
    } catch (PDOException $e) {
        if (strpos($e->getMessage(), 'Duplicate column name') === false) {
            throw $e;
        }
    }
    
    // Add created_by column to customers table if it doesn't exist
    try {
        $conn->exec("ALTER TABLE customers ADD COLUMN created_by INT NULL");
        $conn->exec("ALTER TABLE customers ADD CONSTRAINT fk_customers_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL");
    } catch (PDOException $e) {
        // Column might already exist, check if it's a duplicate column error
        if (strpos($e->getMessage(), 'Duplicate column name') === false) {
            throw $e; // Re-throw if it's not a duplicate column error
        }
    }
    
    echo json_encode(['success' => true, 'message' => 'Database schema updated successfully']);
} catch(PDOException $e) {
    echo json_encode(['success' => false, 'message' => 'Error: ' . $e->getMessage()]);
}
?>