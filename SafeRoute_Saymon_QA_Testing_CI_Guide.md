# SafeRoute – QA, Testing and Configuration Management Guide

**Contributor:** Saymon MD  
**Student ID:** 20244129  
**Project:** SafeRoute – Web-Based Emergency Reporting and Public Safety Incident Management System  
**Course:** Software Engineering – 502098-002/3  
**Team Role:** QA Lead / Developer  
**Primary responsibilities:** Test-first development, configuration management, and CI/CD pipeline

---

## 1. My Role in the SafeRoute Project

According to the team project documentation, I am the **QA Lead / Developer**. My role is to help ensure that SafeRoute behaves correctly, changes are tested, and the project remains organized and reliable as team members contribute code.

My main responsibilities are:

1. **Test-first development:** define test scenarios and expected results for features and workflow rules; where practical, write tests before implementation; rerun tests after changes.
2. **Quality assurance:** check requirements, test important user journeys and role permissions, record defects, and report whether a change is ready.
3. **Configuration management:** use Git and GitHub to keep changes controlled, work on task branches, review changes through pull requests, and help keep the main branch stable.
4. **CI/CD support:** maintain and improve automated checks so tests run on pushes and pull requests, and failed checks are visible before changes are merged.
5. **Documentation:** keep testing instructions, test evidence, known limitations, and quality-related documentation up to date.

I work with the whole team. I do not replace the Product Owner, ScrumMaster, or Lead Architect; instead, I support their work by checking quality and helping make project changes safe and traceable.

## 2. SafeRoute System Overview

SafeRoute is a web application for public-safety incident reporting and management. Residents submit reports and track their status. Operators review and verify reports. Supervisors set priority and assign incidents to response units. Response-unit members update progress. Administrators manage roles, units, and incident categories.

SafeRoute is an academic prototype and **not an emergency dispatch service**. It does not guarantee an emergency response, and the demonstration data is fictional.

## 3. Repository and Project Structure

The repository contains these main parts:

| Path | Purpose |
|---|---|
| `prototype/` | Browser prototype built with HTML, CSS, and JavaScript |
| `prototype/js/workflow.js` | Workflow rules, role permissions, SLA targets, and queue ordering |
| `prototype/js/services.js` | Report submission, status changes, assignment, rejection, clarification, and other service actions |
| `prototype/js/data.js` | Demo data, storage, constants, and helpers |
| `prototype/js/views.js` | Interface rendering |
| `prototype/js/auth.js` | Login, sign-up, and authentication-related prototype logic |
| `prototype/tests/smoke.test.js` | Automated Node.js smoke checks for the browser prototype |
| `php-version/` | PHP and MySQL implementation of the core workflow |
| `php-version/src/Workflow.php` | PHP workflow permission and transition rules |
| `php-version/tests/WorkflowTest.php` | PHPUnit tests for PHP workflow rules |
| `.github/workflows/test.yml` | GitHub Actions workflow for automated test execution |
| `.github/pull_request_template.md` | Pull request checklist/template |
| `CONTRIBUTING.md` | Existing project contribution instructions |
| `docs/DOCUMENTATION.md` | Main project documentation |

## 4. Quality Assurance Responsibilities

### 4.1 Check requirements and expected behaviour

Before testing a feature, identify:

- What the user or staff member is supposed to do.
- Which role is allowed to perform the action.
- What input is valid or invalid.
- What result should be shown or saved.
- Whether an audit-history entry or notification should be created.
- What must happen when an external service fails.

Use the project requirements and documentation as the source of expected behaviour. Do not mark a feature as passed unless it has actually been checked.

### 4.2 Important workflow and permission rules

SafeRoute uses these statuses:

`Submitted → Under Review → Verified → Assigned → In Progress → Resolved → Closed`

Staff may reject a report from Submitted, Under Review, or Verified, but a rejection reason is required.

| Action | Authorized role(s) |
|---|---|
| Submitted → Under Review | Operator, Supervisor, Administrator |
| Under Review → Verified | Operator, Supervisor, Administrator |
| Verified → Assigned (with unit and priority) | Supervisor, Administrator |
| Assigned → In Progress | Response unit assigned to that incident |
| In Progress → Resolved | Response unit assigned to that incident |
| Resolved → Closed | Supervisor, Administrator |
| Reject eligible report with reason | Operator, Supervisor, Administrator |

Tests should verify both allowed actions and denied actions. Hiding a button in the interface is not enough: the service/workflow logic must also deny unauthorized operations.

### 4.3 Main testing areas

- **Reporting:** valid submission, required-field validation, unique reference number, map pin, optional photos.
- **Access control:** residents see only their own reports; a unit sees only its assigned incidents; unauthorized users cannot change statuses, assign reports, or change roles.
- **Workflow:** valid status transitions work; invalid transitions and skipped statuses are denied.
- **Audit history:** important status changes and actions record the acting user and time.
- **Assignment:** only verified reports are assigned; assignment records the unit and priority.
- **Rejection and clarification:** rejection requires a reason; clarification requests and resident replies are recorded.
- **Duplicate detection:** possible duplicates are identified and can be marked appropriately.
- **SLA and queue:** reports are ordered by open status, priority, and waiting time; overdue reports are flagged.
- **Notifications:** when the simulated provider is unavailable, the main workflow continues and failed messages can be retried.
- **Interface:** Korean/English switching, theme changes, dashboard rendering, keyboard usability, and responsive layout.

## 5. Current Automated Tests

### Browser prototype

Run from the repository root:

```bash
node prototype/tests/smoke.test.js
```

The project documentation reports **32 automated smoke checks** for the prototype. The checks cover roles and access, reporting, workflow, assignment, rejection, clarification, duplicate detection, SLA ordering, notifications, map/photo behaviour, translation, dashboard charts, and theme logic.

After running the command, review the output. Each check should show `PASS`. If any check shows `FAIL`, investigate and fix the problem or report it to the responsible developer before approving the change.

### PHP workflow tests

Run from the repository root:

```bash
cd php-version
composer install
vendor/bin/phpunit tests
```

These tests check core workflow permissions and transitions, including resident restrictions, operator transitions, supervisor assignment rules, and assigned-unit ownership.

The supplied main project documentation notes that the PHP/MySQL version and PHPUnit tests need execution/verification before final submission. Record actual results rather than claiming they passed without running them.

## 6. Test-First Development Workflow

For a new feature or bug fix:

1. Read the related requirement and understand the expected behaviour.
2. Write a test case with a clear input, action, and expected result.
3. Run the test and confirm that it fails for the reason expected, if the feature is not implemented yet.
4. Implement the smallest suitable code change.
5. Run the new test again.
6. Run the existing regression test suite.
7. Check related role permissions and invalid-input behaviour.
8. Record the result and any remaining limitation.
9. Open a pull request with a summary and test evidence.
10. Merge only after review and required checks pass.

If a test was written after the code, describe it honestly as validation/testing rather than test-first development.

## 7. Configuration Management with Git and GitHub

The documented team approach is:

- Keep the main branch stable and reviewed.
- Work on a feature/task branch instead of committing directly to main.
- Make focused commits with meaningful messages.
- Open a pull request describing the change.
- Include test evidence and ask another team member to review.
- Resolve merge conflicts with the affected contributor.
- Rerun tests after resolving conflicts and before merging.
- Keep secrets and real credentials out of GitHub.
- Update documentation when behaviour, tests, setup, or project structure changes.

Example commands:

```bash
git status
git switch -c docs/saymon-qa-guide
git add docs/SAYMON_QA_TESTING_AND_CI_GUIDE.md
git commit -m "docs: add QA testing and CI guide"
git push -u origin docs/saymon-qa-guide
```

Then open a pull request from that branch to `main`.

Never commit passwords, API keys, real incident information, or private configuration files. Use example configuration files with placeholder values.

## 8. CI/CD Pipeline

The repository includes a GitHub Actions workflow at:

`.github/workflows/test.yml`

The workflow is configured to run on pushes to `main` and pull requests. It contains two jobs:

1. **Browser prototype smoke tests**
   - Checks out the repository.
   - Sets up Node.js 20.
   - Runs `node prototype/tests/smoke.test.js`.
   - Checks the output for failures.

2. **PHP workflow rules**
   - Uses PHP 8.2 and Composer.
   - Runs `composer install`.
   - Runs `vendor/bin/phpunit tests` inside `php-version/`.

My CI/CD responsibility is to check that the workflow is configured correctly, that automated tests run in GitHub Actions, and that failures are investigated. I should not state that CI is successful until I have checked the actual Actions run in the repository.

### How I can check CI

1. Open the SafeRoute GitHub repository.
2. Select the **Actions** tab.
3. Open the latest workflow run.
4. Review both test jobs.
5. Confirm that each required job completed successfully.
6. If a job failed, open it and read the failed step and error message.
7. Reproduce the issue locally if possible, fix it on a branch, and push the correction.
8. Confirm that the new run passes before merging.

## 9. Defect Reporting

When I find a defect, I should record:

- **Title:** short description of the problem.
- **Environment:** browser/OS or Node/PHP version, when relevant.
- **Role/account used:** resident, operator, supervisor, response unit, or admin.
- **Steps to reproduce:** exact actions taken.
- **Expected result:** what should happen according to the requirement.
- **Actual result:** what happened instead.
- **Severity:** low, medium, high, or critical, with a brief reason.
- **Evidence:** error output or screenshot, without exposing real personal or sensitive data.
- **Status:** open, in progress, fixed, or retested.

After a fix, repeat the original steps and run relevant regression tests.

## 10. Suggested Test Record

| Test ID | Feature | Role | Expected result | Actual result | Status | Notes |
|---|---|---|---|---|---|---|
| QA-01 | Submit valid report | Resident | Report saved and unique reference displayed | Fill after testing | Not run | |
| QA-02 | Submit incomplete report | Resident | Validation shown; no report created | Fill after testing | Not run | |
| QA-03 | Try unauthorized status change | Resident | Action denied; data unchanged | Fill after testing | Not run | |
| QA-04 | Verify report | Operator | Allowed transition saved with audit entry | Fill after testing | Not run | |
| QA-05 | Assign verified report | Supervisor | Unit and priority saved | Fill after testing | Not run | |
| QA-06 | Update another unit's incident | Response unit | Action denied | Fill after testing | Not run | |
| QA-07 | Provider unavailable | Operator/Admin | Workflow continues; failed notice recorded | Fill after testing | Not run | |
| QA-08 | Run prototype smoke suite | Developer | Automated checks pass | Fill after testing | Not run | |
| QA-09 | Run PHP workflow suite | Developer | PHPUnit tests pass | Fill after testing | Not run | |
| QA-10 | Check GitHub Actions | Contributor | Required CI jobs pass | Fill after testing | Not run | |

**Important:** “Not run” is the starting status. Update the table only after performing the test and recording the real result.

## 11. Contribution Plan

My planned contributions as QA Lead / Developer are:

1. Add this role-specific QA, testing, configuration management, and CI guide to the repository documentation.
2. Review the existing prototype smoke tests and PHP workflow tests to understand the current coverage.
3. Run the available test suites and record the actual results and environment.
4. Add or improve tests when a requirement or defect is not adequately covered.
5. Check important role permissions and invalid workflow transitions.
6. Inspect GitHub Actions runs and help resolve test failures.
7. Use feature branches and pull requests for my documentation and code contributions.
8. Keep test instructions and quality records updated as the team adds features.

## 12. Limitations and Honest Reporting

- The browser prototype uses browser storage and is a demonstration, not a production emergency system.
- The prototype's SHA-256 password handling is for demonstration only; the PHP version uses server-side security measures.
- The project documentation describes some manual tests and performance measurements as pending.
- The PHP/MySQL implementation requires local execution and validation; do not claim it has been fully tested unless those tests were actually run.
- Map and email/SMS integrations are optional/demo-oriented, and email/SMS delivery is simulated in the prototype.
- All test data and screenshots shared in project documentation should remain fictional and should not reveal private information.

## 13. Contribution Summary

As **Saymon MD (20244129), QA Lead / Developer**, I contribute to SafeRoute by helping protect software quality through test planning, test-first practices, automated and manual validation, defect reporting, Git-based configuration management, pull-request review, and CI/CD checks. My goal is to help the team deliver changes that meet requirements, respect role permissions, remain traceable, and do not break previously working features.

---

## References in the project

- Main project documentation: `docs/DOCUMENTATION.md`
- Prototype automated tests: `prototype/tests/smoke.test.js`
- PHP workflow rules: `php-version/src/Workflow.php`
- PHP workflow tests: `php-version/tests/WorkflowTest.php`
- CI workflow: `.github/workflows/test.yml`
- Contribution guidance: `CONTRIBUTING.md`
- Project overview: `README.md`
