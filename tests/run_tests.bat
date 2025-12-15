@echo off
:: Simple test runner for multitenancy isolation test
:: Usage: run_tests.bat
:: Make sure the application server is running (e.g., start_server.bat or `php -S localhost:8000`)

php tests/test_multitenant_isolation.php
pause
