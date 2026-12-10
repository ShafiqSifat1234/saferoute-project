<?php
declare(strict_types=1);
session_start(['cookie_httponly' => true, 'cookie_samesite' => 'Lax']);
$GLOBALS['cfg'] = require __DIR__ . '/../config.php';
function db(): PDO {
    static $pdo; $c = $GLOBALS['cfg'];
    return $pdo ??= new PDO($c['dsn'], $c['user'], $c['pass'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false]);
}
function e($s): string { return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8'); }
function user(): ?array { return $_SESSION['user'] ?? null; }
function csrf(): string { return $_SESSION['csrf'] ??= bin2hex(random_bytes(16)); }
function check_csrf(): void {
    if (!hash_equals(csrf(), (string)($_POST['csrf'] ?? ''))) { http_response_code(400); exit('Bad request'); }
}
function flash(?string $m = null): ?string {
    if ($m !== null) { $_SESSION['flash'] = $m; return null; }
    $x = $_SESSION['flash'] ?? null; unset($_SESSION['flash']); return $x;
}
function go(string $to): never { header('Location: ' . $to); exit; }
/** Server-side role gate for every protected page/action. */
function need(array $roles = []): array {
    $u = user(); if (!$u) go('?p=login');
    if ($roles && !in_array($u['role'], $roles, true)) { http_response_code(403); exit('Forbidden'); }
    return $u;
}
