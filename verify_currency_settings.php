<?php
require_once 'config/database.php';

$db = new Database();
$conn = $db->getConnection();

if ($conn) {
    echo "Settings module removed; no currency settings to verify.\n";
} else {
    echo "Database connection failed\n";
}
?>