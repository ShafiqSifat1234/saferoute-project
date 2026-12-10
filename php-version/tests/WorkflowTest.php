<?php
use PHPUnit\Framework\TestCase;
require_once __DIR__ . '/../src/Workflow.php';
final class WorkflowTest extends TestCase {
    public function testResidentCannotChangeOrAssign(): void {            // T-03
        $this->assertFalse(Workflow::canMove('resident', 'Resolved', 'Closed'));
        $this->assertFalse(Workflow::canAssign('resident', 'Verified'));
    }
    public function testOperatorAllowedTransitions(): void {              // T-04
        $this->assertTrue(Workflow::canMove('operator', 'Submitted', 'Under Review'));
        $this->assertFalse(Workflow::canMove('operator', 'Submitted', 'Closed'));
    }
    public function testOnlyVerifiedCanBeAssignedBySupervisor(): void {   // T-05
        $this->assertTrue(Workflow::canAssign('supervisor', 'Verified'));
        $this->assertFalse(Workflow::canAssign('supervisor', 'Submitted'));
        $this->assertFalse(Workflow::canAssign('operator', 'Verified'));
    }
    public function testUnitMustOwnIncident(): void {
        $this->assertTrue(Workflow::canMove('unit', 'Assigned', 'In Progress', true));
        $this->assertFalse(Workflow::canMove('unit', 'Assigned', 'In Progress', false));
    }
}
