<?php
declare(strict_types=1);

function e(?string $s): string
{
    return htmlspecialchars((string) $s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function now(): string
{
    return gmdate('Y-m-d H:i:s');
}

function url(string $path = ''): string
{
    return rtrim((string) config('base_url'), '/') . '/' . ltrim($path, '/');
}

function redirect(string $path): never
{
    header('Location: ' . (str_starts_with($path, 'http') ? $path : url($path)));
    exit;
}

function euro(int $cents): string
{
    return '€ ' . number_format($cents / 100, 2, ',', '.');
}

function csrf_token(): string
{
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf'];
}

function csrf_field(): string
{
    return '<input type="hidden" name="csrf" value="' . e(csrf_token()) . '">';
}

function csrf_check(): void
{
    if (!hash_equals($_SESSION['csrf'] ?? '', (string) ($_POST['csrf'] ?? ''))) {
        http_response_code(400);
        exit('Het formulier is verlopen. Ga terug en probeer het opnieuw.');
    }
}

function flash(?string $msg = null, string $type = 'ok'): ?array
{
    if ($msg !== null) {
        $_SESSION['flash'] = ['msg' => $msg, 'type' => $type];
        return null;
    }
    $f = $_SESSION['flash'] ?? null;
    unset($_SESSION['flash']);
    return $f;
}

function current_user(): ?array
{
    static $user = false;
    if ($user === false) {
        $user = isset($_SESSION['uid']) ? db_one('SELECT * FROM users WHERE id = ?', [$_SESSION['uid']]) : null;
    }
    return $user;
}

function login_user(int $id): void
{
    session_regenerate_id(true);
    $_SESSION['uid'] = $id;
}

function require_login(): array
{
    $u = current_user();
    if (!$u) {
        $_SESSION['after_login'] = $_SERVER['REQUEST_URI'] ?? '/';
        flash('Log eerst in met je ouderaccount.', 'info');
        redirect('inloggen.php');
    }
    return $u;
}

function require_admin(): array
{
    $u = require_login();
    if (empty($u['is_admin'])) {
        http_response_code(403);
        exit('Geen toegang.');
    }
    return $u;
}

/** Eenvoudige rem op inlogpogingen per sessie. */
function too_many_attempts(string $key, int $max = 8, int $window = 900): bool
{
    $now = time();
    $list = array_filter($_SESSION['attempts'][$key] ?? [], fn($t) => $t > $now - $window);
    $_SESSION['attempts'][$key] = $list;
    return count($list) >= $max;
}

function note_attempt(string $key): void
{
    $_SESSION['attempts'][$key][] = time();
}
