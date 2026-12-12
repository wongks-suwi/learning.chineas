/* สมุดรวมประโยคที่ใช้บ่อย — รวมเฉพาะประโยคที่สอนไปแล้วในใบงานวัน 1–3 (จีน) และวัน 1–4 (อังกฤษ)
   ดึงข้อมูลจาก tools/build-day*.js และ tools/build-english-day*.js โดยตรง
   รัน: node tools/build-phrasebook.js → print/phrasebook.pdf */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const OUT = path.join(__dirname, '..', 'print');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function get(f, n) {
  const s = fs.readFileSync(path.join(__dirname, f), 'utf8');
  const m = s.match(new RegExp('\\nconst ' + n + ' = (\\[[\\s\\S]*?\\n\\]);'));
  if (!m) throw new Error(f + ' ' + n);
  return eval(m[1]);
}
const zh = (f, n) => get('build-day' + f + '.js', n);
const en = (d, n) => get('build-english-day' + d + '.js', n);
const d3B = zh(3, 'B');

const ZH = [
  ['ทักทาย มารยาท', [...zh(1, 'A'), ...d3B.slice(0, 2)]],
  ['แนะนำตัว', zh(1, 'B')],
  ['ตัวเลข ราคา ต่อราคา', [...zh(2, 'A'), ...zh(3, 'A')]],
  ['เวลา งาน ความปลอดภัย', [...zh(2, 'B'), ...d3B.slice(2)]],
  ['เอาตัวรอด (ฟังไม่ทัน)', zh(2, 'C')],
  ['อยากกิน ดื่ม นอน', zh(3, 'C')]
];
const EN = [
  ['ทักทาย มารยาท แนะนำตัว', [...en(1, 'A'), ...en(1, 'B')]],
  ['เอาตัวรอด (ฟังไม่ทัน)', en(1, 'C')],
  ['เวลา ตัวเลข วัน', [...en(2, 'A'), ...en(4, 'A')]],
  ['ซื้อของ สั่งอาหาร ถามทาง', en(2, 'B')],
  ['หางานและทำงาน', [...en(2, 'C'), ...en(3, 'C')]],
  ['เล่าเรื่องเมื่อวาน (อดีต)', en(3, 'A')],
  ['ขอร้องอย่างสุภาพ', en(3, 'B')],
  ['แผนพรุ่งนี้ (I’m going to / I’ll)', en(4, 'B')],
  ['ความชอบและที่ทำงาน', en(4, 'C')]
];

const CSS = `
@page { size: A4; margin: 12mm 14mm; }
* { box-sizing: border-box; }
body { font-family: "Loma", "DejaVu Sans", "WenQuanYi Zen Hei", sans-serif; font-size: 9.5pt; color: #222; margin: 0; line-height: 1.35; }
.zh { font-family: "WenQuanYi Zen Hei", "Noto Sans SC", sans-serif; }
h1 { font-size: 20pt; margin: 0 0 1mm; color: #a82b20; }
h1.en { color: #1f3a6b; }
h2 { font-size: 11.5pt; margin: 4mm 0 1mm; padding: .8mm 3mm; background: #f3e3df; border-left: 1.5mm solid #a82b20; break-after: avoid; }
h2.en { background: #e4eaf4; border-left-color: #1f3a6b; }
.sub { color: #666; font-size: 9pt; margin: 0 0 2mm; }
.pb { break-before: page; }
table { border-collapse: collapse; width: 100%; }
td { border-bottom: .2mm solid #ccc; padding: .9mm 1.5mm; vertical-align: middle; }
tr { break-inside: avoid; }
.py { color: #a82b20; }
.sn { color: #1f3a6b; font-size: 8.5pt; }
.hz { font-size: 12.5pt; white-space: nowrap; }
.ck { width: 6mm; } .ck i { display: inline-block; width: 3.4mm; height: 3.4mm; border: .3mm solid #777; }
.note { border: .3mm solid #bbb; border-radius: 1.5mm; padding: 2mm 3mm; margin: 2mm 0; font-size: 8.5pt; }
`;
const zhTbl = rows => '<table>' + rows.map(r => `<tr><td class="ck"><i></i></td><td class="hz zh">${esc(r[0])}</td><td class="py">${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('') + '</table>';
const enTbl = rows => '<table>' + rows.map(r => `<tr><td class="ck"><i></i></td><td><b>${esc(r[0])}</b></td><td class="sn">${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('') + '</table>';

const nz = ZH.reduce((a, g) => a + g[1].length, 0), ne = EN.reduce((a, g) => a + g[1].length, 0);
let h = `<h1>ภาษาจีน — ประโยคที่ใช้บ่อย <span class="zh" style="font-size:14pt">常用句</span></h1>
<p class="sub">รวม ${nz} ประโยคที่สอนไปแล้วในใบงานวัน 1–3 · ติ๊กช่องเมื่อพูดได้เองโดยไม่ดูใบ</p>` +
  ZH.map(g => `<h2>${esc(g[0])}</h2>` + zhTbl(g[1])).join('') +
  `<div class="note"><b>จำไว้:</b> 不/一 เปลี่ยนเสียงตามคำหลัง · 3+3 อ่านคำแรกเป็นเสียง 2 (nǐ hǎo → ní hǎo) · ผู้ช่วยเสียงตัดสินวรรณยุกต์ไม่ได้ ให้เทียบกับเสียงเจ้าของภาษา</div>`;
h += `<h1 class="en pb">English — ประโยคที่ใช้บ่อย</h1>
<p class="sub">รวม ${ne} ประโยคที่สอนไปแล้วในใบงานวัน 1–4 · คำอ่านไทย/ตัวพิมพ์ใหญ่ = พยางค์เน้นเสียง · ติ๊กช่องเมื่อพูดได้เอง</p>` +
  EN.map(g => `<h2 class="en">${esc(g[0])}</h2>` + enTbl(g[1])).join('');

(async () => {
  const browser = await chromium.launch();
  const p = await browser.newPage();
  await p.setContent(`<!doctype html><html lang="th"><head><meta charset="utf-8"><title>สมุดรวมประโยคที่ใช้บ่อย</title><style>${CSS}</style></head><body>${h}</body></html>`, { waitUntil: 'load' });
  await p.pdf({ path: path.join(OUT, 'phrasebook.pdf'), format: 'A4', printBackground: true, margin: { top: '12mm', bottom: '12mm', left: '14mm', right: '14mm' }, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#888"><span class="pageNumber"></span> / <span class="totalPages"></span></div>' });
  await browser.close();
  console.log('wrote phrasebook.pdf', nz, ne);
})();
