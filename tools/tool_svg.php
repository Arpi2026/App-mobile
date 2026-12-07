<?php
// CLI: php tools/tool_svg.php <icoon> <kleur> [grootte]  -> SVG op stdout (gebruikt door maak_pdf.js)
require __DIR__ . '/../app/helpers.php';
require __DIR__ . '/../app/icons.php';
$what = $argv[1] ?? 'ster';
if ($what === '--logo') { echo logo_svg((int) ($argv[2] ?? 48)); exit; }
echo tool_svg($what, $argv[2] ?? '#7B61FF', (int) ($argv[3] ?? 64));
