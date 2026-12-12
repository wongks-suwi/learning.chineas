/* สร้าง PDF ชุดภาษาอังกฤษที่ใช้บ่อย  รัน: node tools/build-english.js → print/everyday-english.pdf */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const THEMES = require('../english/everyday.js');
const OUT = path.join(__dirname, '..', 'print');
fs.mkdirSync(OUT, { recursive: true });

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const TAG = { PV: 'Phrasal verb', ID: 'Idiom', EX: 'Expression' };

// ตรวจข้อมูลซ้ำก่อนสร้างไฟล์
const seen = new Set(); let total = 0;
THEMES.forEach(t => t.items.forEach(i => {
  if (i.length !== 5 || i.some(x => !x)) throw new Error('bad item: ' + JSON.stringify(i));
  if (seen.has(i[1].toLowerCase())) throw new Error('duplicate: ' + i[1]);
  seen.add(i[1].toLowerCase()); total++;
}));

const CSS = `
@page { size: A4; margin: 12mm 14mm; }
* { box-sizing: border-box; }
body { font-family: "Loma", "DejaVu Sans", sans-serif; font-size: 10pt; color: #222; margin: 0; line-height: 1.4; }
h1 { font-size: 20pt; margin: 0 0 2mm; color: #1f4e8c; }
h2 { font-size: 13pt; margin: 5mm 0 2mm; padding: 1mm 3mm; background: #e4edf8; border-left: 1.5mm solid #1f4e8c; break-after: avoid; }
h2 small { font-weight: normal; color: #555; font-size: 9.5pt; }
h3 { font-size: 10.5pt; margin: 3mm 0 1mm; color: #1f4e8c; }
.sub { color: #555; font-size: 9pt; margin: 0 0 3mm; }
.pb { break-before: page; }
.theme { break-inside: avoid; }
table { border-collapse: collapse; width: 100%; }
td, th { border-bottom: .2mm solid #ccc; padding: 1.2mm 1.5mm; text-align: left; vertical-align: top; }
th { font-size: 8.5pt; color: #666; font-weight: normal; }
tr { break-inside: avoid; }
.tag { font-size: 7pt; color: #fff; border-radius: 1mm; padding: .3mm 1.2mm; white-space: nowrap; }
.PV { background: #2f7d4f; } .ID { background: #b9871b; } .EX { background: #1f4e8c; }
.p { font-size: 11pt; font-weight: bold; }
.th { color: #333; }
.ex { font-size: 9.5pt; color: #222; } .ext { font-size: 8.5pt; color: #666; }
.chk { white-space: nowrap; } .chk i { display: inline-block; width: 3.2mm; height: 3.2mm; border: .3mm solid #777; margin-right: .8mm; }
.box { border: .3mm solid #bbb; padding: 2mm 3mm; margin: 2mm 0; border-radius: 1.5mm; font-size: 9pt; }
.legend span { margin-right: 4mm; }
.line { display: inline-block; border-bottom: .3mm solid #999; width: 70mm; height: 4mm; }
.cols3 { column-count: 3; column-gap: 5mm; font-size: 8.5pt; }
.cols3 div { break-inside: avoid; margin-bottom: .8mm; }
.red td:first-child { white-space: nowrap; font-weight: bold; }
`;

function build() {
  let n = 0;
  let h = `<h1>Easy Everyday English — ภาษาอังกฤษง่ายๆ ที่คนอเมริกันพูดจริง</h1>
  <p class="sub">${total} ข้อ · ${THEMES.length} หมวด · เลือกเฉพาะที่ได้ยินบ่อยมาก ประโยคสั้น พูดตามได้ทันที</p>
  <div class="box"><b>วิธีใช้ (วันละ 5 ข้อพอ):</b> 1) อ่านความหมาย 2) พูดประโยคตัวอย่างออกเสียงดังๆ 5 รอบ แล้วติ๊กช่อง ☐ 3) ตอนค่ำคุยกับผู้ช่วยเสียง ให้ลองใช้ 5 ข้อนั้นในประโยคของตัวเอง · ฟังไม่ทัน → ขอให้พูดช้าลงได้ว่า <b>“Slower, please.”</b></div>
  <p class="legend sub"><span class="tag PV">PV</span> phrasal verb (กริยา + คำเล็ก เช่น up, out) · <span class="tag ID">ID</span> idiom (สำนวน) · <span class="tag EX">EX</span> ประโยค/วลีที่ใช้บ่อย</p>`;

  THEMES.forEach((t, ti) => {
    h += `<div class="theme"><h2>${ti + 1}. ${esc(t.title)} <small>${esc(t.en)}</small></h2>
    <table><tr><th></th><th>สำนวน</th><th>ความหมาย</th><th>ตัวอย่าง</th><th>พูดแล้ว</th></tr>` +
      t.items.map(i => `<tr><td><span class="tag ${i[0]}">${i[0]}</span></td><td class="p">${esc(i[1])}</td><td class="th">${esc(i[2])}</td><td><div class="ex">${esc(i[3])}</div><div class="ext">${esc(i[4])}</div></td><td class="chk"><i></i><i></i><i></i><i></i><i></i></td></tr>`).join('') + '</table></div>';
  });

  h += `<h2>เสียงพูดย่อที่จะได้ยินบ่อย <small>Reductions</small></h2>
  <p class="sub">คนอเมริกันพูดเร็วแล้วรวบเสียง ไว้ <b>ฟังออก</b> (ตอนเขียนใช้รูปเต็ม)</p>
  <table class="red"><tr><th>เขียนเต็ม</th><th>พูดเร็ว</th><th>ตัวอย่าง</th></tr>
  <tr><td>going to</td><td>gonna</td><td>I’m gonna go home.</td></tr>
  <tr><td>want to</td><td>wanna</td><td>Do you wanna eat out?</td></tr>
  <tr><td>have to / got to</td><td>gotta</td><td>I gotta run.</td></tr>
  <tr><td>let me</td><td>lemme</td><td>Lemme think.</td></tr>
  <tr><td>don’t know</td><td>dunno</td><td>I dunno.</td></tr></table>`;

  // ทดสอบตัวเอง
  h += `<h2 class="pb">ทดสอบตัวเอง <small>Self-test</small></h2><p class="sub">ดูความหมายภาษาไทย แล้วเขียนหรือพูดภาษาอังกฤษให้ได้ จากนั้นเปิดเฉลยหน้าถัดไป</p><table>`;
  const flat = []; THEMES.forEach(t => t.items.forEach(i => flat.push(i)));
  flat.forEach((i, k) => { h += `<tr><td style="width:8mm;color:#888">${k + 1}</td><td style="width:75mm">${esc(i[2])}</td><td><span class="line"></span></td></tr>`; });
  h += `</table><h2 class="pb">เฉลย <small>Answer key</small></h2><div class="cols3">` + flat.map((i, k) => `<div><b>${k + 1}.</b> ${esc(i[1])}</div>`).join('') + `</div>`;
  return `<!doctype html><html lang="th"><head><meta charset="utf-8"><title>Easy Everyday English</title><style>${CSS}</style></head><body>${h}</body></html>`;
}

(async () => {
  const browser = await chromium.launch();
  const p = await browser.newPage();
  await p.setContent(build(), { waitUntil: 'load' });
  await p.pdf({ path: path.join(OUT, 'everyday-english.pdf'), format: 'A4', printBackground: true, margin: { top: '12mm', bottom: '12mm', left: '14mm', right: '14mm' }, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#888"><span class="pageNumber"></span> / <span class="totalPages"></span></div>' });
  await browser.close();
  console.log('wrote everyday-english.pdf with', total, 'items');
})();
