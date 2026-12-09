/* ใบงานภาษาอังกฤษ "วันที่ 1" สำหรับคนที่ยังไม่รู้ศัพท์เลย (ฟัง-พูด-อ่าน-เขียน)
   รัน: node tools/build-english-day1.js → print/english-day1.pdf */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const OUT = path.join(__dirname, '..', 'print');
fs.mkdirSync(OUT, { recursive: true });
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// [อังกฤษ, คำอ่านโดยประมาณ, ไทย]
const A = [
  ['Hello.', 'เฮลโหล', 'สวัสดี'],
  ['Hi.', 'ไฮ', 'หวัดดี (กันเอง)'],
  ['Thank you.', 'แธงค์ ยู', 'ขอบคุณ'],
  ['You’re welcome.', 'ยัวร์ เวลคัม', 'ยินดี / ไม่เป็นไร'],
  ['Sorry.', 'ซอรี่', 'ขอโทษ'],
  ['No problem.', 'โนว พรอบเบลม', 'ไม่เป็นไร'],
  ['Goodbye.', 'กู๊ดบาย', 'ลาก่อน'],
  ['See you tomorrow.', 'ซี ยู ทูมอร์โรว', 'เจอกันพรุ่งนี้']
];
const B = [
  ['What’s your name?', 'วอทส์ ยัวร์ เนม', 'คุณชื่ออะไร'],
  ['My name is ____.', 'ไม เนม อิซ ___', 'ฉันชื่อ ____'],
  ['Where are you from?', 'แวร์ อาร์ ยู ฟรอม', 'คุณมาจากไหน'],
  ['I’m from Thailand.', 'แอม ฟรอม ไทแลนด์', 'ฉันมาจากประเทศไทย'],
  ['How are you?', 'ฮาว อาร์ ยู', 'สบายดีไหม'],
  ['I’m fine, thank you. And you?', 'แอม ไฟน์ แธงค์ ยู แอนด์ ยู', 'สบายดี ขอบคุณ แล้วคุณล่ะ']
];
const C = [
  ['Slower, please.', 'สโลว์เออร์ พลีส', 'ช้าลงหน่อย'],
  ['Can you say it again?', 'แคน ยู เซย์ อิท อะเกน', 'พูดอีกครั้งได้ไหม'],
  ['I don’t understand.', 'ไอ โดนท์ อันเดอร์สแตนด์', 'ฉันไม่เข้าใจ'],
  ['What does ____ mean?', 'วอท ดาซ ___ มีน', '____ แปลว่าอะไร'],
  ['I speak a little English.', 'ไอ สปีค อะ ลิทเทิล อิงลิช', 'ฉันพูดอังกฤษได้นิดหน่อย']
];
const READ = [
  ['A', 'Hello! What’s your name?', 'สวัสดี คุณชื่ออะไร'],
  ['B', 'Hi. My name is Somchai. And you?', 'หวัดดี ฉันชื่อสมชาย แล้วคุณล่ะ'],
  ['A', 'My name is Anna. Where are you from?', 'ฉันชื่อแอนนา คุณมาจากไหน'],
  ['B', 'I’m from Thailand. How are you?', 'ฉันมาจากไทย สบายดีไหม'],
  ['A', 'I’m fine, thank you.', 'สบายดี ขอบคุณ'],
  ['B', 'Goodbye! See you tomorrow.', 'ลาก่อน เจอกันพรุ่งนี้']
];
const WRITE = ['hello', 'thank you', 'sorry', 'name', 'Thailand'];
const TEST = [...A, ...B, ...C.slice(0, 3)];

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
.fill { font-size: 12pt; margin: 3mm 0; }
.fill u { display: inline-block; width: 38mm; border-bottom: .3mm solid #666; text-decoration: none; }
`;

const rows = r => `<table><tr><th></th><th>ภาษาอังกฤษ</th><th>คำอ่านโดยประมาณ</th><th>ความหมาย</th><th>พูดแล้ว</th></tr>` +
  r.map(x => `<tr><td><span class="cb"></span></td><td class="en">${esc(x[0])}</td><td class="rd">${esc(x[1])}</td><td>${esc(x[2])}</td><td class="cbs"><i></i><i></i><i></i><i></i><i></i></td></tr>`).join('') + `</table>`;

function build() {
  let h = `<h1>English วันที่ 1 — เริ่มจากศูนย์</h1>
  <p class="sub">ใบงานสำหรับเรียนตอนเย็น ประมาณ 35 นาที · ฟัง-พูด-อ่าน-เขียน · เหมาะกับคนที่ยังไม่รู้ศัพท์เลย · สำเนียงอเมริกัน</p>
  <div class="box goal"><b>เป้าหมายคืนนี้:</b> พูดได้ 19 ประโยคสั้นๆ ทักทาย ขอบคุณ ขอโทษ แนะนำตัว ถามชื่อ/ถามว่ามาจากไหน และ <b>ประโยคเอาตัวรอด</b> เวลาฟังไม่ทัน (“Slower, please.”)</div>
  <h2>แผนคืนนี้ (35 นาที)</h2>
  <table class="plan">
  <tr><td><span class="cb"></span>5 นาที</td><td><b>ฟัง:</b> ให้ผู้ช่วยเสียงพูดประโยคในหน้า 2 ช้าๆ ฟังก่อน ยังไม่ต้องพูด</td></tr>
  <tr><td><span class="cb"></span>15 นาที</td><td><b>พูด:</b> พูดตามทีละประโยค ประโยคละ 5 รอบ ติ๊กช่อง เริ่มจากกลุ่ม C (เอาตัวรอด) เพราะใช้ได้ทันที</td></tr>
  <tr><td><span class="cb"></span>5 นาที</td><td><b>อ่าน:</b> อ่านบทสนทนาสั้นๆ (หน้า 3) ออกเสียงดังๆ แล้วลองปิดคำแปลไทย</td></tr>
  <tr><td><span class="cb"></span>5 นาที</td><td><b>เขียน:</b> คัดคำ 5 คำ (หน้า 3) พร้อมพูดออกเสียงทุกครั้ง</td></tr>
  <tr><td><span class="cb"></span>5 นาที</td><td><b>ทดสอบ:</b> ดูคำไทยแล้วพูดอังกฤษ (หน้า 4)</td></tr>
  </table>
  <h2>เสียงที่คนไทยมักพลาด <span class="sm">(ฟังให้ออก พูดให้คนเข้าใจ)</span></h2>
  <table class="tips">
  <tr><td>เสียงท้ายคำ</td><td>ภาษาอังกฤษต้องออกเสียงท้ายคำ เช่น <b>tired</b> (ไทร์-ด), <b>name</b> (เนม), <b>help</b> (เฮลพ์) ไม่ตัดทิ้ง</td></tr>
  <tr><td>เสียง S ท้ายคำ</td><td>friend<b>s</b>, what’<b>s</b> ต้องมีเสียง ส เบาๆ ท้ายคำ</td></tr>
  <tr><td>เสียง th</td><td>thank, Thailand — วางปลายลิ้นเบาๆ ที่ฟัน แล้วปล่อยลม (ไม่ใช่ ท หรือ ต)</td></tr>
  <tr><td>เสียง R และ L</td><td>R ม้วนลิ้นไม่แตะเพดาน (red) · L ปลายลิ้นแตะเหงือกบน (light)</td></tr>
  <tr><td>การเน้นเสียง</td><td>คำหลายพยางค์เน้นหนึ่งพยางค์: <b>SAL</b>-ad, <b>TO</b>-mor-row ไม่พูดเรียบเท่ากัน</td></tr>
  </table>
  <div class="box">ช่อง “คำอ่านโดยประมาณ” เป็นตัวช่วยเริ่มต้น เสียงจริงในภาษาไทยเขียนไม่ได้เป๊ะ ให้ฟังจากผู้ช่วยเสียงเป็นหลัก</div>`;

  h += `<h2 class="pb">กลุ่ม A: ทักทายและมารยาท</h2>` + rows(A) +
    `<h2>กลุ่ม B: แนะนำตัว (มีประโยคคำถาม)</h2>` + rows(B) +
    `<h2>กลุ่ม C: ประโยคเอาตัวรอด <span class="sm">(ท่องก่อนอย่างอื่น)</span></h2>` + rows(C);

  h += `<h2 class="pb">อ่านออกเสียง <span class="sm">(อ่านอังกฤษดังๆ → ปิดคำแปลไทยด้วยกระดาษ → อ่านอีกรอบ)</span></h2>
  <table class="dl">` + READ.map(r => `<tr><td class="who">${r[0]}</td><td class="z">${esc(r[1])}</td><td class="r sm">${esc(r[2])}</td></tr>`).join('') + `</table>
  <div class="say">สคริปต์คุยกับผู้ช่วยเสียง: <b>“วันนี้เรียนอังกฤษวันที่ 1 ฉันยังไม่รู้ศัพท์เลย ช่วยอธิบายเป็นภาษาไทย พูดอังกฤษช้าๆ ทีละประโยคให้ฉันพูดตาม แล้วบอกว่าออกเสียงถูกไหม”</b><br>
  <span class="sm">ถ้าฟังไม่ทัน พูดว่า “Slower, please.” · อยากฟังซ้ำพูดว่า “Can you say it again?” · ไม่รู้ความหมายพูดว่า “What does ____ mean?”</span></div>
  <h2>คัดคำศัพท์ <span class="sm">(เขียนทับตัวจาง 1 บรรทัด → เขียนเองอีก 1 บรรทัด)</span></h2>` +
    WRITE.map(w => `<div class="wr"><div class="cap">${esc(w)}</div><div class="ln"><span class="g">${esc(w)}&nbsp;&nbsp;${esc(w)}&nbsp;&nbsp;${esc(w)}</span></div><div class="ln"></div></div>`).join('');

  h += `<h2 class="pb">เติมคำ (เขียนเอง)</h2>
  <p class="fill">My name is <u></u>.</p>
  <p class="fill">I’m from <u></u>.</p>
  <p class="fill">Thank <u></u>.</p>
  <p class="fill">Slower, <u></u>.</p>
  <p class="sm">เฉลย: ชื่อของคุณ · Thailand · you · please</p>
  <h2>ทดสอบตัวเอง <span class="sm">(ปิดฝั่งอังกฤษ ดูคำไทยแล้วพูด ติ๊กเมื่อพูดได้)</span></h2>
  <table>` + TEST.map((t, i) => `<tr><td style="width:8mm;color:#888">${i + 1}</td><td>${esc(t[2])}</td><td style="width:60mm" class="sm">${esc(t[0])}</td><td style="width:28mm"><span class="cb"></span><span class="sm">พูดได้</span></td></tr>`).join('') + `</table>
  <div class="box"><b>พรุ่งนี้:</b> ทบทวนข้อที่ยังไม่ติ๊ก แล้วต่อด้วยตัวเลข 1–10, เวลา และคำถาม “How much is it?” · ฝึกสั้นๆ ทุกวันดีกว่าฝึกยาวทีเดียว · คำแปลและคำอ่านไทยเขียนเองเพื่อให้เข้าใจง่าย อาจมีนัยอื่นตามบริบท</div>`;
  return `<!doctype html><html lang="th"><head><meta charset="utf-8"><title>English วันที่ 1</title><style>${CSS}</style></head><body>${h}</body></html>`;
}

(async () => {
  const browser = await chromium.launch();
  const p = await browser.newPage();
  await p.setContent(build(), { waitUntil: 'load' });
  await p.pdf({ path: path.join(OUT, 'english-day1.pdf'), format: 'A4', printBackground: true, margin: { top: '12mm', bottom: '12mm', left: '14mm', right: '14mm' }, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#888"><span class="pageNumber"></span> / <span class="totalPages"></span></div>' });
  await browser.close();
  console.log('wrote english-day1.pdf');
})();
