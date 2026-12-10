<?php
declare(strict_types=1);
/** Pure business rules (no database): status transitions and who may perform them. Unit-tested. */
final class Workflow {
    public const STATUSES = ['Submitted','Under Review','Verified','Assigned','In Progress','Resolved','Closed'];
    public const PRIORITIES = ['Low','Medium','High','Critical'];
    public const NEXT = ['Submitted'=>'Under Review','Under Review'=>'Verified','Assigned'=>'In Progress',
                         'In Progress'=>'Resolved','Resolved'=>'Closed'];
    private const ROLE_MOVES = [
        'operator'   => ['Submitted>Under Review','Under Review>Verified'],
        'supervisor' => ['Submitted>Under Review','Under Review>Verified','Resolved>Closed'],
        'admin'      => ['Submitted>Under Review','Under Review>Verified','Resolved>Closed'],
        'unit'       => ['Assigned>In Progress','In Progress>Resolved'],
    ];
    public static function canMove(string $role, string $from, string $to, bool $ownsUnit = false): bool {
        if (!in_array($from.'>'.$to, self::ROLE_MOVES[$role] ?? [], true)) return false;
        return $role !== 'unit' || $ownsUnit;
    }
    public static function canAssign(string $role, string $status): bool {
        return in_array($role, ['supervisor','admin'], true) && $status === 'Verified';
    }
}
