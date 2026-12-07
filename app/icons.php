<?php
declare(strict_types=1);

/** Beschikbare rugzak-tools (sleutel => naam voor in het beheer). */
function tool_icon_options(): array
{
    return [
        'kompas' => 'Kompas', 'ster' => 'Ster', 'vonk' => 'Vonk', 'wegwijzer' => 'Wegwijzer',
        'speldje' => 'Speldje', 'verrekijker' => 'Verrekijker', 'lamp' => 'Lamp', 'schild' => 'Schild',
        'sleutel' => 'Sleutel', 'raket' => 'Raket', 'hart' => 'Hart', 'vergrootglas' => 'Vergrootglas',
    ];
}

/** Tekent een rugzak-tool als SVG. $c = hoofdkleur van de module. */
function tool_svg(string $key, string $c = '#7B61FF', int $size = 64, string $title = ''): string
{
    $c = preg_match('/^#[0-9a-fA-F]{6}$/', $c) ? $c : '#7B61FF';
    $ink = '#1D2B5C';
    $s = 'stroke="' . $ink . '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
    $shapes = match ($key) {
        'kompas' => "<circle cx='32' cy='32' r='24' fill='#fff' $s/><circle cx='32' cy='32' r='18' fill='$c' fill-opacity='.18'/>"
            . "<path d='M32 14 L38 32 L32 50 L26 32 Z' fill='$c' $s/><path d='M26 32 L32 50 L38 32 Z' fill='#fff' $s/><circle cx='32' cy='32' r='3' fill='$ink'/>"
            . "<path d='M32 6v4M32 54v4M6 32h4M54 32h4' $s/>",
        'ster' => "<path d='M32 6l7.6 15.6 17.2 2.4-12.5 12.1 3 17.1L32 45.1 16.7 53.2l3-17.1L7.2 24l17.2-2.4z' fill='$c' $s/>"
            . "<path d='M24 28c2-3 5-4 8-4' stroke='#fff' stroke-width='3' stroke-linecap='round' fill='none' opacity='.8'/>",
        'vonk' => "<path d='M32 4c2 14 8 20 24 24-16 4-22 10-24 32-2-22-8-28-24-32 16-4 22-10 24-24z' fill='$c' $s/>"
            . "<path d='M52 8l2 5 5 2-5 2-2 5-2-5-5-2 5-2z' fill='#FFC845' $s/>",
        'wegwijzer' => "<path d='M30 8h4v50h-4z' fill='#C98A4B' $s/><path d='M14 14h30l8 7-8 7H14z' fill='$c' $s/>"
            . "<path d='M50 32H22l-8 7 8 7h28z' fill='#FFC845' $s/><path d='M22 58h20' $s/>",
        'speldje' => "<circle cx='32' cy='34' r='22' fill='$c' $s/><circle cx='32' cy='34' r='15' fill='#fff' fill-opacity='.25'/>"
            . "<path d='M32 46s-11-6.5-11-14a6 6 0 0 1 11-3.3A6 6 0 0 1 43 32c0 7.5-11 14-11 14z' fill='#fff' $s/><path d='M24 8l8 6 8-6' fill='none' $s/>",
        'verrekijker' => "<path d='M14 20h12v8H14zM38 20h12v8H38z' fill='$ink'/><rect x='8' y='26' width='22' height='26' rx='9' fill='$c' $s/>"
            . "<rect x='34' y='26' width='22' height='26' rx='9' fill='$c' $s/><path d='M30 34h4' $s/><circle cx='19' cy='42' r='5' fill='#fff' $s/><circle cx='45' cy='42' r='5' fill='#fff' $s/>",
        'lamp' => "<path d='M32 6a18 18 0 0 0-10 33c2 2 3 4 3 7h14c0-3 1-5 3-7A18 18 0 0 0 32 6z' fill='$c' $s/>"
            . "<path d='M25 50h14M27 56h10' $s/><path d='M28 30l4 4 4-4' fill='none' stroke='#fff' stroke-width='3' stroke-linecap='round'/><path d='M32 34v10' stroke='#fff' stroke-width='3'/>",
        'schild' => "<path d='M32 6l22 8v16c0 14-10 24-22 28C20 54 10 44 10 30V14z' fill='$c' $s/><path d='M22 32l7 7 13-14' fill='none' stroke='#fff' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'/>",
        'sleutel' => "<circle cx='20' cy='24' r='12' fill='$c' $s/><circle cx='20' cy='24' r='4' fill='#fff' $s/><path d='M28 32l24 24M44 48l5-5M50 54l5-5' fill='none' $s/>",
        'raket' => "<path d='M32 4c10 8 14 20 12 34H20C18 24 22 12 32 4z' fill='$c' $s/><circle cx='32' cy='22' r='5' fill='#fff' $s/>"
            . "<path d='M20 38l-8 10 10-2M44 38l8 10-10-2' fill='#FFC845' $s/><path d='M27 44c0 6 5 12 5 12s5-6 5-12' fill='#FF6B5B' $s/>",
        'hart' => "<path d='M32 54S8 40 8 24a12 12 0 0 1 24-4 12 12 0 0 1 24 4c0 16-24 30-24 30z' fill='$c' $s/>",
        'vergrootglas' => "<circle cx='27' cy='27' r='17' fill='#fff' $s/><circle cx='27' cy='27' r='11' fill='$c' fill-opacity='.3'/><path d='M40 40l16 16' stroke='$ink' stroke-width='7' stroke-linecap='round'/>",
        default => "<circle cx='32' cy='32' r='24' fill='$c' $s/>",
    };
    $t = $title !== '' ? '<title>' . e($title) . '</title>' : '';
    $aria = $title !== '' ? 'role="img"' : 'aria-hidden="true"';
    return "<svg class='tool-svg' $aria width='$size' height='$size' viewBox='0 0 64 64' xmlns='http://www.w3.org/2000/svg'>$t$shapes</svg>";
}

function logo_svg(int $h = 40): string
{
    return "<svg class='logo-mark' height='$h' viewBox='0 0 48 48' aria-hidden='true' xmlns='http://www.w3.org/2000/svg'>"
        . "<rect x='2' y='2' width='44' height='44' rx='14' fill='#1D2B5C'/>"
        . "<path d='M24 9l4.2 8.6 9.4 1.3-6.8 6.6 1.6 9.4L24 30.5l-8.4 4.4 1.6-9.4-6.8-6.6 9.4-1.3z' fill='#FFC845'/>"
        . "<path d='M15 40h18' stroke='#19B5A5' stroke-width='3.5' stroke-linecap='round'/></svg>";
}

/** Rugzak-illustratie. $tools = lijst [icon, kleur] die eruit steken. */
function backpack_svg(int $w = 320): string
{
    return "<svg class='backpack-svg' width='$w' viewBox='0 0 320 340' aria-hidden='true' xmlns='http://www.w3.org/2000/svg'>"
        . "<ellipse cx='160' cy='322' rx='110' ry='12' fill='#1D2B5C' opacity='.12'/>"
        . "<path d='M118 60c0-30 84-30 84 0' fill='none' stroke='#1D2B5C' stroke-width='10' stroke-linecap='round'/>"
        . "<g transform='translate(92 20) rotate(-14 32 32)'>" . tool_inner('kompas', '#7B61FF') . "</g>"
        . "<g transform='translate(170 6) rotate(10 32 32)'>" . tool_inner('ster', '#FF6B5B') . "</g>"
        . "<g transform='translate(130 0)'>" . tool_inner('lamp', '#FFC845') . "</g>"
        . "<rect x='60' y='60' width='200' height='250' rx='60' fill='#19B5A5' stroke='#1D2B5C' stroke-width='5'/>"
        . "<path d='M60 130c40 18 160 18 200 0' fill='none' stroke='#1D2B5C' stroke-width='5'/>"
        . "<rect x='95' y='170' width='130' height='100' rx='28' fill='#13998B' stroke='#1D2B5C' stroke-width='5'/>"
        . "<path d='M120 200h80' stroke='#1D2B5C' stroke-width='5' stroke-linecap='round'/>"
        . "<circle cx='160' cy='200' r='9' fill='#FFC845' stroke='#1D2B5C' stroke-width='4'/>"
        . "<path d='M60 150c-26 6-30 60-14 110M260 150c26 6 30 60 14 110' fill='none' stroke='#1D2B5C' stroke-width='5' stroke-linecap='round'/>"
        . "<circle cx='105' cy='100' r='6' fill='#fff' opacity='.6'/><circle cx='122' cy='92' r='3' fill='#fff' opacity='.6'/>"
        . "</svg>";
}

function tool_inner(string $key, string $c): string
{
    $svg = tool_svg($key, $c, 64);
    return preg_replace('~^<svg[^>]*>|</svg>$~', '', $svg);
}
