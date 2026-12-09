/* ใบงานภาษาจีน "วันที่ 1" สำหรับเริ่มจากศูนย์ (เน้นฟัง-พูด)
   รัน: node tools/build-day1.js → print/chinese-day1.pdf */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
global.window = {};
require('../js/data/pinyin.js');
const TONES = window.PINYIN.tones;
const OUT = path.join(__dirname, '..', 'print');
fs.mkdirSync(OUT, { recursive: true });
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// [จีน, พินอิน, ไทย, หมายเหตุ]
const A = [
  ['你好！', 'Nǐ hǎo!', 'สวัสดี', 'พูดจริงออกเสียง ní hǎo (เสียง 3 สองคำติดกัน คำแรกเปลี่ยนเป็นเสียง 2)'],
  ['谢谢！', 'Xièxie!', 'ขอบคุณ', 'คำหลังเสียงเบา สั้นๆ'],
  ['不客气。', 'Bú kèqi.', 'ไม่ต้องเกรงใจ / ไม่เป็นไร', '不 ก่อนเสียง 4 อ่านเป็นเสียง 2 (bú)'],
  ['对不起。', 'Duìbuqǐ.', 'ขอโทษ', ''],
  ['没关系。', 'Méi guānxi.', 'ไม่เป็นไร', 'ตอบเมื่อมีคนขอโทษ'],
  ['再见！', 'Zàijiàn!', 'ลาก่อน / แล้วเจอกัน', '']
];
const B = [
  ['你叫什么名字？', 'Nǐ jiào shénme míngzi?', 'คุณชื่ออะไร', ''],
  ['我叫……。', 'Wǒ jiào ……', 'ฉันชื่อ…', 'ใส่ชื่อตัวเองต่อท้าย'],
  ['我是泰国人。', 'Wǒ shì Tàiguórén.', 'ฉันเป็นคนไทย', ''],
  ['你呢？', 'Nǐ ne?', 'แล้วคุณล่ะ', 'ถามกลับสั้นๆ']
];
const CHECK = ['สวัสดี', 'ขอบคุณ', 'ไม่ต้องเกรงใจ', 'ขอโทษ', 'ไม่เป็นไร', 'ลาก่อน', 'คุณชื่ออะไร', 'ฉันชื่อ… (ชื่อตัวเอง)', 'ฉันเป็นคนไทย', 'แล้วคุณล่ะ'];
const WRITE = [['你', 'nǐ', 'คุณ'], ['好', 'hǎo', 'ดี'], ['我', 'wǒ', 'ฉัน'], ['人', 'rén', 'คน']];

const CSS = `
@page { size: A4; margin: 12mm 14mm; }
* { box-sizing: border-box; }
body { font-family: "Loma", "DejaVu Sans", "WenQuanYi Zen Hei", sans-serif; font-size: 10pt; color: #222; margin: 0; line-height: 1.45; }
.zh { font-family: "WenQuanYi Zen Hei", "Noto Sans SC", sans-serif; }
h1 { font-size: 20pt; margin: 0 0 1mm; color: #a82b20; }
h2 { font-size: 13pt; margin: 5mm 0 2mm; padding: 1mm 3mm; background: #f3e3df; border-left: 1.5mm solid #a82b20; break-after: avoid; }
.sub { color: #666; font-size: 9pt; margin: 0 0 3mm; }
.pb { break-before: page; }
table { border-collapse: collapse; width: 100%; }
td, th { border-bottom: .2mm solid #ccc; padding: 1.6mm 1.5mm; text-align: left; vertical-align: middle; }
th { font-size: 8.5pt; color: #666; font-weight: normal; }
tr { break-inside: avoid; }
.py { color: #a82b20; white-space: nowrap; }
.hz { font-size: 15pt; white-space: nowrap; }
.sm { font-size: 8.5pt; color: #555; }
.box { border: .3mm solid #bbb; padding: 2mm 3mm; margin: 2mm 0; border-radius: 1.5mm; font-size: 9pt; }
.goal { background: #fbf3f1; border-color: #e3b9b2; font-size: 10pt; }
.cb { display: inline-block; width: 4mm; height: 4mm; border: .3mm solid #777; margin-right: 1.5mm; vertical-align: -.7mm; }
.cbs i { display: inline-block; width: 3.4mm; height: 3.4mm; border: .3mm solid #777; margin-right: .8mm; }
.tones { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; }
.tone { border: .3mm solid #ccc; border-radius: 1.5mm; padding: 2mm 3mm; break-inside: avoid; }
.tone .big { font-size: 18pt; color: #a82b20; font-weight: bold; }
.plan td:first-child { white-space: nowrap; font-weight: bold; width: 22mm; }
.wrow { display: flex; align-items: center; break-inside: avoid; margin-bottom: 1.5mm; }
.wlab { width: 26mm; font-size: 8.5pt; line-height: 1.25; }
.wlab b { font-size: 13pt; }
.gb { display: flex; }
.b { position: relative; isolation: isolate; width: 12.5mm; height: 12.5mm; border: .3mm solid #777; margin-right: -.3mm;
  font-family: "WenQuanYi Zen Hei", sans-serif; font-size: 22pt; line-height: 11.9mm; text-align: center; }
.b::before, .b::after { content: ""; position: absolute; z-index: -1; background: #d9d9d9; }
.b::before { left: 50%; top: 0; bottom: 0; width: .2mm; margin-left: -.1mm; }
.b::after { top: 50%; left: 0; right: 0; height: .2mm; margin-top: -.1mm; }
.b.d { color: #111; } .b.g { color: #c4c4c4; }
.say { font-size: 10.5pt; background: #f5f5f5; border-radius: 1.5mm; padding: 2mm 3mm; margin: 2mm 0; }
`;

const sentRows = rows => `<table><tr><th></th><th>ภาษาจีน</th><th>พินอิน</th><th>ความหมาย</th><th>พูดแล้ว</th></tr>` +
  rows.map(r => `<tr><td><span class="cb"></span></td><td class="hz zh">${esc(r[0])}</td><td class="py">${esc(r[1])}</td><td>${esc(r[2])}${r[3] ? `<div class="sm">${esc(r[3])}</div>` : ''}</td><td class="cbs"><i></i><i></i><i></i><i></i><i></i></td></tr>`).join('') + `</table>`;

function build() {
  let h = `<h1>ภาษาจีน วันที่ 1 — เริ่มจากศูนย์ <span class="zh" style="font-size:14pt">第一天</span></h1>
  <p class="sub">ใบงานสำหรับเรียนตอนเย็น ประมาณ 35 นาที · เน้นฟังและพูด · ผู้ช่วยเสียงอธิบายเป็นภาษาไทย</p>
  <div class="box goal"><b>เป้าหมายคืนนี้:</b> พูดภาษาจีนได้ 10 ประโยค (ทักทาย ขอบคุณ ขอโทษ ลา แนะนำชื่อ บอกว่าเป็นคนไทย) และออกเสียงวรรณยุกต์ทั้ง 4 ให้ถูกพอให้คนเข้าใจ</div>
  <h2>แผนคืนนี้ (35 นาที)</h2>
  <table class="plan">
  <tr><td><span class="cb"></span>5 นาที</td><td><b>วอร์มวรรณยุกต์</b> — อ่านหน้านี้ พูด mā má mǎ mà ซ้ำ 5 รอบ พร้อมใช้มือวาดระดับเสียง</td></tr>
  <tr><td><span class="cb"></span>15 นาที</td><td><b>พูดประโยคกลุ่ม A</b> (หน้า 2) — ผู้ช่วยพูดช้าๆ ทีละประโยค คุณพูดตาม ประโยคละ 5 รอบ ติ๊กช่อง</td></tr>
  <tr><td><span class="cb"></span>10 นาที</td><td><b>พูดประโยคกลุ่ม B</b> (หน้า 2) — ซ้อมบทสนทนาถามชื่อ สลับกันถาม-ตอบกับผู้ช่วย</td></tr>
  <tr><td><span class="cb"></span>5 นาที</td><td><b>คัดตัวอักษร</b> (หน้า 3) — 你 好 我 人 และทดสอบตัวเอง</td></tr>
  </table>

  <h2>วรรณยุกต์ 4 เสียง + เสียงเบา <span class="sm">(ภาษาจีนเปลี่ยนความหมายตามเสียง)</span></h2>
  <div class="tones">` + TONES.map(t => `<div class="tone"><span class="big">${esc(t.ex[0][1])}</span> &nbsp;<b>${esc(t.name)}</b><div class="sm">${esc(t.desc)}</div><div style="margin-top:1mm"><span class="zh">${t.ex.map(e => `${esc(e[0])} <span class="py">${esc(e[1])}</span> ${esc(e[2])}`).join(' &nbsp;·&nbsp; ')}</span></div></div>`).join('') + `</div>
  <div class="box"><b>วิธีฝึก:</b> พูดคำเดิมด้วยเสียงต่างกัน — mā (แม่) · má (ป่าน) · mǎ (ม้า) · mà (ด่า) ถ้าเสียงผิด ความหมายเปลี่ยนเลย จึงเน้นเรื่องนี้ก่อนคำศัพท์<br>
  <b>จำง่ายๆ:</b> เสียง 1 สูงเรียบ · เสียง 2 ขึ้น (เหมือนถาม “หา?”) · เสียง 3 ต่ำ · เสียง 4 ตกเร็ว (เหมือนสั่ง “ไป!”)</div>`;

  h += `<h2 class="pb">กลุ่ม A: ทักทายและมารยาท</h2>` + sentRows(A) +
    `<h2>กลุ่ม B: แนะนำตัว</h2>` + sentRows(B) +
    `<h2>สคริปต์คุยกับผู้ช่วยเสียง</h2>
  <div class="say">พูดกับผู้ช่วยว่า: <b>“วันนี้เรียนภาษาจีนวันที่ 1 ช่วยอธิบายเป็นภาษาไทย พูดประโยคจีนช้าๆ ทีละประโยคให้ฉันพูดตาม แล้วบอกว่าวรรณยุกต์ถูกไหม เริ่มจาก nǐ hǎo”</b></div>
  <div class="say">ถ้าผู้ช่วยบอกว่าต้องสลับภาษาของสาย ให้บอกว่า <b>“สลับได้เลย”</b> · ถ้าฟังไม่ทันให้พูดว่า <b>“ช้าลงหน่อย”</b> · อยากฟังซ้ำให้พูดว่า <b>“อีกครั้ง”</b></div>
  <div class="box"><b>ข้อควรรู้:</b> ผู้ช่วยฟังเสียงคุณผ่านระบบถอดเสียง อาจแยกวรรณยุกต์ไม่แม่นเท่าครูจริง ถ้าไม่แน่ใจ ให้เทียบกับเสียงเจ้าของภาษาจากวิดีโอหรือพจนานุกรมเสียงออนไลน์ · ตัวเลขและคำแปลไทยเขียนเองเพื่อให้เข้าใจง่าย อาจมีนัยอื่นตามบริบท</div>`;

  h += `<h2 class="pb">คัดตัวอักษร <span class="sm">(คัดตามตัวพิมพ์ วันละ 4 ตัวพอ)</span></h2>
  <p class="sub">เขียนทับตัวเข้ม → ตามตัวจาง → เขียนเองในช่องว่าง พูดพินอินออกเสียงทุกครั้งที่เขียน (ใบนี้ยังไม่มีลำดับขีด)</p>` +
    WRITE.map(w => `<div class="wrow"><div class="wlab"><b class="zh">${w[0]}</b><br><span class="py">${w[1]}</span> ${esc(w[2])}</div><div class="gb">` +
      `<div class="b d">${w[0]}</div><div class="b g">${w[0]}</div><div class="b g">${w[0]}</div>` + '<div class="b"></div>'.repeat(5) + `</div></div>`).join('') +
    `<h2>ทดสอบตัวเอง <span class="sm">(ปิดคำแปลแล้วพูดจีน ติ๊กเมื่อพูดได้โดยไม่ดูพินอิน)</span></h2>
  <table>` + CHECK.map((c, i) => `<tr><td style="width:8mm;color:#888">${i + 1}</td><td>${esc(c)}</td><td style="width:35mm"><span class="cb"></span><span class="sm">พูดได้</span></td></tr>`).join('') + `</table>
  <div class="box"><b>พรุ่งนี้:</b> ทบทวนข้อที่ยังไม่ติ๊ก แล้วต่อด้วยตัวเลข 1–10 และคำถามอายุ (บทที่ 4 ในคอร์ส) · ฝึกเล็กน้อยทุกวันดีกว่าอัดทีเดียว</div>`;
  return `<!doctype html><html lang="th"><head><meta charset="utf-8"><title>ภาษาจีน วันที่ 1</title><style>${CSS}</style></head><body>${h}</body></html>`;
}

(async () => {
  const browser = await chromium.launch();
  const p = await browser.newPage();
  await p.setContent(build(), { waitUntil: 'load' });
  await p.pdf({ path: path.join(OUT, 'chinese-day1.pdf'), format: 'A4', printBackground: true, margin: { top: '12mm', bottom: '12mm', left: '14mm', right: '14mm' }, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#888"><span class="pageNumber"></span> / <span class="totalPages"></span></div>' });
  await browser.close();
  console.log('wrote chinese-day1.pdf');
})();
