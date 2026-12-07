<?php
declare(strict_types=1);

function db(): PDO
{
    static $pdo = null;
    if ($pdo === null) {
        $c = config('db');
        $pdo = new PDO($c['dsn'], $c['user'] ?? null, $c['pass'] ?? null, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]);
        if (db_driver($pdo) === 'sqlite') {
            $pdo->exec('PRAGMA foreign_keys = ON');
        }
    }
    return $pdo;
}

function db_driver(?PDO $pdo = null): string
{
    return ($pdo ?? db())->getAttribute(PDO::ATTR_DRIVER_NAME);
}

function db_all(string $sql, array $params = []): array
{
    $st = db()->prepare($sql);
    $st->execute($params);
    return $st->fetchAll();
}

function db_one(string $sql, array $params = []): ?array
{
    $st = db()->prepare($sql);
    $st->execute($params);
    $row = $st->fetch();
    return $row === false ? null : $row;
}

function db_run(string $sql, array $params = []): int
{
    $st = db()->prepare($sql);
    $st->execute($params);
    return $st->rowCount();
}

function db_tables_exist(): bool
{
    try {
        db()->query('SELECT 1 FROM modules LIMIT 1');
        return true;
    } catch (PDOException $e) {
        return false;
    }
}

function db_create_schema(): void
{
    $sqlite = db_driver() === 'sqlite';
    $id = $sqlite ? 'INTEGER PRIMARY KEY AUTOINCREMENT' : 'INT UNSIGNED AUTO_INCREMENT PRIMARY KEY';
    $ref = $sqlite ? 'INTEGER' : 'INT UNSIGNED';
    $tail = $sqlite ? '' : ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';
    $text = $sqlite ? 'TEXT' : 'TEXT';
    $str = fn(int $n) => $sqlite ? 'TEXT' : "VARCHAR($n)";

    db()->exec("CREATE TABLE IF NOT EXISTS users (
        id $id,
        email {$str(190)} NOT NULL UNIQUE,
        password_hash {$str(255)} NOT NULL,
        is_admin INTEGER NOT NULL DEFAULT 0,
        created_at {$str(25)} NOT NULL
    )$tail");

    db()->exec("CREATE TABLE IF NOT EXISTS modules (
        id $id,
        slug {$str(100)} NOT NULL UNIQUE,
        title {$str(150)} NOT NULL,
        tagline {$str(255)} NOT NULL DEFAULT '',
        description $text,
        ages {$str(100)} NOT NULL DEFAULT '',
        price_cents INTEGER NOT NULL DEFAULT 0,
        tool_name {$str(100)} NOT NULL DEFAULT '',
        tool_icon {$str(40)} NOT NULL DEFAULT 'ster',
        color {$str(7)} NOT NULL DEFAULT '#7B61FF',
        published INTEGER NOT NULL DEFAULT 0,
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at {$str(25)} NOT NULL
    )$tail");

    db()->exec("CREATE TABLE IF NOT EXISTS orders (
        id $id,
        user_id $ref NOT NULL,
        module_id $ref NOT NULL,
        amount_cents INTEGER NOT NULL,
        status {$str(20)} NOT NULL DEFAULT 'open',
        mollie_id {$str(40)},
        created_at {$str(25)} NOT NULL,
        paid_at {$str(25)},
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (module_id) REFERENCES modules(id)
    )$tail");
}
