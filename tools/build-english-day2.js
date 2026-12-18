/* ใบงานภาษาอังกฤษ "วันที่ 2" ยากขึ้นจากวันที่ 1 (เวลา ซื้อของ งาน คำถาม)
   รัน: node tools/build-english-day2.js → print/english-day2.pdf */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const OUT = path.join(__dirname, '..', 'print');
fs.mkdirSync(OUT, { recursive: true });
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// [อังกฤษ, เน้นเสียง, ไทย]
const A = [
  ['What time is it?', 'what TIME is it', 'กี่โมงแล้ว'],
  ['It’s three o’clock.', 'it’s three o’CLOCK', 'สามโมงตรง'],
  ['What time do you start?', 'what TIME do you START', 'คุณเริ่มงานกี่โมง'],
  ['I start at eight.', 'I START at EIGHT', 'ฉันเริ่มแปดโมง'],
  ['What time do you finish?', 'what TIME do you FIN-ish', 'คุณเลิกงานกี่โมง'],
  ['I finish at five.', 'I FIN-ish at FIVE', 'ฉันเลิกห้าโมง'],
  ['One, two, three, four, five.', 'ONE two THREE four FIVE', 'หนึ่ง ถึง ห้า'],
  ['Six, seven, eight, nine, ten.', 'SIX SEV-en EIGHT nine TEN', 'หก ถึง สิบ']
];
const B = [
  ['How much is it?', 'how MUCH is it', 'ราคาเท่าไร'],
  ['It’s ten dollars.', 'it’s TEN DOL-lars', 'สิบดอลลาร์'],
  ['Do you have water?', 'do you HAVE WA-ter', 'มีน้ำไหม'],
  ['I’d like some rice, please.', 'I’d LIKE some RICE please', 'ขอข้าวหน่อย'],
  ['Can I have the bill, please?', 'can I HAVE the BILL please', 'ขอเช็กบิลหน่อย'],
  ['I need to go to the restroom.', 'I NEED to GO to the REST-room', 'ขอไปห้องน้ำ'],
  ['Where is the bus stop?', 'where is the BUS stop', 'ป้ายรถเมล์อยู่ที่ไหน']
];
const C = [
  ['I’m looking for a job.', 'I’m LOOK-ing for a JOB', 'ฉันกำลังหางาน'],
  ['I work in a factory.', 'I WORK in a FAC-to-ry', 'ฉันทำงานในโรงงาน'],
  ['I have some experience.', 'I HAVE some ex-PE-ri-ence', 'ฉันมีประสบการณ์บ้าง'],
  ['I can work every day.', 'I can WORK EV-ery day', 'ฉันทำงานได้ทุกวัน'],
  ['When do I start?', 'when do I START', 'ฉันเริ่มงานเมื่อไร'],
  ['How much is the pay?', 'how MUCH is the PAY', 'ค่าแรงเท่าไร'],
  ['Can I ask a question?', 'can I ASK a QUES-tion', 'ขอถามได้ไหม'],
  ['I’m sorry I’m late.', 'I’m SOR-ry I’m LATE', 'ขอโทษที่มาสาย'],
  ['I will call you tomorrow.', 'I will CALL you to-MOR-row', 'พรุ่งนี้ฉันจะโทรหา']
];
const Q = [
  ['What', 'อะไร', 'What do you want?'],
  ['Where', 'ที่ไหน', 'Where do you live?'],
  ['When', 'เมื่อไร', 'When do you work?'],
  ['Who', 'ใคร', 'Who is your boss?'],
  ['Why', 'ทำไม', 'Why are you late?'],
  ['How', 'อย่างไร', 'How do you go to work?'],
  ['How much', 'เท่าไร (ราคา)', 'How much is this?'],
  ['How many', 'กี่ (จำนวน)', 'How many hours do you work?']
];
const READ = [
  ['A', 'Hello. Are you looking for a job?', 'สวัสดี คุณกำลังหางานไหม'],
  ['B', 'Yes. I’m looking for a job in a factory.', 'ใช่ ฉันหางานในโรงงาน'],
  ['A', 'Do you have any experience?', 'คุณมีประสบการณ์ไหม'],
  ['B', 'I have some experience. I can work every day.', 'ฉันมีประสบการณ์บ้าง ฉันทำงานได้ทุกวัน'],
  ['A', 'Good. You start tomorrow at eight.', 'ดี คุณเริ่มพรุ่งนี้แปดโมง'],
  ['B', 'Thank you. What time do I finish?', 'ขอบคุณ ฉันเลิกกี่โมง'],
  ['A', 'You finish at five.', 'คุณเลิกห้าโมง'],
  ['B', 'Great. See you tomorrow!', 'เยี่ยม เจอกันพรุ่งนี้']
];
const WRITE = ['I’m looking for a job.', 'What time do you start?', 'How much is it?', 'Can you say it again?', 'I will call you tomorrow.'];
const TEST = [...A.slice(0, 6), ...B, ...C];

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
  let h = `<h1>English วันที่ 2 — ยากขึ้น</h1>
  <p class="sub">ใบงานเรียนพรุ่งนี้ ประมาณ 40 นาที · ฟัง-พูด-อ่าน-เขียน · ไม่มีคำอ่านไทย ให้ฟังจากผู้ช่วยเสียงแล้วดูจังหวะเน้นเสียง · สำเนียงอเมริกัน</p>
  <div class="box goal"><b>เป้าหมาย:</b> พูดได้ 24 ประโยค เรื่องเวลา ซื้อของ/สั่งอาหาร และ <b>การหางานโรงงาน</b> + ใช้คำถาม 8 คำ (What, Where, When…) ถามเองได้</div>
  <h2>แผน (40 นาที)</h2>
  <table class="plan">
  <tr><td><span class="cb"></span>5 นาที</td><td><b>ทบทวนวันที่ 1:</b> ทดสอบตัวเองจากใบเก่า ข้อที่ยังไม่ติ๊กให้พูดซ้ำ</td></tr>
  <tr><td><span class="cb"></span>5 นาที</td><td><b>ฟัง:</b> ให้ผู้ช่วยพูดกลุ่ม A–C ปกติ (ไม่ช้า) ลองจับว่าได้ยินคำไหนบ้าง</td></tr>
  <tr><td><span class="cb"></span>15 นาที</td><td><b>พูด:</b> พูดตามทีละประโยค ประโยคละ 5 รอบ แล้วลอง <b>ตอบโดยไม่ดูใบ</b></td></tr>
  <tr><td><span class="cb"></span>5 นาที</td><td><b>คำถาม:</b> ตารางคำถาม 8 คำ (หน้า 3) ตั้งคำถามของตัวเองคำละ 1 ประโยค</td></tr>
  <tr><td><span class="cb"></span>5 นาที</td><td><b>อ่าน:</b> บทสัมภาษณ์งานสั้นๆ (หน้า 4) อ่านออกเสียง สลับบทบาท A/B</td></tr>
  <tr><td><span class="cb"></span>5 นาที</td><td><b>เขียน + ทดสอบ:</b> คัดประโยค 5 ข้อ และทดสอบตัวเอง (หน้า 4–5)</td></tr>
  </table>
  <h2>ยากขึ้นตรงไหน</h2>
  <table class="tips">
  <tr><td>ประโยคยาวขึ้น</td><td>5–7 คำ ต้องจำลำดับคำ: <b>What time do you start?</b> (คำถาม → เวลา → do you → กริยา)</td></tr>
  <tr><td>เน้นเสียง</td><td>ภาษาอังกฤษไม่เน้นทุกคำ เน้นเฉพาะคำสำคัญ (ตัวใหญ่ในตาราง) คำเล็กอย่าง to, a, the พูดเร็วและเบา</td></tr>
  <tr><td>ตัวเลขและเวลา</td><td>thirteen (13) กับ thirty (30) ฟังคล้ายกัน ให้ฟังเน้นเสียง: thir-<b>TEEN</b> / <b>THIR</b>-ty</td></tr>
  <tr><td>ไม่มีคำอ่านไทย</td><td>ฟังจากผู้ช่วยเสียง แล้วพูดตาม ถ้าไม่ชัดให้ขอ “Can you say it again?”</td></tr>
  </table>
  <div class="box">ยังไม่คล่องวันที่ 1 ไม่ต้องรีบ ใช้ใบวันที่ 1 ซ้ำอีกวันได้ · คำแปลไทยผมแปลเอง อาจมีนัยอื่นตามบริบท</div>`;

  h += `<h2 class="pb">กลุ่ม A: เวลาและตัวเลข</h2>` + rows(A) +
    `<h2>กลุ่ม B: ซื้อของ สั่งอาหาร ถามทาง</h2>` + rows(B);
  h += `<h2 class="pb">กลุ่ม C: หางานและทำงาน</h2>` + rows(C) +
    `<h2>คำถาม 8 คำ <span class="sm">(Question words)</span></h2>
  <table><tr><th></th><th>คำ</th><th>ความหมาย</th><th>ตัวอย่าง</th><th>พูดแล้ว</th></tr>` +
    Q.map(q => `<tr><td><span class="cb"></span></td><td class="en">${esc(q[0])}</td><td>${esc(q[1])}</td><td>${esc(q[2])}</td><td class="cbs"><i></i><i></i><i></i></td></tr>`).join('') + `</table>
  <div class="box"><b>รูปแบบ:</b> คำถาม + do/does + ประธาน + กริยา → <b>Where do you live?</b> · <b>When do you work?</b> · ถ้ามี is/are: <b>Where is the bus stop?</b></div>`;

  h += `<h2 class="pb">อ่านออกเสียง: สัมภาษณ์งานโรงงาน <span class="sm">(อ่านดังๆ → ปิดคำแปลไทย → สลับบทบาท A/B)</span></h2>
  <table class="dl">` + READ.map(r => `<tr><td class="who">${r[0]}</td><td class="z">${esc(r[1])}</td><td class="r sm">${esc(r[2])}</td></tr>`).join('') + `</table>
  <div class="say">บอกผู้ช่วยเสียง: <b>“วันนี้เรียนอังกฤษวันที่ 2 พูดปกติไม่ต้องช้า ทดสอบฉันแบบสุ่ม ผู้ช่วยเป็นหัวหน้างาน ฉันเป็นคนสมัครงาน ตอบเป็นอังกฤษ แล้วแก้ประโยคให้ฉัน”</b></div>
  <h2>คัดประโยค <span class="sm">(เขียนทับตัวจาง → เขียนเองอีก 1 บรรทัด)</span></h2>` +
    WRITE.map(w => `<div class="wr"><div class="ln"><span class="g" style="font-size:13pt">${esc(w)}</span></div><div class="ln"></div></div>`).join('');

  h += `<h2 class="pb">เติมคำ (เขียนเอง)</h2>
  <p class="fill">What <u></u> is it? — It’s three o’clock.</p>
  <p class="fill">I’m looking <u></u> a job.</p>
  <p class="fill"><u></u> much is it? — It’s ten dollars.</p>
  <p class="fill">I start <u></u> eight.</p>
  <p class="fill"><u></u> is the bus stop?</p>
  <p class="fill">Can I <u></u> a question?</p>
  <p class="sm">เฉลย: time · for · How · at · Where · ask</p>
  <h2>ทดสอบตัวเอง <span class="sm">(ปิดฝั่งอังกฤษ ดูคำไทยแล้วพูด ติ๊กเมื่อพูดได้)</span></h2>
  <table class="tst">` + TEST.map((t, i) => `<tr><td style="width:8mm;color:#888">${i + 1}</td><td>${esc(t[2])}</td><td style="width:62mm" class="sm">${esc(t[0])}</td><td style="width:28mm"><span class="cb"></span><span class="sm">พูดได้</span></td></tr>`).join('') + `</table>
  <div class="box"><b>วันที่ 3:</b> ทบทวนข้อที่ยังไม่ติ๊ก แล้วต่อด้วยอดีต (I went / I worked) และประโยคขอร้อง (Could you…?)</div>`;
  return `<!doctype html><html lang="th"><head><meta charset="utf-8"><title>English วันที่ 2</title><style>${CSS}</style></head><body>${h}</body></html>`;
}

(async () => {
  const browser = await chromium.launch();
  const p = await browser.newPage();
  await p.setContent(build(), { waitUntil: 'load' });
  await p.pdf({ path: path.join(OUT, 'english-day2.pdf'), format: 'A4', printBackground: true, margin: { top: '12mm', bottom: '12mm', left: '14mm', right: '14mm' }, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#888"><span class="pageNumber"></span> / <span class="totalPages"></span></div>' });
  await browser.close();
  console.log('wrote english-day2.pdf');
})();
