<?php
declare(strict_types=1);

const APP_DIR = __DIR__;
define('ROOT_DIR', dirname(__DIR__));

$configFile = APP_DIR . '/config.php';
if (!is_file($configFile)) {
    http_response_code(500);
    exit('app/config.php ontbreekt. Kopieer app/config.example.php naar app/config.php en vul het in.');
}
$GLOBALS['config'] = require $configFile;

function config(string $key, $default = null)
{
    return $GLOBALS['config'][$key] ?? $default;
}

ini_set('session.cookie_httponly', '1');
ini_set('session.use_strict_mode', '1');
session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
    'httponly' => true,
    'samesite' => 'Lax',
]);
session_name('ixtasterk');
session_start();

header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: strict-origin-when-cross-origin');
header('X-Frame-Options: SAMEORIGIN');

require APP_DIR . '/db.php';
require APP_DIR . '/helpers.php';
require APP_DIR . '/catalog.php';
require APP_DIR . '/icons.php';
require APP_DIR . '/layout.php';
