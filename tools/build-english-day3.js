/* ใบงานภาษาอังกฤษ "วันที่ 3" (อดีต Could you… งาน) สอนเท่าที่อยู่ในใบ
   รัน: node tools/build-english-day3.js → print/english-day3.pdf */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const OUT = path.join(__dirname, '..', 'print');
fs.mkdirSync(OUT, { recursive: true });
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// [อังกฤษ, เน้นเสียง, ไทย]
const A = [
  ['What did you do yesterday?', 'what did you DO YES-ter-day', 'เมื่อวานคุณทำอะไร'],
  ['I worked yesterday.', 'I WORKED YES-ter-day', 'เมื่อวานฉันทำงาน'],
  ['I went to work at eight.', 'I WENT to WORK at EIGHT', 'ฉันไปทำงานแปดโมง'],
  ['I finished at five.', 'I FIN-ished at FIVE', 'ฉันเลิกงานห้าโมง'],
  ['I ate rice for lunch.', 'I ATE RICE for LUNCH', 'ฉันกินข้าวมื้อเที่ยง'],
  ['I slept six hours.', 'I SLEPT SIX HOURS', 'ฉันนอนหกชั่วโมง'],
  ['Where did you go?', 'where did you GO', 'คุณไปไหนมา'],
  ['I went home.', 'I WENT HOME', 'ฉันกลับบ้าน']
];
const B = [
  ['Could you help me, please?', 'could you HELP me please', 'ช่วยฉันหน่อยได้ไหม'],
  ['Could you say it again, please?', 'could you SAY it a-GAIN please', 'พูดอีกครั้งได้ไหม'],
  ['Could you speak slowly, please?', 'could you SPEAK SLOW-ly please', 'พูดช้าๆ ได้ไหม'],
  ['Could you show me?', 'could you SHOW me', 'ช่วยทำให้ดูได้ไหม'],
  ['Could you wait a minute?', 'could you WAIT a MIN-ute', 'รอสักครู่ได้ไหม'],
  ['Excuse me.', 'ex-CUSE me', 'ขอโทษนะ (เรียกให้สนใจ)'],
  ['Thank you for your help.', 'THANK you for your HELP', 'ขอบคุณที่ช่วย']
];
const C = [
  ['I work eight hours a day.', 'I WORK EIGHT HOURS a DAY', 'ฉันทำงานวันละแปดชั่วโมง'],
  ['I can use this machine.', 'I can USE this ma-CHINE', 'ฉันใช้เครื่องนี้ได้'],
  ['Is it safe?', 'is it SAFE', 'ปลอดภัยไหม'],
  ['Where do I put this?', 'where do I PUT this', 'ฉันวางอันนี้ที่ไหน'],
  ['What should I do now?', 'what should I DO NOW', 'ตอนนี้ฉันควรทำอะไร'],
  ['I finished my work.', 'I FIN-ished my WORK', 'ฉันทำงานเสร็จแล้ว'],
  ['I need a day off tomorrow.', 'I NEED a DAY OFF to-MOR-row', 'พรุ่งนี้ฉันต้องหยุด 1 วัน'],
  ['I’m not feeling well.', 'I’m not FEEL-ing WELL', 'ฉันไม่ค่อยสบาย'],
  ['I didn’t understand.', 'I DID-n’t un-der-STAND', 'ฉันไม่เข้าใจ']
];
const READ = [
  ['A', 'What did you do yesterday?', 'เมื่อวานคุณทำอะไร'],
  ['B', 'I worked yesterday. I finished at five.', 'เมื่อวานฉันทำงาน ฉันเลิกห้าโมง'],
  ['A', 'Excuse me. Could you help me, please?', 'ขอโทษนะ ช่วยฉันหน่อยได้ไหม'],
  ['B', 'Sure. Where do I put this?', 'ได้เลย ฉันวางอันนี้ที่ไหน'],
  ['A', 'Is it safe?', 'ปลอดภัยไหม'],
  ['B', 'Yes. Thank you for your help.', 'ใช่ ขอบคุณที่ช่วย'],
  ['A', 'No problem.', 'ไม่เป็นไร']
];
const WRITE = ['I worked yesterday.', 'I went home.', 'Could you help me, please?', 'Where do I put this?', 'I need a day off tomorrow.'];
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
  let h = `<h1>English วันที่ 3 — อดีตและการขอร้อง</h1>
  <p class="sub">ใบงานเรียนวันที่ 3 · ประมาณ 40 นาที · ฟัง-พูด-อ่าน-เขียน · มีเฉพาะสิ่งที่สอนจริงในใบนี้ · สำเนียงอเมริกัน</p>
  <div class="box goal"><b>เป้าหมาย:</b> เล่าเรื่องเมื่อวานเป็นประโยคสั้นๆ ได้ (อดีต) ขอให้คนช่วยอย่างสุภาพด้วย <b>Could you…?</b> และพูดเรื่องงานเบื้องต้นได้ (24 ประโยค)</div>
  <h2>แผน (40 นาที)</h2>
  <table class="plan">
  <tr><td><span class="cb"></span>5 นาที</td><td><b>ทบทวนวันที่ 2:</b> ทดสอบตัวเองจากใบเก่า ข้อที่ยังไม่ติ๊กให้พูดซ้ำ</td></tr>
  <tr><td><span class="cb"></span>15 นาที</td><td><b>พูด:</b> กลุ่ม A (อดีต) และกลุ่ม B (Could you…?) พูดตามทีละประโยค ประโยคละ 5 รอบ</td></tr>
  <tr><td><span class="cb"></span>5 นาที</td><td><b>งาน:</b> กลุ่ม C (หน้า 3) พูดแล้วลองตอบโดยไม่ดูใบ</td></tr>
  <tr><td><span class="cb"></span>5 นาที</td><td><b>อ่าน:</b> บทสนทนาสั้นๆ (หน้า 4) อ่านออกเสียง สลับบทบาท A/B</td></tr>
  <tr><td><span class="cb"></span>10 นาที</td><td><b>เขียน + ทดสอบ:</b> คัดประโยค 5 ข้อ เติมคำ และทดสอบตัวเอง (หน้า 4–5)</td></tr>
  </table>
  <h2>หลักที่จะสอนวันนี้</h2>
  <table class="tips">
  <tr><td>อดีต (ปกติ)</td><td>เติม <b>-ed</b>: work → <b>worked</b>, finish → <b>finished</b> · เสียง -ed ท้ายคำออกเป็น “t” เบาๆ (worked ≈ เวิร์กท์, finished ≈ ฟินนิชท์)</td></tr>
  <tr><td>อดีต (ไม่ปกติ)</td><td>จำเป็นคำๆ: go → <b>went</b> · eat → <b>ate</b> · sleep → <b>slept</b></td></tr>
  <tr><td>ถามอดีต</td><td>ใช้ <b>did</b> + กริยาช่องเดิม: <b>What did you do?</b> · <b>Where did you go?</b> (ไม่พูด “did you went”)</td></tr>
  <tr><td>ปฏิเสธอดีต</td><td><b>didn’t</b> + กริยาช่องเดิม: <b>I didn’t understand.</b></td></tr>
  <tr><td>ขอร้องสุภาพ</td><td><b>Could you</b> + กริยา + please: <b>Could you help me, please?</b></td></tr>
  </table>
  <div class="box">ตัวใหญ่ในตาราง = พยางค์ที่เน้นเสียงหนัก · ไม่มีคำอ่านไทย ให้ฟังจากผู้ช่วยเสียงแล้วพูดตาม · คำแปลไทยผมแปลเอง อาจมีนัยอื่นตามบริบท</div>`;

  h += `<h2 class="pb">กลุ่ม A: เล่าเรื่องเมื่อวาน (อดีต)</h2>` + rows(A) +
    `<h2>กลุ่ม B: ขอร้องอย่างสุภาพ</h2>` + rows(B);
  h += `<h2 class="pb">กลุ่ม C: งานและเอาตัวรอด</h2>` + rows(C) +
    `<div class="say">บอกผู้ช่วยเสียง: <b>“วันนี้เรียนอังกฤษวันที่ 3 ใช้เฉพาะประโยคในชีต พูดปกติ ถามฉันแบบสุ่มด้วย What did you do yesterday? แล้วแก้ประโยคให้ฉัน”</b></div>`;

  h += `<h2 class="pb">อ่านออกเสียง: ที่ทำงาน <span class="sm">(อ่านดังๆ → ปิดคำแปลไทย → สลับบทบาท A/B)</span></h2>
  <table class="dl">` + READ.map(r => `<tr><td class="who">${r[0]}</td><td class="z">${esc(r[1])}</td><td class="r sm">${esc(r[2])}</td></tr>`).join('') + `</table>
  <h2>คัดประโยค <span class="sm">(เขียนทับตัวจาง → เขียนเองอีก 1 บรรทัด)</span></h2>` +
    WRITE.map(w => `<div class="wr"><div class="ln"><span class="g" style="font-size:13pt">${esc(w)}</span></div><div class="ln"></div></div>`).join('');

  h += `<h2 class="pb">เติมคำ (เขียนเอง)</h2>
  <p class="fill">What <u></u> you do yesterday?</p>
  <p class="fill">I <u></u> home.</p>
  <p class="fill">Could you <u></u> me, please?</p>
  <p class="fill">I <u></u> six hours.</p>
  <p class="fill">Where <u></u> you go?</p>
  <p class="fill">I <u></u> eight hours a day.</p>
  <p class="sm">เฉลย: did · went · help · slept · did · work</p>
  <h2>ทดสอบตัวเอง <span class="sm">(ปิดฝั่งอังกฤษ ดูคำไทยแล้วพูด ติ๊กเมื่อพูดได้)</span></h2>
  <table class="tst">` + TEST.map((t, i) => `<tr><td style="width:8mm;color:#888">${i + 1}</td><td>${esc(t[2])}</td><td style="width:62mm" class="sm">${esc(t[0])}</td><td style="width:28mm"><span class="cb"></span><span class="sm">พูดได้</span></td></tr>`).join('') + `</table>`;
  return `<!doctype html><html lang="th"><head><meta charset="utf-8"><title>English วันที่ 3</title><style>${CSS}</style></head><body>${h}</body></html>`;
}

(async () => {
  const browser = await chromium.launch();
  const p = await browser.newPage();
  await p.setContent(build(), { waitUntil: 'load' });
  await p.pdf({ path: path.join(OUT, 'english-day3.pdf'), format: 'A4', printBackground: true, margin: { top: '12mm', bottom: '12mm', left: '14mm', right: '14mm' }, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#888"><span class="pageNumber"></span> / <span class="totalPages"></span></div>' });
  await browser.close();
  console.log('wrote english-day3.pdf');
})();
