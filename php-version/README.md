# SafeRoute – Incident Reporting and Management (course prototype)

Layered PHP + MySQL implementation of the SafeRoute project documentation.
Not an emergency dispatch service. Use only fictional data.

## Structure
- `public/index.php` – front controller + views (presentation/controller layer)
- `src/Workflow.php` – pure business rules: statuses, allowed transitions, role permissions (unit-tested)
- `src/Reports.php` – application/data service: submit, search, move, assign, audit, notifications
- `src/bootstrap.php` – session, PDO (prepared statements), CSRF, server-side role gate
- `schema.sql` – tables for users, response_units, incident_reports, incident_updates, assignments, notifications
- `tests/WorkflowTest.php` – PHPUnit tests (maps to T-03, T-04, T-05)

## Setup (PHP 8.1+, MySQL 8)
1. `mysql -u root -p < schema.sql`
2. Create a least-privilege DB user for the `saferoute` database.
3. `cp config.example.php config.php` and fill in credentials (config.php is git-ignored).
4. `php scripts/seed.php` – creates demo accounts, password `Demo#1234`:
   resident@ / operator@ / supervisor@ / unit@ / admin@ `demo.test`
5. `php -S localhost:8000 -t public` then open http://localhost:8000
6. Tests: `composer install && vendor/bin/phpunit tests`

## Requirement coverage
FR-01/02 submit + validation + unique reference · FR-03/NFR-02 residents see only their own reports ·
FR-04/05 search, filter, status workflow · FR-06 priority + assignment · FR-07/NFR-06 audit history ·
FR-08/NFR-01 server-side role checks, password_hash · FR-09 dashboard summary · FR-10 in-app notifications
(failures are logged and never block the workflow, T-07).

## Not yet done (to complete before submission)
Admin screens for roles/units/categories (use SQL for now), CSV export, email/SMS provider, map picker,
HTTPS deployment, T-01/T-02/T-06/T-07/T-08 integration and performance tests, record installed versions and licenses.
