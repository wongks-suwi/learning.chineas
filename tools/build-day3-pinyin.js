/* ใบงานภาษาจีน "วันที่ 3" ใบเสริม อ่าน-เขียนพินอิน (พยัญชนะ + วรรณยุกต์) สอนเท่าที่อยู่ในใบ
   รัน: node tools/build-day3-pinyin.js → print/chinese-day3-pinyin.pdf */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
global.window = {};
require('../js/data/pinyin.js');
const OUT = path.join(__dirname, '..', 'print');
fs.mkdirSync(OUT, { recursive: true });
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const PY = window.PINYIN;
const READ = [
  ['nǐ hǎo', 'สวัสดี'], ['xièxie', 'ขอบคุณ'], ['bú kèqi', 'ไม่ต้องเกรงใจ'], ['duìbuqǐ', 'ขอโทษ'], ['méi guānxi', 'ไม่เป็นไร'], ['zàijiàn', 'ลาก่อน'],
  ['míngzi', 'ชื่อ'], ['Tàiguó rén', 'คนไทย'], ['duōshao qián', 'ราคาเท่าไร'], ['shí kuài', 'สิบหยวน'], ['hěn guì', 'แพงมาก'], ['piányi', 'ถูก'],
  ['xiànzài jǐ diǎn', 'ตอนนี้กี่โมง'], ['shàngbān', 'ไปทำงาน'], ['gōngzuò', 'ทำงาน'], ['tīng bu dǒng', 'ฟังไม่เข้าใจ'],
  ['ānquán', 'ปลอดภัย'], ['xiǎng chīfàn', 'อยากกินข้าว'], ['hē shuǐ', 'ดื่มน้ำ'], ['shuìjiào', 'นอน'], ['wǎn’ān', 'ราตรีสวัสดิ์']
];
const MARK = [
  ['ni3 hao3', 'nǐ hǎo'], ['zai4 jian4', 'zàijiàn'], ['duo1 shao5', 'duōshao'], ['gong1 zuo4', 'gōngzuò'],
  ['ming2 zi5', 'míngzi'], ['wan3 an1', 'wǎn’ān'], ['shui4 jiao4', 'shuìjiào'], ['xian4 zai4', 'xiànzài']
];
const SYL = [['ma', 'mā má mǎ mà'], ['ba', 'bā bá bǎ bà'], ['ni', 'nī ní nǐ nì'], ['shi', 'shī shí shǐ shì'], ['xi', 'xī xí xǐ xì'], ['wu', 'wū wú wǔ wù']];
const WRITE = [['你', 'nǐ', 'คุณ'], ['我', 'wǒ', 'ฉัน'], ['是', 'shì', 'เป็น'], ['人', 'rén', 'คน']];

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
.ct td { padding: .15mm 1.5mm; line-height: 1.25; } .ct .hz { font-size: 11pt; } .ct h2{margin:3mm 0 1mm}
.wr { margin-bottom: 1mm; } .ln { height: 9mm; border-bottom: .3mm solid #999; }
.say { font-size: 10.5pt; background: #f5f5f5; border-radius: 1.5mm; padding: 2mm 3mm; margin: 2mm 0; }
`;

const sentRows = rows => `<table><tr><th></th><th>ภาษาจีน</th><th>พินอิน</th><th>ความหมาย</th><th>พูดแล้ว</th></tr>` +
  rows.map(r => `<tr><td><span class="cb"></span></td><td class="hz zh">${esc(r[0])}</td><td class="py">${esc(r[1])}</td><td>${esc(r[2])}${r[3] ? `<div class="sm">${esc(r[3])}</div>` : ''}</td><td class="cbs"><i></i><i></i><i></i><i></i><i></i></td></tr>`).join('') + `</table>`;

function build() {
  const initRows = PY.initials.map(g => `<tr><td colspan="4" class="sm" style="background:#faf3f1;color:#a82b20">${esc(g.g)}</td></tr>` +
    g.items.map(i => `<tr><td class="py" style="font-size:11.5pt;font-weight:bold">${esc(i[0])}</td><td class="hz zh">${esc(i[1])}</td><td class="py">${esc(i[2])}</td><td class="sm">${esc(i[3])}</td></tr>`).join('')).join('');
  const fin = PY.finals.slice(0, 3).map(g => `<div class="sm" style="margin-top:1mm"><b>${esc(g.g)}:</b> ` + g.items.map(i => `<span class="py" style="font-size:11pt">${esc(i[0])}</span> <span class="zh">${esc(i[1])}</span> <span class="py">${esc(i[2])}</span>`).join(' &nbsp;·&nbsp; ') + `</div>`).join('');
  const tones = PY.tones.map(t => `<div class="tone"><span class="big">${esc(t.ex[0][1])}</span> &nbsp;<b>${esc(t.name)}</b><div class="sm">${esc(t.desc)}</div></div>`).join('');
  let h = `<h1>ภาษาจีน วันที่ 3 — อ่านและเขียนพินอิน <span class="zh" style="font-size:14pt">拼音</span></h1>
  <p class="sub">ใบเสริมสำหรับพรุ่งนี้ · เรียนพยัญชนะ (声母) กับวรรณยุกต์ (声调) เพื่อ <b>อ่านพินอินออก</b> และเขียนได้ · ประมาณ 25 นาที · มีเฉพาะสิ่งที่สอนจริง</p>
  <div class="box goal"><b>เป้าหมาย:</b> อ่านพินอินของคำที่เรียนมาทั้งหมดออกเสียงได้เอง ใส่เครื่องหมายวรรณยุกต์ถูกที่ และเขียนพินอินกับตัวจีน 4 ตัวได้</div>
  <table class="plan">
  <tr><td><span class="cb"></span>8 นาที</td><td><b>พยัญชนะ 23 ตัว</b> (หน้า 1) — พูดตามตารางทีละกลุ่ม</td></tr>
  <tr><td><span class="cb"></span>5 นาที</td><td><b>วรรณยุกต์ + กฎวางเครื่องหมาย</b> (หน้า 2)</td></tr>
  <tr><td><span class="cb"></span>6 นาที</td><td><b>อ่านพินอิน 21 คำ</b> (หน้า 3) แล้วเขียนความหมายไทยเอง</td></tr>
  <tr><td><span class="cb"></span>6 นาที</td><td><b>ใส่เครื่องหมายวรรณยุกต์ + คัดตัวอักษร</b> (หน้า 3–4)</td></tr>
  </table>
  <h2>พยัญชนะต้น (声母) <span class="sm">คำอ่านไทยเป็นการประมาณ ฟังเสียงจริงจากผู้ช่วยเสียงเป็นหลัก</span></h2>
  <table class="ct"><tr><th>พินอิน</th><th>ตัวอย่าง</th><th>อ่านว่า</th><th>คล้ายเสียงไทย</th></tr>${initRows}</table>`;

  h += `<h2 class="pb">สระ (韵母) ที่ใช้อ่านคำในใบนี้</h2>${fin}
  <div class="box" style="margin-top:3mm"><b>สูตรอ่านพยางค์:</b> พยัญชนะ + สระ + วรรณยุกต์ · เช่น <span class="py">m + a + ˉ = mā</span> · <span class="py">h + ao + ˇ = hǎo</span> · <span class="py">sh + i + ˋ = shì</span></div>
  <h2>วรรณยุกต์ 4 เสียง + เสียงเบา</h2><div class="tones">${tones}</div>
  <div class="box"><b>กฎวางเครื่องหมาย:</b> ① มี <b>a</b> วางบน a (hǎo) · ② ไม่มี a วางบน <b>o</b> หรือ <b>e</b> (duō, xiè) · ③ <b>iu / ui</b> วางบนตัวหลัง (jiǔ, shuǐ) · ④ เครื่องหมายบน i ใช้แทนจุด (nǐ) · เสียงเบาไม่มีเครื่องหมาย (xièxie)</div>
  <h2>ฝึกอ่าน 4 เสียง <span class="sm">(พูดทีละแถว ช้าๆ)</span></h2>
  <table><tr><th>พยางค์</th><th>เสียง 1 · 2 · 3 · 4</th><th>พูดแล้ว</th></tr>` +
    SYL.map(r => `<tr><td class="py" style="font-size:12pt">${esc(r[0])}</td><td class="py" style="font-size:14pt;letter-spacing:1mm">${esc(r[1])}</td><td class="cbs"><i></i><i></i><i></i></td></tr>`).join('') + `</table>`;

  h += `<style></style><h2 class="pb">อ่านพินอิน 21 คำ <span class="sm">(อ่านออกเสียง แล้วเขียนความหมายไทยในช่องว่าง · เฉลยอยู่ท้ายหน้า)</span></h2>
  <table class="ct">` + READ.map((r, i) => `<tr><td style="width:8mm;color:#888">${i + 1}</td><td class="py" style="font-size:13pt;width:55mm">${esc(r[0])}</td><td><span style="display:inline-block;border-bottom:.3mm solid #999;width:60mm;height:4mm"></span></td><td class="cbs" style="width:22mm"><i></i><i></i></td></tr>`).join('') + `</table>
  <div class="sm" style="margin-top:2mm"><b>เฉลย:</b> ` + READ.map((r, i) => `${i + 1}. ${esc(r[1])}`).join(' · ') + `</div>
  <h2>ใส่เครื่องหมายวรรณยุกต์ <span class="sm">(เลขท้าย = เสียง 1–4, 5 = เสียงเบา)</span></h2>
  <table class="ct">` + MARK.map((r, i) => `<tr><td style="width:8mm;color:#888">${i + 1}</td><td class="py" style="font-size:12pt;width:45mm">${esc(r[0])}</td><td>→ <span style="display:inline-block;border-bottom:.3mm solid #999;width:55mm;height:4mm"></span></td></tr>`).join('') + `</table>
  <div class="sm" style="margin-top:2mm"><b>เฉลย:</b> ` + MARK.map(r => `${esc(r[0])} = ${esc(r[1])}`).join(' · ') + `</div>`;

  h += `<h2 class="pb">คัดตัวอักษร <span class="sm">(เขียนทับตัวเข้ม → ตามตัวจาง → เขียนเอง · ยังไม่มีลำดับขีด)</span></h2>` +
    WRITE.map(w => `<div class="wrow"><div class="wlab"><b class="zh">${w[0]}</b><br><span class="py">${w[1]}</span> ${esc(w[2])}</div><div class="gb">` +
      `<div class="b d">${w[0]}</div><div class="b g">${w[0]}</div><div class="b g">${w[0]}</div>` + '<div class="b"></div>'.repeat(5) + `</div></div>`).join('') +
    `<h2>เขียนพินอิน <span class="sm">(เขียนทับตัวจาง → เขียนเอง ใส่เครื่องหมายวรรณยุกต์ด้วย)</span></h2>` +
    ['nǐ hǎo', 'xièxie', 'zàijiàn', 'wǒ shì rén'].map(w => `<div class="wr"><div class="ln"><span class="g" style="font-size:14pt;font-family:'DejaVu Sans',sans-serif">${esc(w)} &nbsp; ${esc(w)} &nbsp; ${esc(w)}</span></div><div class="ln"></div></div>`).join('') +
    `<div class="box"><b>พรุ่งนี้:</b> ผู้ช่วยเสียงจะให้คุณอ่านพินอินแล้วบอกความหมาย และสะกดคำที่ฟังเป็นพินอิน · เครื่องหมายวรรณยุกต์ที่ลืมใส่คือจุดที่พลาดบ่อยที่สุด</div>`;
  return `<!doctype html><html lang="th"><head><meta charset="utf-8"><title>ภาษาจีน วันที่ 3 อ่าน-เขียนพินอิน</title><style>${CSS}</style></head><body>${h}</body></html>`;
}

(async () => {
  const browser = await chromium.launch();
  const p = await browser.newPage();
  await p.setContent(build(), { waitUntil: 'load' });
  await p.pdf({ path: path.join(OUT, 'chinese-day3-pinyin.pdf'), format: 'A4', printBackground: true, margin: { top: '12mm', bottom: '12mm', left: '14mm', right: '14mm' }, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#888"><span class="pageNumber"></span> / <span class="totalPages"></span></div>' });
  await browser.close();
  console.log('wrote chinese-day3-pinyin.pdf');
})();
