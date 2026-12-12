/* ใบรับรองการเรียนด้วยตนเอง (เทมเพลตเว้นชื่อให้เขียนเอง)
   รัน: node tools/build-certificate.js → print/self-study-certificate.pdf */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const OUT = path.join(__dirname, '..', 'print');
fs.mkdirSync(OUT, { recursive: true });


// โลโก้ของเราเอง (ตราวงกลม: 学 + A) — ใช้ซ้ำได้ที่ print/logo.svg
const LOGO = (size) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" width="${size}" style="height:auto">
  <path d="M60,4 L106,22 L60,40 L14,22 Z" fill="#1f3a6b"/>
  <path d="M33,33 V47 C33,56 87,56 87,47 V33 L60,44 Z" fill="#1f3a6b"/>
  <path d="M100,25 V46" stroke="#1f3a6b" stroke-width="3.4"/><circle cx="100" cy="49" r="3.8" fill="#1f3a6b"/>
  <path d="M57,66 C43,58 22,58 6,64 L6,95 C22,89 43,89 57,97 Z" fill="#1f3a6b"/>
  <path d="M63,66 C77,58 98,58 114,64 L114,95 C98,89 77,89 63,97 Z" fill="#1f3a6b"/>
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
h1 { margin: 3mm 0 0; font-size: 28pt; color: #1f3a6b; }
.en { font-size: 14pt; letter-spacing: .4mm; color: #555; margin-top: 1mm; }
.zhT { font-size: 18pt; color: #1f3a6b; margin-top: 1mm; }
.org.th { font-size: 14pt; letter-spacing: .8mm; margin-bottom: 0; }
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

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Learning Languages Course — Certificate</title><style>${CSS}</style></head><body>
<div class="page"><div class="frame"><div class="inner">
  <div style="margin:0 0 2mm">${LOGO('30mm')}</div>
  <div class="org th">LEARNING LANGUAGES COURSE</div>
  <div class="org">LANGUAGE COURSE INSTITUTE</div>
  <h1>Certificate of Self-Study</h1>
  <div class="lead">This certificate is awarded to</div>
  <div class="name"></div>
  <div class="cap">Name of learner</div>
  <div class="text">for consistent study of Chinese and English for one month<br>and for passing the monthly self-test with a score of 80% or higher.</div>
  <div class="fields">
    <div class="f">Language <span class="cb"></span>Chinese <span class="cb"></span>English</div>
    <div class="f">Days studied <u></u> / 30</div>
    <div class="f">Test score <u></u> %</div>
  </div>
  <div class="sig"><div>Date<br><span style="color:#777;font-size:8.5pt">Issued at Learning Languages Course</span></div><div>Signature of learner</div></div>
  <div class="note">Issued by our own course for encouragement only. This is not an official qualification or an HSK / English proficiency test result.</div>
</div></div></div></body></html>`;

(async () => {
  const browser = await chromium.launch();
  const p = await browser.newPage();
  await p.setContent(html, { waitUntil: 'load' });
  await p.pdf({ path: path.join(OUT, 'self-study-certificate.pdf'), width: '297mm', height: '210mm', printBackground: true });
  await browser.close();
  console.log('wrote self-study-certificate.pdf');
})();
