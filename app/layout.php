<?php
declare(strict_types=1);

function page_header(string $title, array $opt = []): void
{
    $user = current_user();
    $active = $opt['active'] ?? '';
    $desc = $opt['description'] ?? 'IXtasterk: korte, vrolijke lessen voor kinderen over zelfvertrouwen, keuzes maken en positief denken.';
    $body = $opt['body_class'] ?? '';
    $f = flash();
    $nav = [
        'modules' => ['index.php#modules', 'Modules'],
        'rugzak' => ['rugzak.php', 'Mijn rugzak'],
        'ouders' => ['ouders.php', 'Voor ouders'],
    ];
    ?>
<!DOCTYPE html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?= e($title) ?> · IXtasterk</title>
<meta name="description" content="<?= e($desc) ?>">
<link rel="stylesheet" href="<?= e(url('assets/css/site.css')) ?>?v=1">
<link rel="icon" href="data:image/svg+xml,<?= rawurlencode(logo_svg(48)) ?>">
</head>
<body class="<?= e($body) ?>">
<a class="skip" href="#inhoud">Naar de inhoud</a>
<header class="site-header">
  <div class="wrap header-inner">
    <a class="brand" href="<?= e(url('')) ?>"><?= logo_svg(40) ?><span>IX<b>tasterk</b></span></a>
    <button class="nav-toggle" aria-expanded="false" aria-controls="hoofdmenu" onclick="this.setAttribute('aria-expanded', this.getAttribute('aria-expanded')!=='true');document.body.classList.toggle('nav-open')">
      <span></span><span></span><span></span><span class="sr">Menu</span>
    </button>
    <nav id="hoofdmenu" class="main-nav" aria-label="Hoofdmenu">
      <?php foreach ($nav as $key => [$href, $label]): ?>
        <a href="<?= e(url($href)) ?>"<?= $active === $key ? ' aria-current="page"' : '' ?>><?= e($label) ?></a>
      <?php endforeach; ?>
      <?php if ($user): ?>
        <?php if (!empty($user['is_admin'])): ?><a href="<?= e(url('beheer/')) ?>">Beheer</a><?php endif; ?>
        <a class="btn btn-small btn-ghost" href="<?= e(url('account.php')) ?>">Mijn account</a>
      <?php else: ?>
        <a class="btn btn-small btn-ghost" href="<?= e(url('inloggen.php')) ?>">Inloggen</a>
      <?php endif; ?>
    </nav>
  </div>
</header>
<main id="inhoud">
<?php if ($f): ?>
  <div class="wrap"><div class="flash flash-<?= e($f['type']) ?>" role="status"><?= e($f['msg']) ?></div></div>
<?php endif;
}

function page_footer(): void
{
    ?>
</main>
<footer class="site-footer">
  <div class="wrap footer-inner">
    <div>
      <a class="brand brand-light" href="<?= e(url('')) ?>"><?= logo_svg(34) ?><span>IX<b>tasterk</b></span></a>
      <p class="muted-light">Lessen die kinderen laten ontdekken wat er in ze zit.<br>Gemaakt in Nederland, gehost in Europa.</p>
    </div>
    <nav aria-label="Voettekst">
      <a href="<?= e(url('ouders.php')) ?>">Voor ouders</a>
      <a href="<?= e(url('privacy.php')) ?>">Privacy</a>
      <a href="<?= e(url('voorwaarden.php')) ?>">Voorwaarden</a>
      <a href="mailto:<?= e((string) config('contact_email')) ?>">Contact</a>
    </nav>
  </div>
  <div class="wrap footnote">© <?= date('Y') ?> IXtasterk. Educatieve lessen, geen psychologische test of behandeling.</div>
</footer>
</body>
</html>
<?php
}

function module_card(array $m, bool $owned = false): string
{
    $ages = implode(' · ', array_map('age_label', module_ages($m)));
    $price = (int) $m['price_cents'] === 0 ? 'Gratis' : euro((int) $m['price_cents']);
    ob_start(); ?>
  <a class="module-card" href="<?= e(url('module.php?m=' . urlencode($m['slug']))) ?>" style="--c: <?= e($m['color']) ?>">
    <div class="module-card-top">
      <div class="tool-bubble"><?= tool_svg($m['tool_icon'], $m['color'], 72) ?></div>
      <span class="age-pill"><?= e($ages) ?></span>
    </div>
    <h3><?= e($m['title']) ?></h3>
    <p><?= e($m['tagline']) ?></p>
    <div class="module-card-foot">
      <span class="tool-name">Tool: <?= e($m['tool_name']) ?></span>
      <?php if ($owned): ?><span class="price owned">✓ Van jou</span><?php else: ?><span class="price"><?= e($price) ?></span><?php endif; ?>
    </div>
  </a>
<?php
    return (string) ob_get_clean();
}
