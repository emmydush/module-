Multitenancy Isolation Test

This test ensures that users from different organizations cannot access each other's data.

Prerequisites:
- Start the PHP development server from the project root (e.g., run `start_server.bat` or `php -S localhost:8000 -t public`)
- Ensure `config/init_db.php` has been executed to create tables and default data.
- If you have legacy data with NULL organization_id, run `php verify_and_fix_multitenancy.php` to assign missing records to the default organization.

Run the test:
- From the project root, run `tests\run_tests.bat` (Windows) or execute `php tests/test_multitenant_isolation.php`.

What it tests:
- Creates two organizations and two users, one in each organization.
- Creates one product in organization A.
- Verifies that an authenticated user from organization B cannot see the product.
- Verifies that an authenticated user from organization A can see the product.

Notes:
- The test uses direct DB inserts and then performs API logins to assert session-based isolation.
- It cleans up temporary cookie files but does not delete DB records created for the test.
- If you need to re-run the test multiple times, consider modifying the script to remove test records on completion.
