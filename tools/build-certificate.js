/* ใบรับรองการเรียนด้วยตนเอง (เทมเพลตเว้นชื่อให้เขียนเอง)
   รัน: node tools/build-certificate.js → print/self-study-certificate.pdf */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const OUT = path.join(__dirname, '..', 'print');
fs.mkdirSync(OUT, { recursive: true });


// โลโก้ของเราเอง (ตราวงกลม: 学 + A) — ใช้ซ้ำได้ที่ print/logo.svg
const LOGO = (size) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 90" width="${size}" style="height:auto">
  <path d="M60,26 C44,17 22,17 5,24 L5,80 C22,73 44,73 60,82 C76,73 98,73 115,80 L115,24 C98,17 76,17 60,26 Z" fill="#8fb0dc"/>
  <path d="M60,18 C44,9 24,9 9,15 L9,70 C24,64 44,64 60,72 Z" fill="#1f3a6b"/>
  <path d="M60,18 C76,9 96,9 111,15 L111,70 C96,64 76,64 60,72 Z" fill="#1f3a6b"/>
  <g stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none">
    <path d="M18,27 C28,24 40,25 52,30"/><path d="M18,37 C28,34 40,35 52,40"/><path d="M18,47 C28,44 40,45 52,50"/>
    <path d="M102,27 C92,24 80,25 68,30"/><path d="M102,37 C92,34 80,35 68,40"/><path d="M102,47 C92,44 80,45 68,50"/>
  </g>
  <path d="M60,18 L60,72" stroke="#fff" stroke-width="2.2"/>
</svg>`;
fs.writeFileSync(path.join(OUT, 'logo.svg'), LOGO(240));

const CSS = `
@page { size: A4 landscape; margin: 0; }
* { box-sizing: border-box; }
body { margin: 0; font-family: "Loma", "DejaVu Sans", "WenQuanYi Zen Hei", sans-serif; color: #2b2b2b; }
.page { width: 297mm; height: 210mm; padding: 9mm; }
.frame { height: 100%; border: 1.6mm solid #1f3a6b; padding: 2mm; }
.inner { height: 100%; border: .4mm solid #1f3a6b; padding: 6mm 18mm; text-align: center; position: relative; }
.zh { font-family: "WenQuanYi Zen Hei", "Noto Sans SC", sans-serif; }
h1 { margin: 0; font-size: 25pt; color: #1f3a6b; }
.en { font-size: 14pt; letter-spacing: .4mm; color: #555; margin-top: 1mm; }
.zhT { font-size: 18pt; color: #1f3a6b; margin-top: 1mm; }
.org.th { font-size: 14pt; letter-spacing: 0; margin-bottom: 0; }
.org { font-size: 10pt; letter-spacing: .6mm; color: #1f3a6b; font-weight: bold; margin-bottom: 1mm; }
.lead { margin: 3mm 0 0; font-size: 12pt; }
.name { margin: 1mm auto 0; width: 150mm; border-bottom: .4mm solid #444; height: 11mm; }
.cap { font-size: 8.5pt; color: #777; }
.text { margin: 3mm auto 0; font-size: 12pt; line-height: 1.7; max-width: 215mm; }
.fields { display: flex; justify-content: center; gap: 12mm; margin-top: 4mm; font-size: 11pt; }
.f u { display: inline-block; width: 22mm; border-bottom: .3mm solid #444; text-decoration: none; }
.cb { display: inline-block; width: 4mm; height: 4mm; border: .3mm solid #555; vertical-align: -.7mm; margin: 0 1.5mm 0 3mm; }
.sig { position: absolute; left: 18mm; right: 18mm; bottom: 18mm; display: flex; justify-content: space-between; }
.sig div { width: 70mm; border-top: .3mm solid #444; padding-top: 1mm; font-size: 9.5pt; }
.note { position: absolute; left: 12mm; right: 12mm; bottom: 6mm; font-size: 8pt; color: #888; }
`;

const html = `<!doctype html><html lang="th"><head><meta charset="utf-8"><title>Learning Languages Course — Certificate</title><style>${CSS}</style></head><body>
<div class="page"><div class="frame"><div class="inner">
  <div style="margin:-2mm 0 1mm">${LOGO('30mm')}</div>
  <div class="org th">สถาบันคอร์สสอนภาษา</div>
  <div class="org">LEARNING LANGUAGES COURSE</div>
  <h1>ใบรับรองการเรียนด้วยตนเอง</h1>
  <div class="en">CERTIFICATE OF SELF-STUDY</div>
  <div class="zhT zh">自学证书</div>
  <div class="lead">ขอมอบให้ &nbsp;/&nbsp; Awarded to</div>
  <div class="name"></div>
  <div class="cap">ชื่อผู้เรียน (เขียนเอง) · Name</div>
  <div class="text">ผู้เรียนภาษาจีนและภาษาอังกฤษอย่างสม่ำเสมอครบ 1 เดือน<br>และผ่านแบบทดสอบรวมของเดือนด้วยคะแนนตั้งแต่ 80% ขึ้นไป<br>
  <span style="font-size:10.5pt;color:#555">For consistent study and passing the monthly self-test with 80% or higher.</span></div>
  <div class="fields">
    <div class="f">ภาษา <span class="cb"></span>จีน <span class="zh">中文</span> <span class="cb"></span>อังกฤษ English</div>
    <div class="f">เรียน <u></u> / 30 วัน</div>
    <div class="f">คะแนนทดสอบ <u></u> %</div>
  </div>
  <div class="sig"><div>วันที่ · Date<br><span style="color:#777;font-size:8.5pt">ออก ณ สถาบันคอร์สสอนภาษา</span></div><div>ลายเซ็นผู้เรียน · Signature</div></div>
  <div class="note">ออกโดยคอร์ส Learning Languages ของเราเองเพื่อเป็นกำลังใจ ไม่ใช่วุฒิการศึกษาหรือผลสอบ HSK / ภาษาอังกฤษอย่างเป็นทางการ</div>
</div></div></div></body></html>`;

(async () => {
  const browser = await chromium.launch();
  const p = await browser.newPage();
  await p.setContent(html, { waitUntil: 'load' });
  await p.pdf({ path: path.join(OUT, 'self-study-certificate.pdf'), width: '297mm', height: '210mm', printBackground: true });
  await browser.close();
  console.log('wrote self-study-certificate.pdf');
})();
