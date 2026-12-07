<?php
declare(strict_types=1);

function module_ages(array $m): array
{
    return array_values(array_filter(array_map('trim', explode(',', (string) $m['ages']))));
}

function age_label(string $age): string
{
    return str_replace('-', '–', $age) . ' jaar';
}

/** Gepubliceerde modules, optioneel gefilterd op leeftijdsgroep. */
function published_modules(?string $age = null): array
{
    $mods = db_all('SELECT * FROM modules WHERE published = 1 ORDER BY sort_order, id');
    if ($age !== null && $age !== '') {
        $mods = array_values(array_filter($mods, fn($m) => in_array($age, module_ages($m), true)));
    }
    return $mods;
}

/** Leeftijdsgroepen waar minstens één gepubliceerde module in zit, in de volgorde van de config. */
function active_age_groups(): array
{
    $used = [];
    foreach (published_modules() as $m) {
        foreach (module_ages($m) as $a) {
            $used[$a] = true;
        }
    }
    return array_values(array_filter(config('age_groups', []), fn($a) => isset($used[$a])));
}

function module_by_slug(string $slug, bool $onlyPublished = true): ?array
{
    $m = db_one('SELECT * FROM modules WHERE slug = ?', [$slug]);
    if (!$m || ($onlyPublished && !$m['published'])) {
        return null;
    }
    return $m;
}

function content_path(string $slug): string
{
    return ROOT_DIR . '/content/modules/' . basename($slug) . '.json';
}

function module_content(array $m): ?array
{
    $p = content_path($m['slug']);
    if (!is_file($p)) {
        return null;
    }
    $data = json_decode((string) file_get_contents($p), true);
    return is_array($data) ? $data : null;
}

function module_stats(array $content): array
{
    $q = 0;
    $chapters = 0;
    foreach ($content['chapters'] ?? [] as $ch) {
        if (($ch['kind'] ?? '') !== 'practice') {
            $chapters++;
        }
        foreach ($ch['blocks'] as $b) {
            if ($b['type'] === 'q') {
                $q++;
            }
        }
    }
    return ['questions' => $q, 'chapters' => $chapters];
}

function has_access(?array $user, array $module): bool
{
    if ((int) $module['price_cents'] === 0) {
        return true;
    }
    if (!$user) {
        return false;
    }
    if (!empty($user['is_admin'])) {
        return true;
    }
    return (bool) db_one(
        "SELECT id FROM orders WHERE user_id = ? AND module_id = ? AND status = 'paid' LIMIT 1",
        [$user['id'], $module['id']]
    );
}

function owned_module_ids(?array $user): array
{
    if (!$user) {
        return [];
    }
    $rows = db_all("SELECT DISTINCT module_id FROM orders WHERE user_id = ? AND status = 'paid'", [$user['id']]);
    return array_map(fn($r) => (int) $r['module_id'], $rows);
}
