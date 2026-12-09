/* ใบรับรองการเรียนด้วยตนเอง (เทมเพลตเว้นชื่อให้เขียนเอง)
   รัน: node tools/build-certificate.js → print/self-study-certificate.pdf */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const OUT = path.join(__dirname, '..', 'print');
fs.mkdirSync(OUT, { recursive: true });


// โลโก้ของเราเอง (ตราวงกลม: 学 + A) — ใช้ซ้ำได้ที่ print/logo.svg
const LOGO = (size) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="${size}" height="${size}">
  <defs><path id="top" d="M 17,60 A 43,43 0 0 1 103,60"/><path id="bot" d="M 10,60 A 50,50 0 0 0 110,60"/></defs>
  <circle cx="60" cy="60" r="58" fill="#fff" stroke="#a82b20" stroke-width="3"/>
  <circle cx="60" cy="60" r="53" fill="none" stroke="#a82b20" stroke-width=".8"/>
  <circle cx="60" cy="60" r="34" fill="#a82b20"/>
  <text font-family="Loma, DejaVu Sans, sans-serif" font-size="8.6" font-weight="bold" fill="#a82b20" letter-spacing="1" text-anchor="middle"><textPath href="#top" startOffset="50%">LEARNING LANGUAGES</textPath></text>
  <text font-family="Loma, DejaVu Sans, sans-serif" font-size="8.6" font-weight="bold" fill="#a82b20" letter-spacing="2.4" text-anchor="middle"><textPath href="#bot" startOffset="50%">COURSE</textPath></text>
  <text x="60" y="62" font-family="WenQuanYi Zen Hei, Noto Sans SC, sans-serif" font-size="34" fill="#fff" text-anchor="middle">学</text>
  <text x="60" y="81" font-family="DejaVu Sans, sans-serif" font-size="15" font-weight="bold" fill="#fff" text-anchor="middle">ABC</text>
</svg>`;
fs.writeFileSync(path.join(OUT, 'logo.svg'), LOGO(240));

const CSS = `
@page { size: A4 landscape; margin: 0; }
* { box-sizing: border-box; }
body { margin: 0; font-family: "Loma", "DejaVu Sans", "WenQuanYi Zen Hei", sans-serif; color: #2b2b2b; }
.page { width: 297mm; height: 210mm; padding: 9mm; }
.frame { height: 100%; border: 1.6mm solid #a82b20; padding: 2mm; }
.inner { height: 100%; border: .4mm solid #a82b20; padding: 6mm 18mm; text-align: center; position: relative; }
.zh { font-family: "WenQuanYi Zen Hei", "Noto Sans SC", sans-serif; }
h1 { margin: 0; font-size: 25pt; color: #a82b20; }
.en { font-size: 14pt; letter-spacing: .4mm; color: #555; margin-top: 1mm; }
.zhT { font-size: 18pt; color: #a82b20; margin-top: 1mm; }
.org.th { font-size: 14pt; letter-spacing: 0; margin-bottom: 0; }
.org { font-size: 10pt; letter-spacing: .6mm; color: #a82b20; font-weight: bold; margin-bottom: 1mm; }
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
  <div style="margin:-2mm 0 1mm">${LOGO('23mm')}</div>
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
  <div style="position:absolute;left:50%;bottom:10mm;margin-left:-10mm;opacity:.9">${LOGO('20mm')}</div>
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
