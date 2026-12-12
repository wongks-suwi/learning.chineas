/* ใบงานภาษาจีน "วันที่ 3" (เลข 11–99 ต่อรองราคา ทักทาย งาน กิน-ดื่ม-นอน) สอนเท่าที่อยู่ในใบ
   รัน: node tools/build-day3.js → print/chinese-day3.pdf */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
global.window = {};
require('../js/data/pinyin.js');
const OUT = path.join(__dirname, '..', 'print');
fs.mkdirSync(OUT, { recursive: true });
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ศัพท์ใหม่ [จีน, พินอิน, ไทย]
const W = [
  ['十一 / 十五', 'shíyī / shíwǔ', '11 / 15 (十 + เลข)'],
  ['二十 / 三十', 'èrshí / sānshí', '20 / 30 (เลข + 十)'],
  ['三十五', 'sānshíwǔ', '35 (เลข + 十 + เลข)'],
  ['太…了', 'tài … le', '…เกินไป (太贵了 แพงไป)'],
  ['便宜一点', 'piányi yìdiǎn', 'ถูกลงหน่อย'],
  ['可以吗', 'kěyǐ ma', 'ได้ไหม'],
  ['好', 'hǎo', 'ตกลง / ดี'],
  ['你好吗 / 我很好', 'nǐ hǎo ma / wǒ hěn hǎo', 'สบายดีไหม / ฉันสบายดี'],
  ['今天 / 明天', 'jīntiān / míngtiān', 'วันนี้ / พรุ่งนี้'],
  ['上班 / 不上班', 'shàngbān / bú shàngbān', 'ไปทำงาน / ไม่ไปทำงาน'],
  ['这里 / 安全', 'zhèlǐ / ānquán', 'ที่นี่ / ปลอดภัย'],
  ['想', 'xiǎng', 'อยาก'],
  ['吃饭 / 喝水', 'chīfàn / hē shuǐ', 'กินข้าว / ดื่มน้ำ'],
  ['睡觉 / 晚安', 'shuìjiào / wǎn’ān', 'นอน / ราตรีสวัสดิ์']
];
const A = [
  ['十五块。', 'Shíwǔ kuài.', '15 หยวน', ''],
  ['二十块。', 'Èrshí kuài.', '20 หยวน', ''],
  ['三十五块。', 'Sānshíwǔ kuài.', '35 หยวน', ''],
  ['太贵了。', 'Tài guì le.', 'แพงไป', ''],
  ['便宜一点，可以吗？', 'Piányi yìdiǎn, kěyǐ ma?', 'ถูกลงหน่อยได้ไหม', ''],
  ['好。', 'Hǎo.', 'ตกลง', '']
];
const B = [
  ['你好吗？', 'Nǐ hǎo ma?', 'สบายดีไหม', ''],
  ['我很好。', 'Wǒ hěn hǎo.', 'ฉันสบายดี', ''],
  ['我今天上班。', 'Wǒ jīntiān shàngbān.', 'วันนี้ฉันไปทำงาน', ''],
  ['我明天不上班。', 'Wǒ míngtiān bú shàngbān.', 'พรุ่งนี้ฉันไม่ไปทำงาน', '不 + เสียง 4 อ่านเป็น bú'],
  ['这里安全吗？', 'Zhèlǐ ānquán ma?', 'ที่นี่ปลอดภัยไหม', ''],
  ['很安全。', 'Hěn ānquán.', 'ปลอดภัยมาก', '']
];
const C = [
  ['我想吃饭。', 'Wǒ xiǎng chīfàn.', 'ฉันอยากกินข้าว', ''],
  ['我想喝水。', 'Wǒ xiǎng hē shuǐ.', 'ฉันอยากดื่มน้ำ', ''],
  ['我想睡觉。', 'Wǒ xiǎng shuìjiào.', 'ฉันอยากนอน', ''],
  ['晚安。', 'Wǎn’ān.', 'ราตรีสวัสดิ์', '']
];
const REVIEW = [
  ['一二三四五六七八九十', 'yī èr sān sì wǔ liù qī bā jiǔ shí'], ['多少钱？', 'duōshao qián?'], ['十块。', 'shí kuài.'], ['很贵 / 很便宜', 'hěn guì / hěn piányi'],
  ['现在几点？', 'xiànzài jǐ diǎn?'], ['我八点上班。', 'wǒ bā diǎn shàngbān.'], ['我找工作。', 'wǒ zhǎo gōngzuò.'], ['我在工厂工作。', 'wǒ zài gōngchǎng gōngzuò.'],
  ['请再说一遍。', 'qǐng zài shuō yí biàn.'], ['请说慢一点。', 'qǐng shuō màn yìdiǎn.'], ['我听不懂。', 'wǒ tīng bu dǒng.']
];
const CHECK = [...A, ...B, ...C].map(r => r[2]);
const WRITE = [['五', 'wǔ', 'ห้า'], ['六', 'liù', 'หก'], ['八', 'bā', 'แปด'], ['九', 'jiǔ', 'เก้า'], ['好', 'hǎo', 'ดี']];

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
.wt td { padding: .7mm 1.5mm; } .wt .hz { font-size: 12pt; }
.sr td { padding: 1mm 1.5mm; }
.say { font-size: 10.5pt; background: #f5f5f5; border-radius: 1.5mm; padding: 2mm 3mm; margin: 2mm 0; }
`;

const sentRows = rows => `<table class="sr"><tr><th></th><th>ภาษาจีน</th><th>พินอิน</th><th>ความหมาย</th><th>พูดแล้ว</th></tr>` +
  rows.map(r => `<tr><td><span class="cb"></span></td><td class="hz zh">${esc(r[0])}</td><td class="py">${esc(r[1])}</td><td>${esc(r[2])}${r[3] ? `<div class="sm">${esc(r[3])}</div>` : ''}</td><td class="cbs"><i></i><i></i><i></i><i></i><i></i></td></tr>`).join('') + `</table>`;

function build() {
  let h = `<h1>ภาษาจีน วันที่ 3 <span class="zh" style="font-size:14pt">第三天</span></h1>
  <p class="sub">ใบงานพรุ่งนี้คู่กับ English วันที่ 4 · ประมาณ 40 นาที · มีเฉพาะสิ่งที่สอนจริงในใบนี้ · กำกับพินอินทุกคำ</p>
  <div class="box goal"><b>เป้าหมาย:</b> นับเลข 11–99 ได้ ต่อรองราคาได้ ทักทายถามสบายดี บอกว่าวันนี้/พรุ่งนี้ทำงานไหม ถามความปลอดภัย และบอกว่าอยากกิน ดื่ม นอน (16 ประโยค)</div>
  <h2>แผน (40 นาที)</h2>
  <table class="plan">
  <tr><td><span class="cb"></span>8 นาที</td><td><b>ทบทวนวันที่ 1–2:</b> พูดประโยคในกรอบด้านล่างโดยไม่ดูใบ</td></tr>
  <tr><td><span class="cb"></span>10 นาที</td><td><b>กลุ่ม A:</b> เลข 11–99 และต่อรองราคา</td></tr>
  <tr><td><span class="cb"></span>10 นาที</td><td><b>กลุ่ม B:</b> ทักทาย งาน ความปลอดภัย</td></tr>
  <tr><td><span class="cb"></span>5 นาที</td><td><b>กลุ่ม C:</b> อยากกิน ดื่ม นอน</td></tr>
  <tr><td><span class="cb"></span>7 นาที</td><td><b>คัดตัวอักษร + ทดสอบตัวเอง</b> (หน้า 3)</td></tr>
  </table>
  <div class="box"><b>ทบทวนวันที่ 1–2:</b><br>${REVIEW.map(r => `<span style="display:inline-block;margin:0 4mm 1mm 0"><span class="zh" style="font-size:10.5pt">${r[0]}</span> <span class="py sm">${r[1]}</span></span>`).join("")}</div>
  <div class="box"><b>หลักตัวเลข:</b> 11–19 = 十 + เลข (十五 = 15) · 20, 30… = เลข + 十 (二十 = 20) · 21–99 = เลข + 十 + เลข (三十五 = 35)</div>
  <h2>ศัพท์ใหม่ที่จะสอน</h2>
  <table class="wt"><tr><th>จีน</th><th>พินอิน</th><th>ความหมาย</th></tr>` +
    W.map(w => `<tr><td class="hz zh">${esc(w[0])}</td><td class="py">${esc(w[1])}</td><td>${esc(w[2])}</td></tr>`).join('') + `</table>`;

  h += `<h2 class="pb">กลุ่ม A: เลข 11–99 และต่อรองราคา</h2>` + sentRows(A) +
    `<h2>กลุ่ม B: ทักทาย งาน ความปลอดภัย</h2>` + sentRows(B) +
    `<h2>กลุ่ม C: อยากกิน ดื่ม นอน</h2>` + sentRows(C) +
    `<div class="say">บอกผู้ช่วยเสียง: <b>“ภาษาจีนวันที่ 3 สอนตามชีตเท่านั้น ไม่ต้องเพิ่มคำนอกชีต พูดสั้นๆ ทีละประโยคให้ฉันพูดตาม”</b></div>
  <div class="box"><b>ข้อควรรู้:</b> ผู้ช่วยเสียงได้รับแค่ตัวอักษรที่ถอดจากเสียง จึงตัดสินวรรณยุกต์ไม่ได้ ให้เทียบกับเสียงเจ้าของภาษา · คำแปลไทยเขียนเองอาจมีนัยอื่นตามบริบท</div>`;

  h += `<h2 class="pb">คัดตัวอักษร <span class="sm">(เขียนทับตัวเข้ม → ตามตัวจาง → เขียนเอง · ยังไม่มีลำดับขีด)</span></h2>` +
    WRITE.map(w => `<div class="wrow"><div class="wlab"><b class="zh">${w[0]}</b><br><span class="py">${w[1]}</span> ${esc(w[2])}</div><div class="gb">` +
      `<div class="b d">${w[0]}</div><div class="b g">${w[0]}</div><div class="b g">${w[0]}</div>` + '<div class="b"></div>'.repeat(5) + `</div></div>`).join('') +
    `<h2>ทดสอบตัวเอง <span class="sm">(ปิดฝั่งจีน ดูคำไทยแล้วพูด ติ๊กเมื่อพูดได้โดยไม่ดูพินอิน)</span></h2>
  <table class="tst">` + CHECK.map((c, i) => `<tr><td style="width:8mm;color:#888">${i + 1}</td><td>${esc(c)}</td><td style="width:35mm"><span class="cb"></span><span class="sm">พูดได้</span></td></tr>`).join('') + `</table>`;
  return `<!doctype html><html lang="th"><head><meta charset="utf-8"><title>ภาษาจีน วันที่ 3</title><style>${CSS}</style></head><body>${h}</body></html>`;
}

(async () => {
  const browser = await chromium.launch();
  const p = await browser.newPage();
  await p.setContent(build(), { waitUntil: 'load' });
  await p.pdf({ path: path.join(OUT, 'chinese-day3.pdf'), format: 'A4', printBackground: true, margin: { top: '12mm', bottom: '12mm', left: '14mm', right: '14mm' }, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#888"><span class="pageNumber"></span> / <span class="totalPages"></span></div>' });
  await browser.close();
  console.log('wrote chinese-day3.pdf');
})();
