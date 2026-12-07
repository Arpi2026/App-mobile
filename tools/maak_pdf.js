#!/usr/bin/env node
// Maakt een printbare pdf van een module (zelfde inhoud als de online versie).
// Gebruik: node tools/maak_pdf.js content/modules/wat-zie-je.json uit.pdf [toolkleur]
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const [, , src, out, color = '#4DA3FF'] = process.argv;
if (!src || !out) { console.error('Gebruik: node tools/maak_pdf.js module.json uit.pdf [kleur]'); process.exit(1); }
const root = path.resolve(__dirname, '..');
const mod = JSON.parse(fs.readFileSync(src, 'utf8'));
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const md = s => esc(s).replace(/&lt;strong&gt;/g, '<strong>').replace(/&lt;\/strong&gt;/g, '</strong>').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
const beeld = n => { const p = path.join(root, 'public/assets/img/beelden', n + '.svg'); return fs.existsSync(p) ? `<div class="beeld">${fs.readFileSync(p, 'utf8')}</div>` : ''; };
const font = f => 'file://' + path.join(root, 'public/assets/fonts', f);

let lesson = '', answers = '';
for (const ch of mod.chapters) {
  const practice = ch.kind === 'practice';
  lesson += `<section class="chapter${practice ? ' practice' : ''}"><h2>${esc(ch.title)}</h2>`;
  if (practice) lesson += `<p class="tip">Tip: dek het stuk onder <em>Nieuwe informatie</em> af met een vel papier, tot je stap 1 hebt gekozen.</p>`;
  for (const b of ch.blocks) {
    if (b.type === 'h') lesson += `<h3>${b.extra ? '<span class="tag">Extra</span> ' : ''}${esc(b.text)}</h3>`;
    else if (b.type === 'sub') lesson += `<h4>${esc(b.text)}</h4>`;
    else if (b.type === 'p') lesson += `<p>${md(b.html)}</p>`;
    else if (b.type === 'list') lesson += `<ul>${b.items.map(i => `<li>${md(i)}</li>`).join('')}</ul>`;
    else if (b.type === 'visual') lesson += beeld(b.name);
    else if (b.type === 'q') {
      lesson += `<div class="q"><div class="qhead"><span class="qid">${b.id}</span> ${esc(b.prompt)}</div>`
        + (b.instruction ? `<div class="instr">${esc(b.instruction)}</div>` : '')
        + b.options.map(o => `<div class="opt"><span class="box"></span><b>${o.key}.</b> ${esc(o.text)}</div>`).join('')
        + `<div class="see">Uitleg: zie ${b.id} achterin</div></div>`;
      answers += `<div class="ans"><div class="qhead"><span class="qid">${b.id}</span> ${esc(b.prompt)}</div>`
        + b.options.map(o => `<div class="aopt"><b>${o.key}. ${esc(o.text)}</b><p>${md(o.explanation).replace(/\n\n/g, '</p><p>')}</p></div>`).join('')
        + (b.takeaway ? `<div class="take"><b>Dit neem je mee:</b> ${esc(b.takeaway)}</div>` : '') + `</div>`;
    }
  }
  lesson += `</section>`;
}
const bp = mod.backpack || {};
const rugzak = `<section class="chapter rugzak"><h2>Jouw denk-rugzak</h2>
${(bp.cards || []).map(c => `<div class="card"><h4>${esc(c.title)}</h4><p>${esc(c.text)}</p></div>`).join('')}
${bp.tool ? `<div class="tool"><h3>${esc(bp.tool.title)}</h3><p>${esc(bp.tool.text)}</p><ul>${bp.tool.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul></div>` : ''}</section>`;
const ouders = (mod.parent_info || []).map(p => p.type === 'h' ? `<h4>${esc(p.text)}</h4>` : `<p>${esc(p.text)}</p>`).join('');

const html = `<!DOCTYPE html><html lang="nl"><head><meta charset="utf-8"><style>
@font-face{font-family:Nunito;src:url(${font('nunito-latin.woff2')}) format('woff2');font-weight:400 900;unicode-range:U+0000-00FF,U+2000-206F,U+20AC}
@font-face{font-family:Nunito;src:url(${font('nunito-latin-ext.woff2')}) format('woff2');font-weight:400 900}
@page{size:A4;margin:18mm 18mm 20mm}
body{font-family:Nunito,sans-serif;color:#1D2B5C;font-size:11.5pt;line-height:1.5;--c:${color}}
h1{font-size:34pt;font-weight:900;margin:0 0 6mm;line-height:1.1}
h2{font-size:22pt;font-weight:900;margin:0 0 4mm;padding-bottom:2mm;border-bottom:3px solid var(--c)}
h3{font-size:14pt;font-weight:800;margin:6mm 0 2mm;break-after:avoid}
h4{font-size:12pt;font-weight:800;margin:4mm 0 1mm;break-after:avoid}
p{margin:0 0 2.5mm} ul{margin:0 0 3mm;padding-left:6mm} li{margin-bottom:1mm}
.chapter{break-before:page}
.cover{height:240mm;display:flex;flex-direction:column;justify-content:center}
.brand{font-weight:900;font-size:16pt;letter-spacing:.5px;color:var(--c)} .brand b{color:#1D2B5C}
.sub{font-size:15pt;margin-bottom:10mm}
.howto{background:#FFF9F0;border-radius:4mm;padding:5mm 6mm}
.beeld{text-align:center;margin:3mm 0 4mm;break-inside:avoid} .beeld svg{max-height:55mm;max-width:120mm}
.q{border:2px solid #E3E7F3;border-radius:4mm;padding:3.5mm 5mm;margin:3mm 0 4mm;break-inside:avoid}
.qhead{font-weight:800;margin-bottom:2mm}
.qid{display:inline-block;background:var(--c);color:#fff;border-radius:2mm;padding:0 2mm;font-size:9pt;margin-right:1mm;vertical-align:1px}
.opt{margin:1.5mm 0;display:flex;gap:2.5mm;align-items:flex-start}
.box{flex:none;width:4mm;height:4mm;border:1.6px solid #1D2B5C;border-radius:1mm;margin-top:1.2mm}
.see{font-size:8.5pt;color:#6B7499;margin-top:1.5mm}
.instr{font-style:italic;margin-bottom:1mm}
.tip{background:#FFF9F0;border-radius:3mm;padding:2mm 4mm;font-size:10pt}
.tag{background:#FFC845;border-radius:2mm;padding:0 2mm;font-size:9pt;vertical-align:2px}
.card{border-left:4px solid var(--c);padding:1mm 0 1mm 4mm;margin:4mm 0}
.tool{background:#FFF9F0;border-radius:4mm;padding:4mm 6mm;margin-top:6mm}
.ans{margin:0 0 5mm;break-inside:avoid}
.aopt{margin:1.5mm 0 2mm 2mm} .aopt p{margin:.5mm 0 0}
.take{background:#FFF4D6;border-radius:2.5mm;padding:2mm 3.5mm;margin-top:2mm}
.ouders{font-size:10pt}
</style></head><body>
<section class="cover">
<div class="brand">IX<b>tasterk</b></div>
<h1>${esc(mod.title)}</h1>
<div class="sub">Ontdek wat er in je zit. Voor kinderen van 8 tot 12 jaar.</div>
<div class="howto"><h4>Zo gebruik je dit boekje</h4>
<p>Werk op je eigen tempo. Zet een kruisje bij jouw keuze. Lees daarna achterin de uitleg bij álle antwoorden, ook bij de antwoorden die je niet koos. Daar leer je het meeste van.</p>
<p>Je krijgt geen cijfer. Vraag een ouder als je een woord niet snapt. Je hoeft geen naam of andere gegevens in te vullen.</p></div>
</section>
${lesson}
${rugzak}
<section class="chapter"><h2>Antwoorden en uitleg</h2><p>Hier staat de uitleg bij elke keuze. Soms passen meerdere antwoorden. De uitleg vertelt waarom een gedachte je wel of niet verder helpt.</p>${answers}</section>
<section class="chapter ouders"><h2>Voor ouders</h2>${ouders}</section>
</body></html>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const tmp = path.join(path.dirname(path.resolve(out)), '.pdf-tmp.html');
  fs.writeFileSync(tmp, html);
  await page.goto('file://' + tmp, { waitUntil: 'networkidle' });
  await page.pdf({
    path: out, format: 'A4', printBackground: true, displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: `<div style="font-family:sans-serif;font-size:8px;color:#6B7499;width:100%;padding:0 18mm;display:flex;justify-content:space-between"><span>IXtasterk · ${esc(mod.title)}</span><span class="pageNumber"></span></div>`,
    margin: { top: '18mm', bottom: '20mm', left: '18mm', right: '18mm' },
  });
  fs.unlinkSync(tmp);
  await browser.close();
  console.log('Pdf gemaakt:', out);
})();
