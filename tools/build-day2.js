/* ใบงานภาษาจีน "วันที่ 2" (ตัวเลข ราคา เวลา งาน เอาตัวรอด) สอนเท่าที่อยู่ในใบ
   รัน: node tools/build-day2.js → print/chinese-day2.pdf */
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
  ['一 二 三 四 五', 'yī èr sān sì wǔ', '1 2 3 4 5'],
  ['六 七 八 九 十', 'liù qī bā jiǔ shí', '6 7 8 9 10'],
  ['几', 'jǐ', 'กี่'],
  ['多少', 'duōshao', 'เท่าไร (ราคา/จำนวน)'],
  ['钱 / 块', 'qián / kuài', 'เงิน / หยวน'],
  ['贵 / 便宜', 'guì / piányi', 'แพง / ถูก'],
  ['现在 / 点', 'xiànzài / diǎn', 'ตอนนี้ / โมง'],
  ['工厂', 'gōngchǎng', 'โรงงาน'],
  ['上班 / 下班', 'shàngbān / xiàbān', 'เข้างาน / เลิกงาน'],
  ['找 / 工作', 'zhǎo / gōngzuò', 'หา / งาน'],
  ['请 再 说 一遍', 'qǐng zài shuō yí biàn', 'กรุณา / อีก / พูด / หนึ่งครั้ง'],
  ['慢 / 一点', 'màn / yìdiǎn', 'ช้า / นิดหน่อย'],
  ['听不懂', 'tīng bu dǒng', 'ฟังไม่เข้าใจ']
];
const A = [
  ['一二三四五。', 'Yī èr sān sì wǔ.', 'หนึ่ง ถึง ห้า', ''],
  ['六七八九十。', 'Liù qī bā jiǔ shí.', 'หก ถึง สิบ', ''],
  ['多少钱？', 'Duōshao qián?', 'ราคาเท่าไร', ''],
  ['十块。', 'Shí kuài.', 'สิบหยวน', ''],
  ['很贵。', 'Hěn guì.', 'แพงมาก', ''],
  ['很便宜。', 'Hěn piányi.', 'ถูกมาก', '']
];
const B = [
  ['现在几点？', 'Xiànzài jǐ diǎn?', 'ตอนนี้กี่โมง', ''],
  ['现在三点。', 'Xiànzài sān diǎn.', 'ตอนนี้สามโมง', ''],
  ['我八点上班。', 'Wǒ bā diǎn shàngbān.', 'ฉันเข้างานแปดโมง', ''],
  ['我五点下班。', 'Wǒ wǔ diǎn xiàbān.', 'ฉันเลิกงานห้าโมง', ''],
  ['我找工作。', 'Wǒ zhǎo gōngzuò.', 'ฉันหางาน', ''],
  ['我在工厂工作。', 'Wǒ zài gōngchǎng gōngzuò.', 'ฉันทำงานในโรงงาน', '']
];
const C = [
  ['请再说一遍。', 'Qǐng zài shuō yí biàn.', 'กรุณาพูดอีกครั้ง', '一 + เสียง 4 อ่านเป็น yí'],
  ['请说慢一点。', 'Qǐng shuō màn yìdiǎn.', 'กรุณาพูดช้าลงหน่อย', '一 + เสียง 3 อ่านเป็น yì'],
  ['我听不懂。', 'Wǒ tīng bu dǒng.', 'ฉันฟังไม่เข้าใจ', 'ใช้เมื่อฟังไม่ทัน']
];
const REVIEW = [
  ['你好', 'nǐ hǎo'], ['谢谢', 'xièxie'], ['不客气', 'bú kèqi'], ['对不起', 'duìbuqǐ'], ['没关系', 'méi guānxi'], ['再见', 'zàijiàn'],
  ['你叫什么名字？', 'nǐ jiào shénme míngzi?'], ['我叫……', 'wǒ jiào ……'], ['我是泰国人', 'wǒ shì Tàiguórén'], ['你呢？', 'nǐ ne?']
];
const CHECK = [...A, ...B, ...C].map(r => r[2]);
const WRITE = [['一', 'yī', 'หนึ่ง'], ['二', 'èr', 'สอง'], ['三', 'sān', 'สาม'], ['十', 'shí', 'สิบ'], ['工', 'gōng', 'งาน']];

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
.say { font-size: 10.5pt; background: #f5f5f5; border-radius: 1.5mm; padding: 2mm 3mm; margin: 2mm 0; }
`;

const sentRows = rows => `<table><tr><th></th><th>ภาษาจีน</th><th>พินอิน</th><th>ความหมาย</th><th>พูดแล้ว</th></tr>` +
  rows.map(r => `<tr><td><span class="cb"></span></td><td class="hz zh">${esc(r[0])}</td><td class="py">${esc(r[1])}</td><td>${esc(r[2])}${r[3] ? `<div class="sm">${esc(r[3])}</div>` : ''}</td><td class="cbs"><i></i><i></i><i></i><i></i><i></i></td></tr>`).join('') + `</table>`;

function build() {
  let h = `<h1>ภาษาจีน วันที่ 2 <span class="zh" style="font-size:14pt">第二天</span></h1>
  <p class="sub">ใบงานเรียนพรุ่งนี้คู่กับ English วันที่ 2 · ประมาณ 40 นาที · มีเฉพาะสิ่งที่สอนจริงในใบนี้</p>
  <div class="box goal"><b>เป้าหมาย:</b> นับ 1–10 ได้ ถามราคา/เวลาได้ บอกเวลาเข้า-เลิกงานได้ และมี 3 ประโยคเอาตัวรอดเวลาฟังไม่ทัน (15 ประโยค)</div>
  <h2>แผน (40 นาที)</h2>
  <table class="plan">
  <tr><td><span class="cb"></span>5 นาที</td><td><b>ทบทวนวันที่ 1:</b> พูด 10 ประโยคในกรอบด้านล่างโดยไม่ดูใบ</td></tr>
  <tr><td><span class="cb"></span>10 นาที</td><td><b>ตัวเลข + ราคา</b> (หน้า 2 กลุ่ม A) — พูดตามผู้ช่วยทีละประโยค ประโยคละ 5 รอบ</td></tr>
  <tr><td><span class="cb"></span>10 นาที</td><td><b>เวลาและงาน</b> (กลุ่ม B)</td></tr>
  <tr><td><span class="cb"></span>5 นาที</td><td><b>เอาตัวรอด</b> (กลุ่ม C) — ใช้ได้ทันทีเวลาฟังไม่ทัน</td></tr>
  <tr><td><span class="cb"></span>10 นาที</td><td><b>คัดตัวอักษร + ทดสอบตัวเอง</b> (หน้า 3)</td></tr>
  </table>
  <div class="box"><b>ทบทวนวันที่ 1:</b><br>${REVIEW.map(r => `<span style="display:inline-block;margin:0 4mm 1mm 0"><span class="zh" style="font-size:11pt">${r[0]}</span> <span class="py sm">${r[1]}</span></span>`).join("")}</div>
  <h2>ศัพท์ใหม่ที่จะสอน</h2>
  <table class="wt"><tr><th>จีน</th><th>พินอิน</th><th>ความหมาย</th></tr>` +
    W.map(w => `<tr><td class="hz zh">${esc(w[0])}</td><td class="py">${esc(w[1])}</td><td>${esc(w[2])}</td></tr>`).join('') + `</table>`;

  h += `<h2 class="pb">กลุ่ม A: ตัวเลขและราคา</h2>` + sentRows(A) +
    `<h2>กลุ่ม B: เวลาและงาน</h2>` + sentRows(B) +
    `<h2>กลุ่ม C: เอาตัวรอด</h2>` + sentRows(C) +
    `<div class="say">บอกผู้ช่วยเสียง: <b>“ภาษาจีนวันที่ 2 สอนตามชีตเท่านั้น ไม่ต้องเพิ่มคำนอกชีต พูดสั้นๆ ทีละประโยคให้ฉันพูดตาม”</b></div>
  <div class="box"><b>ข้อควรรู้:</b> ผู้ช่วยเสียงได้รับแค่ตัวอักษรที่ถอดจากเสียง จึงตัดสินวรรณยุกต์ไม่ได้ ให้เทียบกับเสียงเจ้าของภาษาจากพจนานุกรมเสียงออนไลน์ · คำแปลไทยเขียนเองอาจมีนัยอื่นตามบริบท</div>`;

  h += `<h2 class="pb">คัดตัวอักษร <span class="sm">(เขียนทับตัวเข้ม → ตามตัวจาง → เขียนเอง · ยังไม่มีลำดับขีด)</span></h2>` +
    WRITE.map(w => `<div class="wrow"><div class="wlab"><b class="zh">${w[0]}</b><br><span class="py">${w[1]}</span> ${esc(w[2])}</div><div class="gb">` +
      `<div class="b d">${w[0]}</div><div class="b g">${w[0]}</div><div class="b g">${w[0]}</div>` + '<div class="b"></div>'.repeat(5) + `</div></div>`).join('') +
    `<h2>ทดสอบตัวเอง <span class="sm">(ปิดฝั่งจีน ดูคำไทยแล้วพูด ติ๊กเมื่อพูดได้โดยไม่ดูพินอิน)</span></h2>
  <table>` + CHECK.map((c, i) => `<tr><td style="width:8mm;color:#888">${i + 1}</td><td>${esc(c)}</td><td style="width:35mm"><span class="cb"></span><span class="sm">พูดได้</span></td></tr>`).join('') + `</table>`;
  return `<!doctype html><html lang="th"><head><meta charset="utf-8"><title>ภาษาจีน วันที่ 2</title><style>${CSS}</style></head><body>${h}</body></html>`;
}

(async () => {
  const browser = await chromium.launch();
  const p = await browser.newPage();
  await p.setContent(build(), { waitUntil: 'load' });
  await p.pdf({ path: path.join(OUT, 'chinese-day2.pdf'), format: 'A4', printBackground: true, margin: { top: '12mm', bottom: '12mm', left: '14mm', right: '14mm' }, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#888"><span class="pageNumber"></span> / <span class="totalPages"></span></div>' });
  await browser.close();
  console.log('wrote chinese-day2.pdf');
})();
