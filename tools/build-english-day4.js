/* ใบงานภาษาอังกฤษ "วันที่ 4" (ตัวเลข วัน อนาคต ความชอบ) สอนเท่าที่อยู่ในใบ
   รัน: node tools/build-english-day4.js → print/english-day4.pdf */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const OUT = path.join(__dirname, '..', 'print');
fs.mkdirSync(OUT, { recursive: true });
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// [อังกฤษ, เน้นเสียง, ไทย]
const A = [
  ['Eleven, twelve, thirteen, fourteen, fifteen.', 'e-LEV-en TWELVE thir-TEEN four-TEEN fif-TEEN', '11 ถึง 15'],
  ['Twenty, thirty, forty, fifty.', 'TWEN-ty THIR-ty FOR-ty FIF-ty', '20 30 40 50'],
  ['One hundred.', 'one HUN-dred', '100'],
  ['It’s fifteen dollars.', 'it’s fif-TEEN DOL-lars', '15 ดอลลาร์'],
  ['What day is it today?', 'what DAY is it to-DAY', 'วันนี้วันอะไร'],
  ['Today is Monday.', 'to-DAY is MON-day', 'วันนี้วันจันทร์'],
  ['I work Monday to Friday.', 'I WORK MON-day to FRI-day', 'ฉันทำงานจันทร์ถึงศุกร์'],
  ['See you on Saturday.', 'see you on SAT-ur-day', 'เจอกันวันเสาร์']
];
const B = [
  ['I’m going to work tomorrow.', 'I’m going to WORK to-MOR-row', 'พรุ่งนี้ฉันจะไปทำงาน'],
  ['What are you going to do tomorrow?', 'what are you going to DO to-MOR-row', 'พรุ่งนี้คุณจะทำอะไร'],
  ['I’m going to eat lunch.', 'I’m going to EAT LUNCH', 'ฉันจะกินข้าวเที่ยง'],
  ['I’m going to call my family.', 'I’m going to CALL my FAM-ily', 'ฉันจะโทรหาครอบครัว'],
  ['I’ll be there at eight.', 'I’ll be THERE at EIGHT', 'ฉันจะไปถึงที่นั่นแปดโมง'],
  ['I’ll call you later.', 'I’ll CALL you LA-ter', 'เดี๋ยวฉันโทรหา'],
  ['I’m going to be late.', 'I’m going to be LATE', 'ฉันจะไปสาย'],
  ['Let me check.', 'let me CHECK', 'ขอฉันเช็กก่อน']
];
const C = [
  ['I like Thai food.', 'I LIKE THAI FOOD', 'ฉันชอบอาหารไทย'],
  ['Do you like your job?', 'do you LIKE your JOB', 'คุณชอบงานของคุณไหม'],
  ['I don’t like cold weather.', 'I DON’T LIKE COLD WEA-ther', 'ฉันไม่ชอบอากาศหนาว'],
  ['I have a headache.', 'I have a HEAD-ache', 'ฉันปวดหัว'],
  ['I need a break.', 'I NEED a BREAK', 'ฉันต้องพัก'],
  ['When is the break?', 'when is the BREAK', 'พักกี่โมง'],
  ['Can I leave early today?', 'can I LEAVE EAR-ly to-DAY', 'วันนี้ขอกลับก่อนได้ไหม'],
  ['I’m ready.', 'I’m READ-y', 'ฉันพร้อมแล้ว']
];
const READ = [
  ['A', 'What day is it today?', 'วันนี้วันอะไร'],
  ['B', 'Today is Monday. I work Monday to Friday.', 'วันนี้วันจันทร์ ฉันทำงานจันทร์ถึงศุกร์'],
  ['A', 'What are you going to do tomorrow?', 'พรุ่งนี้คุณจะทำอะไร'],
  ['B', 'I’m going to work tomorrow. I’ll be there at eight.', 'พรุ่งนี้ฉันจะไปทำงาน ฉันจะไปถึงแปดโมง'],
  ['A', 'Do you like your job?', 'คุณชอบงานของคุณไหม'],
  ['B', 'I like Thai food. I need a break.', 'ฉันชอบอาหารไทย ฉันต้องพัก'],
  ['A', 'See you on Saturday.', 'เจอกันวันเสาร์']
];
const WRITE = ['What day is it today?', 'I’m going to work tomorrow.', 'I’ll call you later.', 'Do you like your job?', 'Can I leave early today?'];
const TEST = [...A, ...B, ...C];

const CSS = `
@page { size: A4; margin: 12mm 14mm; }
* { box-sizing: border-box; }
body { font-family: "Loma", "DejaVu Sans", sans-serif; font-size: 10pt; color: #222; margin: 0; line-height: 1.45; }
h1 { font-size: 20pt; margin: 0 0 1mm; color: #1f4e8c; }
h2 { font-size: 13pt; margin: 5mm 0 2mm; padding: 1mm 3mm; background: #e4edf8; border-left: 1.5mm solid #1f4e8c; break-after: avoid; }
.sub { color: #666; font-size: 9pt; margin: 0 0 3mm; }
.pb { break-before: page; }
table { border-collapse: collapse; width: 100%; }
td, th { border-bottom: .2mm solid #ccc; padding: 1.6mm 1.5mm; text-align: left; vertical-align: middle; }
th { font-size: 8.5pt; color: #666; font-weight: normal; }
tr { break-inside: avoid; }
.en { font-size: 12pt; font-weight: bold; }
.rd { color: #1f4e8c; font-size: 9pt; }
.sm { font-size: 8.5pt; color: #555; }
.box { border: .3mm solid #bbb; padding: 2mm 3mm; margin: 2mm 0; border-radius: 1.5mm; font-size: 9pt; }
.goal { background: #f1f6fc; border-color: #b9cde6; font-size: 10pt; }
.cb { display: inline-block; width: 4mm; height: 4mm; border: .3mm solid #777; margin-right: 1.5mm; vertical-align: -.7mm; }
.cbs i { display: inline-block; width: 3.4mm; height: 3.4mm; border: .3mm solid #777; margin-right: .8mm; }
.plan td:first-child { white-space: nowrap; font-weight: bold; width: 24mm; }
.say { font-size: 10.5pt; background: #f5f5f5; border-radius: 1.5mm; padding: 2mm 3mm; margin: 2mm 0; }
.tips td:first-child { font-weight: bold; white-space: nowrap; width: 30mm; }
.dl td { padding: 2.2mm 2mm; border-bottom: .2mm dashed #bbb; }
.dl .who { width: 6mm; color: #888; }
.dl .z { width: 55%; font-size: 12pt; }
.dl .r { border-left: .3mm dashed #999; padding-left: 4mm; }
.wr { margin-bottom: 4mm; break-inside: avoid; }
.wr .cap { font-size: 9pt; color: #555; }
.ln { border-bottom: .3mm solid #999; height: 9mm; position: relative; }
.ln::after { content: ""; position: absolute; left: 0; right: 0; top: 50%; border-top: .15mm dashed #ccc; }
.ln .g { position: absolute; left: 0; bottom: .8mm; font-size: 16pt; color: #c4c4c4; letter-spacing: 1mm; white-space: nowrap; font-family: "DejaVu Sans", sans-serif; }
.tst td { padding: 1mm 1.5mm; }
.fill { font-size: 12pt; margin: 2mm 0; }
.fill u { display: inline-block; width: 38mm; border-bottom: .3mm solid #666; text-decoration: none; }
`;

const rows = r => `<table><tr><th></th><th>ภาษาอังกฤษ</th><th>เน้นเสียง (ตัวใหญ่ = หนัก)</th><th>ความหมาย</th><th>พูดแล้ว</th></tr>` +
  r.map(x => `<tr><td><span class="cb"></span></td><td class="en">${esc(x[0])}</td><td class="rd">${esc(x[1])}</td><td>${esc(x[2])}</td><td class="cbs"><i></i><i></i><i></i><i></i><i></i></td></tr>`).join('') + `</table>`;

function build() {
  let h = `<h1>English วันที่ 4 — อนาคต วัน ตัวเลข</h1>
  <p class="sub">ใบงานพรุ่งนี้คู่กับภาษาจีนวันที่ 3 · ประมาณ 40 นาที · ฟัง-พูด-อ่าน-เขียน · มีเฉพาะสิ่งที่สอนจริงในใบนี้ · สำเนียงอเมริกัน</p>
  <div class="box goal"><b>เป้าหมาย:</b> นับเลข 11–100 ได้ บอกวันในสัปดาห์ บอกแผนพรุ่งนี้ด้วย <b>I’m going to…</b> และบอกความชอบ/ความต้องการที่ทำงาน (24 ประโยค)</div>
  <h2>แผน (40 นาที)</h2>
  <table class="plan">
  <tr><td><span class="cb"></span>5 นาที</td><td><b>ทบทวนวันที่ 3:</b> ทดสอบตัวเองจากใบเก่า ข้อที่ยังไม่ติ๊กให้พูดซ้ำ</td></tr>
  <tr><td><span class="cb"></span>15 นาที</td><td><b>พูด:</b> กลุ่ม A (ตัวเลขและวัน) และกลุ่ม B (แผนพรุ่งนี้) ประโยคละ 5 รอบ</td></tr>
  <tr><td><span class="cb"></span>5 นาที</td><td><b>กลุ่ม C:</b> ความชอบ ที่ทำงาน (หน้า 3)</td></tr>
  <tr><td><span class="cb"></span>5 นาที</td><td><b>อ่าน:</b> บทสนทนา (หน้า 4) สลับบทบาท A/B</td></tr>
  <tr><td><span class="cb"></span>10 นาที</td><td><b>เขียน + ทดสอบ:</b> คัดประโยค 5 ข้อ เติมคำ และทดสอบตัวเอง (หน้า 4–5)</td></tr>
  </table>
  <h2>หลักที่จะสอนวันนี้</h2>
  <table class="tips">
  <tr><td>13–19 กับ 30–90</td><td>ฟังคล้ายกัน แยกที่เน้นเสียง: thir-<b>TEEN</b> (13) / <b>THIR</b>-ty (30) · -teen หนัก, -ty เบา</td></tr>
  <tr><td>วันในสัปดาห์</td><td><b>Monday</b> จันทร์ · <b>Tuesday</b> อังคาร · <b>Wednesday</b> พุธ (เวน-ซเดย์) · <b>Thursday</b> พฤหัส · <b>Friday</b> ศุกร์ · <b>Saturday</b> เสาร์ · <b>Sunday</b> อาทิตย์</td></tr>
  <tr><td>แผนในอนาคต</td><td><b>I’m going to</b> + กริยา: I’m going to work. · ถามด้วย <b>What are you going to do?</b></td></tr>
  <tr><td>ตัดสินใจตอนนี้</td><td><b>I’ll</b> + กริยา: I’ll call you later. (I’ll = I will)</td></tr>
  <tr><td>ชอบ / ไม่ชอบ</td><td><b>I like…</b> · <b>I don’t like…</b> · ถาม <b>Do you like…?</b></td></tr>
  </table>
  <div class="box">ตัวใหญ่ในตาราง = พยางค์ที่เน้นเสียงหนัก · ไม่มีคำอ่านไทย ให้ฟังจากผู้ช่วยเสียงแล้วพูดตาม · คำแปลไทยผมแปลเอง อาจมีนัยอื่นตามบริบท</div>`;

  h += `<h2 class="pb">กลุ่ม A: ตัวเลข 11–100 และวัน</h2>` + rows(A) +
    `<h2>กลุ่ม B: แผนพรุ่งนี้</h2>` + rows(B);
  h += `<h2 class="pb">กลุ่ม C: ความชอบและที่ทำงาน</h2>` + rows(C) +
    `<div class="say">บอกผู้ช่วยเสียง: <b>“วันนี้เรียนอังกฤษวันที่ 4 ใช้เฉพาะประโยคในชีต พูดปกติ ถามฉันแบบสุ่มด้วย What are you going to do tomorrow? แล้วแก้ประโยคให้ฉัน”</b></div>`;

  h += `<h2 class="pb">อ่านออกเสียง <span class="sm">(อ่านดังๆ → ปิดคำแปลไทย → สลับบทบาท A/B)</span></h2>
  <table class="dl">` + READ.map(r => `<tr><td class="who">${r[0]}</td><td class="z">${esc(r[1])}</td><td class="r sm">${esc(r[2])}</td></tr>`).join('') + `</table>
  <h2>คัดประโยค <span class="sm">(เขียนทับตัวจาง → เขียนเองอีก 1 บรรทัด)</span></h2>` +
    WRITE.map(w => `<div class="wr"><div class="ln"><span class="g" style="font-size:13pt">${esc(w)}</span></div><div class="ln"></div></div>`).join('');

  h += `<h2 class="pb">เติมคำ (เขียนเอง)</h2>
  <p class="fill">What <u></u> is it today?</p>
  <p class="fill">I’m <u></u> to work tomorrow.</p>
  <p class="fill">I’ll <u></u> you later.</p>
  <p class="fill"><u></u> you like your job?</p>
  <p class="fill">I <u></u> like cold weather.</p>
  <p class="fill">Can I <u></u> early today?</p>
  <p class="sm">เฉลย: day · going · call · Do · don’t · leave</p>
  <h2>ทดสอบตัวเอง <span class="sm">(ปิดฝั่งอังกฤษ ดูคำไทยแล้วพูด ติ๊กเมื่อพูดได้)</span></h2>
  <table class="tst">` + TEST.map((t, i) => `<tr><td style="width:8mm;color:#888">${i + 1}</td><td>${esc(t[2])}</td><td style="width:62mm" class="sm">${esc(t[0])}</td><td style="width:28mm"><span class="cb"></span><span class="sm">พูดได้</span></td></tr>`).join('') + `</table>`;
  return `<!doctype html><html lang="th"><head><meta charset="utf-8"><title>English วันที่ 4</title><style>${CSS}</style></head><body>${h}</body></html>`;
}

(async () => {
  const browser = await chromium.launch();
  const p = await browser.newPage();
  await p.setContent(build(), { waitUntil: 'load' });
  await p.pdf({ path: path.join(OUT, 'english-day4.pdf'), format: 'A4', printBackground: true, margin: { top: '12mm', bottom: '12mm', left: '14mm', right: '14mm' }, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#888"><span class="pageNumber"></span> / <span class="totalPages"></span></div>' });
  await browser.close();
  console.log('wrote english-day4.pdf');
})();
