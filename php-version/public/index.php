<?php
declare(strict_types=1);
require __DIR__ . '/../src/bootstrap.php';
require __DIR__ . '/../src/Workflow.php';
require __DIR__ . '/../src/Reports.php';

$p = $_GET['p'] ?? 'home';
$post = $_SERVER['REQUEST_METHOD'] === 'POST';
if ($post) check_csrf();

function layout(string $title, string $body): void {
    $u = user(); $f = flash();
    echo '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">';
    echo '<title>' . e($title) . ' – SafeRoute</title><style>
    body{font:15px/1.5 system-ui,sans-serif;margin:0;background:#f4f7f9;color:#16262e}
    header{background:#fff;border-bottom:1px solid #d4dfe5;padding:10px 16px;display:flex;gap:14px;flex-wrap:wrap;align-items:center}
    header a{color:#1d6b7e;text-decoration:none} .w{background:#fff3dc;color:#6b4500;padding:8px 16px;font-size:13px}
    main{max-width:960px;margin:16px auto;padding:0 16px}.c{background:#fff;border:1px solid #d4dfe5;border-radius:10px;padding:14px;margin-bottom:14px}
    label{display:block;margin-top:8px;font-size:13px;color:#5b6f7a} input,select,textarea{width:100%;padding:8px;border:1px solid #d4dfe5;border-radius:6px;font:inherit}
    button{background:#1d6b7e;color:#fff;border:0;padding:8px 14px;border-radius:6px;margin-top:8px;cursor:pointer;font:inherit}
    table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:6px;border-bottom:1px solid #e3eaee}.err{color:#b3261e}.f{background:#e5f4ea;padding:8px;border-radius:6px}
    </style></head><body><header><b>SafeRoute</b>';
    if ($u) {
        echo '<a href="?p=list">' . ($u['role'] === 'resident' ? 'My reports' : 'Reports') . '</a>';
        if ($u['role'] === 'resident') echo '<a href="?p=new">Report incident</a>';
        if (in_array($u['role'], ['operator','supervisor','admin'], true)) echo '<a href="?p=dash">Dashboard</a>';
        echo '<span style="margin-left:auto">' . e($u['name']) . ' (' . e($u['role']) . ') <a href="?p=logout">Log out</a></span>';
    }
    echo '</header><div class="w">Academic prototype – not an emergency dispatch service. In a real emergency, contact your official emergency number.</div><main>';
    if ($f) echo '<p class="f">' . e($f) . '</p>';
    echo $body . '</main></body></html>';
}
function hidden(): string { return '<input type="hidden" name="csrf" value="' . e(csrf()) . '">'; }

switch ($p) {
case 'login':
    $err = '';
    if ($post) {
        $s = db()->prepare('SELECT * FROM users WHERE email=?'); $s->execute([trim($_POST['email'] ?? '')]); $row = $s->fetch();
        if ($row && password_verify($_POST['password'] ?? '', $row['password_hash'])) {
            session_regenerate_id(true);
            $_SESSION['user'] = ['id'=>(int)$row['id'],'name'=>$row['name'],'role'=>$row['role'],'unit_id'=>$row['unit_id'] !== null ? (int)$row['unit_id'] : null];
            go('?p=list');
        }
        $err = 'Invalid email or password.';
    }
    layout('Log in', '<div class="c" style="max-width:380px"><h2>Log in</h2><form method="post">' . hidden() .
        '<label>Email<input name="email" type="email" required></label><label>Password<input name="password" type="password" required></label>' .
        '<p class="err">' . e($err) . '</p><button>Log in</button> <a href="?p=register">Register as resident</a></form></div>');
    break;

case 'register':
    $err = '';
    if ($post) {
        $n = trim($_POST['name'] ?? ''); $m = trim($_POST['email'] ?? ''); $pw = $_POST['password'] ?? '';
        if ($n === '' || !filter_var($m, FILTER_VALIDATE_EMAIL) || strlen($pw) < 8) $err = 'Enter a name, a valid email and a password of 8+ characters.';
        else try {
            db()->prepare("INSERT INTO users (name,email,password_hash,role) VALUES (?,?,?,'resident')")->execute([$n, $m, password_hash($pw, PASSWORD_DEFAULT)]);
            flash('Account created. Please log in.'); go('?p=login');
        } catch (PDOException $x) { $err = 'That email is already registered.'; }
    }
    layout('Register', '<div class="c" style="max-width:380px"><h2>Create resident account</h2><form method="post">' . hidden() .
        '<label>Name<input name="name" required></label><label>Email<input name="email" type="email" required></label>' .
        '<label>Password (8+ chars)<input name="password" type="password" required></label><p class="err">' . e($err) . '</p><button>Register</button></form></div>');
    break;

case 'logout': $_SESSION = []; session_destroy(); go('?p=login');

case 'new':
    $u = need(['resident']); $errs = [];
    if ($post) {
        [$ref, $errs] = Reports::submit($u, $_POST);
        if ($ref) { flash("Report saved. Your reference number is $ref."); go('?p=list'); }
    }
    $o = '';
    foreach (Reports::CATEGORIES as $c) $o .= '<option' . (($_POST['category'] ?? '') === $c ? ' selected' : '') . '>' . e($c) . '</option>';
    layout('Report incident', '<div class="c"><h2>Report an incident</h2><form method="post">' . hidden() .
        '<label>Category<select name="category"><option value="">Select…</option>' . $o . '</select></label>' .
        '<label>Description<textarea name="description" rows="4">' . e($_POST['description'] ?? '') . '</textarea></label>' .
        '<label>Location<input name="location" value="' . e($_POST['location'] ?? '') . '"></label>' .
        '<label>When did it occur? (optional)<input name="occurred_at" type="datetime-local"></label>' .
        '<p class="err">' . implode('<br>', array_map('e', $errs)) . '</p><button>Submit report</button></form></div>');
    break;

case 'list':
    $u = need();
    $rows = Reports::search($u, trim($_GET['q'] ?? ''), $_GET['s'] ?? '');
    $so = '<option value="">All statuses</option>';
    foreach (Workflow::STATUSES as $s) $so .= '<option' . (($_GET['s'] ?? '') === $s ? ' selected' : '') . '>' . e($s) . '</option>';
    $t = '<div class="c"><h2>' . ($u['role'] === 'resident' ? 'My reports' : 'Incident reports') . '</h2><form method="get"><input type="hidden" name="p" value="list">' .
         '<input name="q" placeholder="Search…" value="' . e($_GET['q'] ?? '') . '"><select name="s">' . $so . '</select><button>Filter</button></form><table>' .
         '<tr><th>Ref</th><th>Category</th><th>Location</th><th>Status</th><th>Priority</th></tr>';
    foreach ($rows as $r) $t .= '<tr><td><a href="?p=view&id=' . (int)$r['id'] . '">' . e($r['ref']) . '</a></td><td>' . e($r['category']) . '</td><td>' .
        e($r['location']) . '</td><td>' . e($r['status']) . '</td><td>' . e($r['priority'] ?? '—') . '</td></tr>';
    $t .= '</table>' . ($rows ? '' : '<p>No reports to show.</p>') . '</div>';
    if ($u['role'] === 'resident') {
        $t .= '<div class="c"><h2>Notifications</h2>';
        foreach (Reports::notices($u['id']) as $n) $t .= '<p>' . e($n['sent_at']) . ' – ' . e($n['message']) . '</p>';
        $t .= '</div>';
    }
    layout('Reports', $t);
    break;

case 'view':
    $u = need(); $id = (int)($_GET['id'] ?? 0);
    if ($post) {
        $a = $_POST['action'] ?? '';
        $ok = match ($a) {
            'move'   => Reports::move($u, $id, (string)($_POST['to'] ?? '')),
            'assign' => Reports::assign($u, $id, (int)($_POST['unit'] ?? 0), (string)($_POST['priority'] ?? '')),
            'prio'   => Reports::setPriority($u, $id, (string)($_POST['priority'] ?? '')),
            default  => false,
        };
        flash($ok ? 'Saved.' : 'Not allowed or invalid request.'); go("?p=view&id=$id");
    }
    $r = Reports::find($u, $id);
    if (!$r) { http_response_code(404); layout('Not found', '<div class="c">Report not found.</div>'); break; }
    $b = '<div class="c"><h2>' . e($r['ref']) . ' – ' . e($r['status']) . '</h2><p><b>' . e($r['category']) . '</b> · ' . e($r['location']) . '</p><p>' .
         nl2br(e($r['description'])) . '</p><p>Priority: ' . e($r['priority'] ?? '—') . ' · Unit: ' . e($r['unit_name'] ?? '—') . '</p>';
    $to = Workflow::NEXT[$r['status']] ?? null;
    if ($to && Workflow::canMove($u['role'], $r['status'], $to, Reports::canSee($u, $r)))
        $b .= '<form method="post">' . hidden() . '<input type="hidden" name="action" value="move"><input type="hidden" name="to" value="' . e($to) . '"><button>Mark as ' . e($to) . '</button></form>';
    if (Workflow::canAssign($u['role'], $r['status'])) {
        $uo = ''; foreach (db()->query('SELECT id,name FROM response_units WHERE active=1') as $x) $uo .= '<option value="' . (int)$x['id'] . '">' . e($x['name']) . '</option>';
        $po = ''; foreach (Workflow::PRIORITIES as $x) $po .= '<option>' . e($x) . '</option>';
        $b .= '<form method="post">' . hidden() . '<input type="hidden" name="action" value="assign"><label>Response unit<select name="unit">' . $uo .
              '</select></label><label>Priority<select name="priority">' . $po . '</select></label><button>Assign</button></form>';
    }
    $b .= '</div><div class="c"><h2>Audit history</h2>';
    foreach (Reports::history($id) as $h) $b .= '<p>' . e($h['note']) . '<br><small>' . e($h['name']) . ' · ' . e($h['created_at']) . '</small></p>';
    layout('Report ' . $r['ref'], $b . '</div>');
    break;

case 'dash':
    need(['operator','supervisor','admin']); $b = '<div class="c"><h2>Management summary</h2>';
    foreach (Reports::summary() as $title => $data) {
        $b .= '<h3>By ' . e($title) . '</h3><table>'; foreach ($data as $k => $n) $b .= '<tr><td>' . e($k) . '</td><td>' . (int)$n . '</td></tr>'; $b .= '</table>';
    }
    layout('Dashboard', $b . '</div>');
    break;

default: go(user() ? '?p=list' : '?p=login');
}
