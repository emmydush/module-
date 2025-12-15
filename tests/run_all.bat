@echo off
:: Run all tests
php tests/check_admin_org.php
php tests/test_multitenant_isolation.php
pause
