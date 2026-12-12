<?php
declare(strict_types=1);
/** Application service: all report operations, authorization and audit logging live here. */
final class Reports {
    public const CATEGORIES = ['Fire','Medical','Traffic accident','Hazard','Crime / safety','Other'];

    public static function canSee(array $u, array $r): bool {
        return match ($u['role']) {
            'resident' => (int)$r['user_id'] === (int)$u['id'],
            'unit'     => $r['unit_id'] !== null && (int)$r['unit_id'] === (int)$u['unit_id'],
            default    => true,
        };
    }
    /** @return array{0:?string,1:string[]} [reference, errors] */
    public static function submit(array $u, array $d): array {
        if ($u['role'] !== 'resident') { http_response_code(403); exit('Forbidden'); }
        $err = [];
        if (!in_array($d['category'] ?? '', self::CATEGORIES, true)) $err[] = 'Choose a category.';
        if (mb_strlen(trim($d['description'] ?? '')) < 10) $err[] = 'Description must be at least 10 characters.';
        if (trim($d['location'] ?? '') === '') $err[] = 'Location is required.';
        $occ = ($d['occurred_at'] ?? '') !== '' ? date('Y-m-d H:i:s', strtotime($d['occurred_at']) ?: time()) : null;
        if ($err) return [null, $err];                      // no incomplete report is created (T-02)
        $pdo = db(); $pdo->beginTransaction();
        $pdo->prepare('INSERT INTO incident_reports (ref,user_id,category,description,location,occurred_at) VALUES (?,?,?,?,?,?)')
            ->execute([bin2hex(random_bytes(10)), $u['id'], $d['category'], trim($d['description']), trim($d['location']), $occ]);
        $id = (int)$pdo->lastInsertId(); $ref = sprintf('SR-%s-%05d', date('Y'), $id);
        $pdo->prepare('UPDATE incident_reports SET ref=? WHERE id=?')->execute([$ref, $id]);
        self::audit($id, (int)$u['id'], null, 'Submitted', 'Report submitted');
        self::notify($id, (int)$u['id'], "Report $ref received.");
        $pdo->commit();
        return [$ref, []];
    }
    /** Returns null when missing OR not permitted, so nothing is disclosed (T-06, NFR-02). */
    public static function find(array $u, int $id): ?array {
        $s = db()->prepare('SELECT r.*, un.name AS unit_name, us.name AS reporter FROM incident_reports r
            LEFT JOIN response_units un ON un.id=r.unit_id JOIN users us ON us.id=r.user_id WHERE r.id=?');
        $s->execute([$id]); $r = $s->fetch();
        return ($r && self::canSee($u, $r)) ? $r : null;
    }
    public static function search(array $u, string $q = '', string $status = ''): array {
        $w = []; $p = [];
        if ($u['role'] === 'resident') { $w[] = 'r.user_id=?'; $p[] = $u['id']; }
        if ($u['role'] === 'unit')     { $w[] = 'r.unit_id=?'; $p[] = $u['unit_id']; }
        if ($status !== '' && in_array($status, Workflow::STATUSES, true)) { $w[] = 'r.status=?'; $p[] = $status; }
        if ($q !== '') { $w[] = '(r.ref LIKE ? OR r.description LIKE ? OR r.location LIKE ? OR r.category LIKE ?)'; array_push($p, ...array_fill(0, 4, "%$q%")); }
        $s = db()->prepare('SELECT r.* FROM incident_reports r' . ($w ? ' WHERE ' . implode(' AND ', $w) : '') . ' ORDER BY r.id DESC LIMIT 200');
        $s->execute($p); return $s->fetchAll();
    }
    public static function move(array $u, int $id, string $to): bool {
        $r = self::find($u, $id);
        if (!$r || !Workflow::canMove($u['role'], $r['status'], $to, self::canSee($u, $r))) return false;   // (T-03)
        $pdo = db(); $pdo->beginTransaction();
        try {
            // Change the status only if it is still the one we checked; otherwise another request moved it first.
            $s = $pdo->prepare('UPDATE incident_reports SET status=? WHERE id=? AND status=?');
            $s->execute([$to, $id, $r['status']]);
            if ($s->rowCount() !== 1) { $pdo->rollBack(); return false; }
            self::audit($id, (int)$u['id'], $r['status'], $to, "Status: {$r['status']} → $to");
            self::notify($id, (int)$r['user_id'], "{$r['ref']} is now $to.");
            $pdo->commit();
            return true;
        } catch (Throwable $t) {
            if ($pdo->inTransaction()) $pdo->rollBack();   // status and history change together or not at all (NFR-06)
            throw $t;
        }
    }
    public static function assign(array $u, int $id, int $unitId, string $priority): bool {
        $r = self::find($u, $id);
        if (!$r || !Workflow::canAssign($u['role'], $r['status']) || !in_array($priority, Workflow::PRIORITIES, true)) return false;
        $s = db()->prepare('SELECT name FROM response_units WHERE id=? AND active=1'); $s->execute([$unitId]);
        $unit = $s->fetchColumn(); if (!$unit) return false;
        $pdo = db(); $pdo->beginTransaction();
        $pdo->prepare('INSERT INTO assignments (report_id,unit_id,assigned_by) VALUES (?,?,?)')->execute([$id, $unitId, $u['id']]);
        $pdo->prepare("UPDATE incident_reports SET unit_id=?, priority=?, status='Assigned' WHERE id=?")->execute([$unitId, $priority, $id]);
        self::audit($id, (int)$u['id'], 'Verified', 'Assigned', "Assigned to $unit, priority $priority");
        self::notify($id, (int)$r['user_id'], "{$r['ref']} was assigned to a response unit.");
        $pdo->commit(); return true;
    }
    public static function setPriority(array $u, int $id, string $p): bool {
        $r = self::find($u, $id);
        if (!$r || !in_array($u['role'], ['supervisor','admin'], true) || !in_array($p, Workflow::PRIORITIES, true)) return false;
        db()->prepare('UPDATE incident_reports SET priority=? WHERE id=?')->execute([$p, $id]);
        self::audit($id, (int)$u['id'], $r['status'], $r['status'], "Priority set to $p"); return true;
    }
    public static function history(int $id): array {
        $s = db()->prepare('SELECT i.note,i.created_at,u.name FROM incident_updates i JOIN users u ON u.id=i.user_id WHERE report_id=? ORDER BY i.id');
        $s->execute([$id]); return $s->fetchAll();
    }
    public static function summary(): array {
        $o = [];
        foreach (['status','category','priority'] as $c)
            $o[$c] = db()->query("SELECT COALESCE($c,'Unset') k, COUNT(*) n FROM incident_reports GROUP BY k ORDER BY n DESC")->fetchAll(PDO::FETCH_KEY_PAIR);
        return $o;
    }
    private static function audit(int $rid, int $uid, ?string $old, string $new, string $note): void {
        db()->prepare('INSERT INTO incident_updates (report_id,user_id,old_status,new_status,note) VALUES (?,?,?,?,?)')->execute([$rid, $uid, $old, $new, $note]);
    }
    /** In-app notification; a failure is swallowed so the core workflow keeps working (T-07). */
    private static function notify(int $rid, int $uid, string $msg): void {
        try { db()->prepare('INSERT INTO notifications (user_id,report_id,message) VALUES (?,?,?)')->execute([$uid, $rid, $msg]); }
        catch (Throwable $t) { error_log('notify failed: ' . $t->getMessage()); }
    }
    public static function notices(int $uid): array {
        $s = db()->prepare('SELECT message,sent_at FROM notifications WHERE user_id=? ORDER BY id DESC LIMIT 5'); $s->execute([$uid]); return $s->fetchAll();
    }
}
