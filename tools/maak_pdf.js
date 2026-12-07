#!/usr/bin/env node
// Maakt een printbare pdf van een module, uit dezelfde bron als de online versie.
// Gebruik: node tools/maak_pdf.js <slug> [uit.pdf]
//   leest content/modules/<slug>.json en content/catalogus.json, schrijft content/pdf/<slug>.pdf
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const slug = process.argv[2];
if (!slug) { console.error('Gebruik: node tools/maak_pdf.js <slug> [uit.pdf]'); process.exit(1); }
const out = path.resolve(process.argv[3] || path.join(root, 'content/pdf', slug + '.pdf'));
const mod = JSON.parse(fs.readFileSync(path.join(root, 'content/modules', slug + '.json'), 'utf8'));
const meta = JSON.parse(fs.readFileSync(path.join(root, 'content/catalogus.json'), 'utf8')).find(m => m.slug === slug) || {};
const C = meta.color || '#7B61FF';
const INK = '#1D2B5C';

const mix = (hex, pct) => { // meng met wit
  const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const m = v => Math.round(v + (255 - v) * pct).toString(16).padStart(2, '0');
  return '#' + m(r) + m(g) + m(b);
};
const TINT = mix(C, 0.88), TINT2 = mix(C, 0.7);
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const md = s => esc(s).replace(/&lt;strong&gt;/g, '<strong>').replace(/&lt;\/strong&gt;/g, '</strong>').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
const php = (...a) => execFileSync('php', [path.join(root, 'tools/tool_svg.php'), ...a]).toString();
const toolSvg = (size) => php(meta.tool_icon || 'ster', C, String(size));
const beeld = n => { const p = path.join(root, 'public/assets/img/beelden', n + '.svg'); return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : ''; };
const font = f => 'file://' + path.join(root, 'public/assets/fonts', f);
const qn = id => String(parseInt(id.replace(/\D/g, ''), 10));
const ages = (meta.ages || '8-12').split(',').map(a => a.trim());
const ageText = ages.length ? `${ages[0].split('-')[0]}–${ages[ages.length - 1].split('-')[1]} jaar` : '';
const isAffirmation = h => /^<strong>[^]*<\/strong>$/.test(h.trim()) && !h.includes('</strong>', h.indexOf('</strong>') + 1 - 0 + 9) ;
const STAR = `<svg viewBox="0 0 24 24" width="22" height="22"><path d="M12 2l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17l-5.9 3 1.2-6.5L2.5 8.9 9.1 8z" fill="#FFC845" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
const BULB = `<svg viewBox="0 0 24 24" width="20" height="20"><path d="M12 2a7 7 0 0 0-4 12.7c.7.6 1 1.4 1 2.3h6c0-.9.3-1.7 1-2.3A7 7 0 0 0 12 2z" fill="#FFC845" stroke="${INK}" stroke-width="1.6"/><path d="M9.5 20h5M10.5 22.5h3" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/></svg>`;

const css = `
@font-face{font-family:Nunito;src:url(${font('nunito-latin.woff2')}) format('woff2');font-weight:400 900;unicode-range:U+0000-00FF,U+2000-206F,U+20AC,U+2022}
@font-face{font-family:Nunito;src:url(${font('nunito-latin-ext.woff2')}) format('woff2');font-weight:400 900}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;font-family:Nunito,sans-serif;color:${INK};font-size:11.6pt;line-height:1.55}
strong{font-weight:800}
p{margin:0 0 2.6mm}
`;

// ---------- voorkant ----------
const cover = `<!DOCTYPE html><html lang="nl"><head><meta charset="utf-8"><style>${css}
@page{size:A4;margin:0}
.cover{position:relative;width:210mm;height:297mm;overflow:hidden;background:${C};color:#fff}
.blob{position:absolute;border-radius:50%;background:#fff;opacity:.10}
.top{position:absolute;top:16mm;left:18mm;right:18mm;display:flex;justify-content:space-between;align-items:center}
.brand{display:flex;align-items:center;gap:3mm;font-size:17pt;font-weight:900;letter-spacing:.2px}
.brand b{color:#FFC845}
.pill{background:#fff;color:${INK};font-weight:800;border-radius:20mm;padding:2mm 5mm;font-size:11pt}
.hero{position:absolute;top:52mm;left:0;right:0;text-align:center}
.disc{width:98mm;height:98mm;margin:0 auto;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 4mm 0 rgba(0,0,0,.12)}
h1{font-size:44pt;line-height:1.05;font-weight:900;margin:13mm 18mm 4mm;letter-spacing:-.5px}
.tag{font-size:15pt;margin:0 30mm;opacity:.95;line-height:1.4}
.bottom{position:absolute;left:0;right:0;bottom:0;height:52mm;background:#fff;color:${INK};border-radius:60% 60% 0 0/30mm 30mm 0 0;display:flex;align-items:flex-end;justify-content:space-between;padding:0 18mm 16mm}
.bottom .k{font-size:9pt;text-transform:uppercase;letter-spacing:1.5px;color:${C};font-weight:900}
.bottom .v{font-size:14pt;font-weight:900}
</style></head><body><div class="cover">
<div class="blob" style="width:140mm;height:140mm;top:-50mm;right:-50mm"></div>
<div class="blob" style="width:70mm;height:70mm;top:150mm;left:-25mm"></div>
<div class="blob" style="width:30mm;height:30mm;top:40mm;left:30mm"></div>
<div class="top"><div class="brand">${php('--logo', '46')}<span>IX<b>tasterk</b></span></div><div class="pill">${esc(ageText)}</div></div>
<div class="hero"><div class="disc">${toolSvg(250)}</div>
<h1>${esc(mod.title)}</h1><div class="tag">${esc(meta.tagline || '')}</div></div>
<div class="bottom"><div><div class="k">Werkboek</div><div class="v">Lezen · kiezen · ontdekken</div></div>
<div style="text-align:right"><div class="k">Jouw rugzak-tool</div><div class="v">${esc(meta.tool_name || '')}</div></div></div>
</div></body></html>`;

// ---------- binnenwerk ----------
let body = '', answers = '', chapNo = 0;
for (const ch of mod.chapters) {
  const practice = ch.kind === 'practice';
  if (!practice) chapNo++;
  body += `<section class="chapter"><div class="opener"><div><div class="label">${practice ? 'Oefenen' : 'Hoofdstuk ' + chapNo}</div><h2>${esc(ch.title)}</h2></div><div class="mini">${toolSvg(70)}</div></div>`;
  if (practice) body += `<div class="tip">${BULB}<span>Elke situatie heeft twee stappen. Dek het stuk onder <b>Nieuwe informatie</b> af met een vel papier tot je stap 1 hebt gekozen.</span></div>`;
  let inPractice2 = false, pendingVisual = '';
  for (const b of ch.blocks) {
    if (practice && b.type === 'p' && /^Elke situatie heeft twee stappen/.test(b.html)) continue;
    if (b.type === 'visual') { pendingVisual += `<div class="beeld">${beeld(b.name)}</div>`; continue; }
    if (pendingVisual && b.type !== 'q') { body += pendingVisual; pendingVisual = ''; }
    const keepOpen = pendingVisual ? '<div class="keep">' + pendingVisual : '';
    const keepClose = pendingVisual ? '</div>' : '';
    pendingVisual = '';
    if (b.type === 'h') { body += `<h3>${b.extra ? '<span class="extra">Extra</span>' : ''}${esc(b.text)}</h3>`; inPractice2 = false; }
    else if (b.type === 'sub') {
      if (practice && b.text === 'Nieuwe informatie') { body += `<div class="step"><span>Stap 2</span> Nieuwe informatie</div>`; inPractice2 = true; }
      else body += `<h4>${esc(b.text)}</h4>`;
    }
    else if (b.type === 'p') {
      const h = b.html.trim();
      if (/^<strong>/.test(h) && /<\/strong>$/.test(h) && (h.match(/<strong>/g) || []).length === 1) body += `<div class="power">${STAR}<span>${h.replace(/<\/?strong>/g, '')}</span></div>`;
      else body += `<p>${md(h)}</p>`;
    }
    else if (b.type === 'list') body += `<ul>${b.items.map(i => `<li>${md(i)}</li>`).join('')}</ul>`;
    else if (b.type === 'q') {
      body += keepOpen + `<div class="q"><div class="qh"><span class="num">${qn(b.id)}</span><span class="qp">${esc(b.prompt)}</span></div>`
        + (b.instruction ? `<div class="instr">${esc(b.instruction)}</div>` : '')
        + `<div class="opts">${b.options.map(o => `<div class="opt"><span class="let">${o.key}</span><span>${esc(o.text)}</span></div>`).join('')}</div>`
        + `<div class="see">Zet een kruisje door jouw letter · uitleg achterin bij vraag ${qn(b.id)}</div></div>` + keepClose;
      answers += `<div class="ans"><div class="qh"><span class="num">${qn(b.id)}</span><span class="qp">${esc(b.prompt)}</span></div>`
        + b.options.map(o => `<div class="aopt"><span class="let">${o.key}</span><div><b>${esc(o.text)}</b><p>${md(o.explanation).replace(/\n\n/g, '</p><p>')}</p></div></div>`).join('')
        + (b.takeaway ? `<div class="take">${BULB}<span><b>Dit neem je mee:</b> ${esc(b.takeaway)}</span></div>` : '') + `</div>`;
    }
  }
  body += `</section>`;
}
const bp = mod.backpack || {};
const rugzak = `<section class="chapter"><div class="opener"><div><div class="label">Jouw denk-rugzak</div><h2>Dit stop je in je rugzak</h2></div><div class="mini">${toolSvg(70)}</div></div>
<p>Deze denkhulpjes kun je altijd gebruiken. Ook na dit boekje.</p>
<div class="cards">${(bp.cards || []).map((c, i) => `<div class="card"><div class="cn">${i + 1}</div><h4>${esc(c.title)}</h4><p>${esc(c.text)}</p></div>`).join('')}</div>
${bp.tool ? `<div class="toolbox"><div class="tb-icon">${toolSvg(120)}</div><div><div class="label">Jouw tool</div><h3 style="margin-top:0">${esc(bp.tool.title)}</h3><p>${esc(bp.tool.text)}</p><ul>${bp.tool.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul></div></div>` : ''}</section>`;
const ouders = (mod.parent_info || []).map(p => p.type === 'h' ? `<h4>${esc(p.text)}</h4>` : `<p>${esc(p.text)}</p>`).join('');

const intro = `<section class="intro"><div class="opener"><div><div class="label">Welkom</div><h2>Zo gebruik je dit boekje</h2></div><div class="mini">${toolSvg(70)}</div></div>
<div class="steps">
<div class="st"><div class="sn">1</div><h4>Lees en kies</h4><p>Lees de situatie. Zet een kruisje door de letter die jij kiest.</p></div>
<div class="st"><div class="sn">2</div><h4>Lees alle uitleg</h4><p>Achterin staat uitleg bij álle antwoorden. Ook bij die je niet koos. Daar leer je het meest van.</p></div>
<div class="st"><div class="sn">3</div><h4>Vul je rugzak</h4><p>Ben je klaar? Dan verdien je <b>${esc(meta.tool_name || 'je tool')}</b> voor in je denk-rugzak.</p></div>
</div>
<div class="power">${STAR}<span>Je krijgt geen cijfer. Er is geen haast. Snap je een woord niet? Vraag het gerust.</span></div>
<p class="small">Je hoeft geen naam of andere gegevens in te vullen. De situaties in dit boekje zijn verzonnen.</p></section>`;

const inner = `<!DOCTYPE html><html lang="nl"><head><meta charset="utf-8"><style>${css}
@page{size:A4;margin:16mm 17mm 19mm}
.chapter,.answers,.parents{break-before:page}
.opener{background:${TINT};border-radius:6mm;padding:7mm 8mm;display:flex;justify-content:space-between;align-items:center;margin-bottom:7mm;position:relative;overflow:hidden}
.opener:after{content:"";position:absolute;width:40mm;height:40mm;border-radius:50%;background:${TINT2};opacity:.55;right:-12mm;top:-16mm}
.opener .mini{position:relative;z-index:1}
.label{font-size:9pt;font-weight:900;text-transform:uppercase;letter-spacing:1.8px;color:${C};margin-bottom:1mm}
h2{font-size:25pt;line-height:1.1;font-weight:900;margin:0}
h3{font-size:15pt;font-weight:900;margin:8mm 0 2.5mm;break-after:avoid;display:flex;align-items:center;gap:2.5mm}
h3:before{content:"";width:3.2mm;height:3.2mm;border-radius:50%;background:${C};flex:none}
h4{font-size:12pt;font-weight:900;margin:5mm 0 1.5mm;break-after:avoid}
.extra{background:#FFC845;border-radius:10mm;padding:.3mm 2.6mm;font-size:8.5pt;text-transform:uppercase;letter-spacing:1px}
ul{margin:1mm 0 4mm;padding:0;list-style:none}
li{position:relative;padding-left:6mm;margin-bottom:1.6mm}
li:before{content:"";position:absolute;left:.5mm;top:2.1mm;width:2.4mm;height:2.4mm;border-radius:50%;background:${C}}
.beeld{background:#FFF9F0;border-radius:5mm;padding:5mm;text-align:center;margin:3mm 0 5mm;break-inside:avoid;break-before:avoid}
.keep{break-inside:avoid}
.keep .q{margin-top:0}
.beeld svg{max-height:58mm;max-width:125mm}
.power{display:flex;gap:3mm;align-items:flex-start;background:#FFF4D6;border-radius:4mm;padding:3.5mm 5mm;margin:4mm 0;font-weight:800;font-size:12.4pt;break-inside:avoid}
.power svg{flex:none;margin-top:.6mm}
.tip{display:flex;gap:3mm;align-items:flex-start;background:#FFF9F0;border-radius:4mm;padding:3mm 5mm;margin-bottom:5mm;font-size:10.5pt}
.tip svg{flex:none}
.step{display:inline-flex;align-items:center;gap:2mm;font-weight:900;margin:3mm 0 2mm;font-size:11pt;border-top:1.5px dashed ${TINT2};padding-top:3mm;width:100%}
.step span{background:${C};color:#fff;border-radius:10mm;padding:.4mm 3mm;font-size:9pt;text-transform:uppercase;letter-spacing:1px}
.q{border:1.6px solid ${TINT2};border-radius:5mm;padding:4.5mm 5.5mm 3.5mm;margin:4mm 0 5mm;break-inside:avoid;background:#fff}
.qh{display:flex;gap:3mm;align-items:flex-start;margin-bottom:3mm}
.num{flex:none;width:8mm;height:8mm;border-radius:50%;background:${C};color:#fff;font-weight:900;font-size:10.5pt;display:flex;align-items:center;justify-content:center}
.qp{font-weight:900;font-size:12.6pt;line-height:1.35;padding-top:.6mm}
.instr{font-weight:700;color:${C};margin:-1mm 0 2.5mm 11mm}
.opts{margin-left:11mm}
.opt{display:flex;gap:3mm;align-items:flex-start;padding:2mm 3mm;border-radius:3mm;background:#F6F7FB;margin-bottom:1.8mm}
.let{flex:none;width:6.4mm;height:6.4mm;border-radius:50%;border:1.6px solid ${INK};font-weight:900;font-size:9.5pt;display:flex;align-items:center;justify-content:center;background:#fff;margin-top:.2mm}
.see{font-size:8.5pt;color:#7A84A8;margin:2.5mm 0 0 11mm}
.steps{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm;margin:2mm 0 4mm}
.st{background:#fff;border:1.6px solid ${TINT2};border-radius:5mm;padding:4mm}
.sn{width:9mm;height:9mm;border-radius:50%;background:${C};color:#fff;font-weight:900;display:flex;align-items:center;justify-content:center;margin-bottom:2mm}
.st h4{margin-top:0}
.st p{font-size:10.5pt;margin:0}
.small{font-size:9.5pt;color:#5D6890}
.cards{display:grid;grid-template-columns:1fr;gap:3.5mm;margin:4mm 0 6mm}
.card{display:grid;grid-template-columns:10mm 1fr;column-gap:3mm;border:1.6px solid ${TINT2};border-radius:5mm;padding:4mm 5mm}
.card .cn{grid-row:span 2;width:9mm;height:9mm;border-radius:50%;background:${TINT};color:${C};font-weight:900;display:flex;align-items:center;justify-content:center}
.card h4{margin:0 0 1mm}.card p{margin:0}
.toolbox{display:flex;gap:7mm;align-items:center;background:${TINT};border-radius:6mm;padding:7mm;break-inside:avoid}
.tb-icon{flex:none;width:44mm;height:44mm;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center}
.answers{font-size:10.6pt}
.ans{border-bottom:1.5px solid #EEF0F6;padding:0 0 4mm;margin:0 0 4.5mm;break-inside:avoid}
.ans .qp{font-size:11.6pt}
.ans .num{width:7mm;height:7mm;font-size:9.5pt}
.aopt{display:flex;gap:3mm;margin:0 0 2.2mm 10mm}
.aopt .let{width:5.6mm;height:5.6mm;font-size:8.5pt}
.aopt p{margin:.4mm 0 0}
.take{display:flex;gap:2.5mm;align-items:flex-start;background:#FFF4D6;border-radius:3mm;padding:2.2mm 3.5mm;margin:2mm 0 0 10mm}
.take svg{flex:none}
.parents{font-size:10.6pt}
</style></head><body>
${intro}
${body}
${rugzak}
<section class="answers"><div class="opener"><div><div class="label">Achterin</div><h2>Antwoorden en uitleg</h2></div><div class="mini">${toolSvg(70)}</div></div>
<p>Hier staat de uitleg bij elke keuze. Soms passen meerdere antwoorden. De uitleg vertelt waaróm een gedachte je wel of niet verder helpt. Je krijgt geen cijfer.</p>${answers}</section>
<section class="parents"><div class="opener"><div><div class="label">Voor ouders</div><h2>Over deze les</h2></div><div class="mini">${php('--logo', '60')}</div></div>${ouders}</section>
</body></html>`;

(async () => {
  const tmpdir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'ixpdf-'));
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const render = async (html, file, opts) => {
    const f = path.join(tmpdir, file + '.html');
    fs.writeFileSync(f, html);
    await page.goto('file://' + f, { waitUntil: 'networkidle' });
    await page.pdf({ path: path.join(tmpdir, file + '.pdf'), format: 'A4', printBackground: true, ...opts });
  };
  await render(cover, 'cover', { margin: { top: 0, bottom: 0, left: 0, right: 0 } });
  await render(inner, 'inner', {
    displayHeaderFooter: true, headerTemplate: '<span></span>',
    footerTemplate: `<div style="font-family:Arial,sans-serif;font-size:8px;color:#7A84A8;width:100%;padding:0 17mm;display:flex;justify-content:space-between;align-items:center;-webkit-print-color-adjust:exact"><span><b style="color:${C}">IX</b><b style="color:${INK}">tasterk</b> &nbsp;·&nbsp; ${esc(mod.title)}</span><span style="background:${C};color:#fff;border-radius:10px;padding:2px 8px;font-weight:bold" class="pageNumber"></span></div>`,
    margin: { top: '16mm', bottom: '19mm', left: '17mm', right: '17mm' },
  });
  await browser.close();
  fs.mkdirSync(path.dirname(out), { recursive: true });
  execFileSync('pdfunite', [path.join(tmpdir, 'cover.pdf'), path.join(tmpdir, 'inner.pdf'), out]);
  fs.rmSync(tmpdir, { recursive: true, force: true });
  console.log('Pdf gemaakt:', out);
})();
