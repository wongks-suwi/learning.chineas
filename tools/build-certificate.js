/* ใบรับรองการเรียนด้วยตนเอง (เทมเพลตเว้นชื่อให้เขียนเอง)
   รัน: node tools/build-certificate.js → print/self-study-certificate.pdf */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const OUT = path.join(__dirname, '..', 'print');
fs.mkdirSync(OUT, { recursive: true });

const CSS = `
@page { size: A4 landscape; margin: 0; }
* { box-sizing: border-box; }
body { margin: 0; font-family: "Loma", "DejaVu Sans", "WenQuanYi Zen Hei", sans-serif; color: #2b2b2b; }
.page { width: 297mm; height: 210mm; padding: 9mm; }
.frame { height: 100%; border: 1.6mm solid #a82b20; padding: 2mm; }
.inner { height: 100%; border: .4mm solid #a82b20; padding: 9mm 18mm; text-align: center; position: relative; }
.zh { font-family: "WenQuanYi Zen Hei", "Noto Sans SC", sans-serif; }
h1 { margin: 0; font-size: 30pt; color: #a82b20; }
.en { font-size: 14pt; letter-spacing: .4mm; color: #555; margin-top: 1mm; }
.zhT { font-size: 18pt; color: #a82b20; margin-top: 1mm; }
.lead { margin: 8mm 0 2mm; font-size: 12pt; }
.name { margin: 2mm auto 0; width: 150mm; border-bottom: .4mm solid #444; height: 13mm; }
.cap { font-size: 8.5pt; color: #777; }
.text { margin: 6mm auto 0; font-size: 12pt; line-height: 1.7; max-width: 215mm; }
.fields { display: flex; justify-content: center; gap: 12mm; margin-top: 7mm; font-size: 11pt; }
.f u { display: inline-block; width: 22mm; border-bottom: .3mm solid #444; text-decoration: none; }
.cb { display: inline-block; width: 4mm; height: 4mm; border: .3mm solid #555; vertical-align: -.7mm; margin: 0 1.5mm 0 3mm; }
.sig { position: absolute; left: 18mm; right: 18mm; bottom: 18mm; display: flex; justify-content: space-between; }
.sig div { width: 70mm; border-top: .3mm solid #444; padding-top: 1mm; font-size: 9.5pt; }
.note { position: absolute; left: 12mm; right: 12mm; bottom: 6mm; font-size: 8pt; color: #888; }
`;

const html = `<!doctype html><html lang="th"><head><meta charset="utf-8"><title>Self-study certificate</title><style>${CSS}</style></head><body>
<div class="page"><div class="frame"><div class="inner">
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
  <div class="sig"><div>วันที่ · Date</div><div>ลายเซ็นผู้เรียน · Signature</div></div>
  <div class="note">เป็นใบรับรองที่ผู้เรียนทำขึ้นเองเพื่อเป็นกำลังใจ ไม่ใช่วุฒิการศึกษาหรือผลสอบ HSK / ภาษาอังกฤษอย่างเป็นทางการ</div>
</div></div></div></body></html>`;

(async () => {
  const browser = await chromium.launch();
  const p = await browser.newPage();
  await p.setContent(html, { waitUntil: 'load' });
  await p.pdf({ path: path.join(OUT, 'self-study-certificate.pdf'), width: '297mm', height: '210mm', printBackground: true });
  await browser.close();
  console.log('wrote self-study-certificate.pdf');
})();
