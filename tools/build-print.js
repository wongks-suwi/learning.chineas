/* สร้าง PDF สำหรับพิมพ์จากข้อมูลคอร์ส (js/data/*.js)
   รัน: node tools/build-print.js   → ได้ไฟล์ใน print/
   ต้องมี playwright (chromium) ในเครื่อง */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

global.window = {};
require('../js/data/pinyin.js');
require('../js/data/hsk1.js');
const PY = window.PINYIN;
const LESSONS = window.COURSE.levels[0].lessons;
const OUT = path.join(__dirname, '..', 'print');
fs.mkdirSync(OUT, { recursive: true });

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const PUNCT = /[，。？！、：；,.?!:“”—\s]/g;
const chars = s => Array.from(s.replace(PUNCT, ''));

const CSS = `
@page { size: A4; margin: 12mm 14mm; }
* { box-sizing: border-box; }
body { font-family: "Loma", "DejaVu Sans", "WenQuanYi Zen Hei", sans-serif; font-size: 10pt; color: #222; margin: 0; line-height: 1.4; }
.zh { font-family: "WenQuanYi Zen Hei", "Noto Sans SC", sans-serif; }
h1 { font-size: 20pt; margin: 0 0 2mm; color: #a82b20; }
h2 { font-size: 13pt; margin: 5mm 0 2mm; padding: 1mm 3mm; background: #f3e3df; border-left: 1.5mm solid #a82b20; break-after: avoid; }
h3 { font-size: 10.5pt; margin: 3mm 0 1mm; color: #a82b20; break-after: avoid; }
.sub { color: #666; font-size: 9pt; margin: 0 0 3mm; }
.pb { break-before: page; }
.avoid { break-inside: avoid; }
table { border-collapse: collapse; width: 100%; }
td, th { border-bottom: .2mm solid #ccc; padding: .8mm 1.5mm; text-align: left; vertical-align: top; }
th { font-size: 8.5pt; color: #666; font-weight: normal; }
.cols { column-count: 2; column-gap: 6mm; }
.hz { font-size: 13pt; white-space: nowrap; }
.py { color: #a82b20; white-space: nowrap; }
.th { color: #333; }
.sm { font-size: 8.5pt; color: #555; }
.ex { margin: 0 0 1.5mm; break-inside: avoid; }
.ex .zh { font-size: 11pt; }
.box-note { border: .3mm solid #bbb; padding: 2mm 3mm; margin: 2mm 0; border-radius: 1.5mm; font-size: 9pt; }
.row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 6mm; }
.chips span { display: inline-block; margin: 0 3mm 1mm 0; }
/* ฝึกอ่าน */
.dl td { border-bottom: .2mm dashed #bbb; padding: 2mm 2mm; }
.dl .who { width: 6mm; color: #888; }
.dl .z { width: 50%; font-size: 15pt; }
.dl .r { width: 45%; border-left: .3mm dashed #999; padding-left: 4mm; }
/* ฝึกเขียน */
.wrow { display: flex; align-items: center; break-inside: avoid; margin-bottom: 1mm; }
.wlab { width: 38mm; padding-right: 2mm; font-size: 8.5pt; line-height: 1.25; }
.wlab b { font-size: 12pt; }
.gb { display: flex; }
.b { position: relative; isolation: isolate; width: 11mm; height: 11mm; border: .3mm solid #777; margin-right: -.3mm;
  font-family: "WenQuanYi Zen Hei", sans-serif; font-size: 20pt; line-height: 10.4mm; text-align: center; }
.b::before, .b::after { content: ""; position: absolute; z-index: -1; background: #d9d9d9; }
.b::before { left: 50%; top: 0; bottom: 0; width: .2mm; margin-left: -.1mm; }
.b::after { top: 50%; left: 0; right: 0; height: .2mm; margin-top: -.1mm; }
.b.d { color: #111; } .b.g { color: #c4c4c4; }
.srow { break-inside: avoid; margin-bottom: 3mm; }
.srow .cap { font-size: 8.5pt; margin-bottom: .5mm; } .srow .cap .py { margin-right: 3mm; }
`;

const page = (title, body) => `<!doctype html><html lang="th"><head><meta charset="utf-8"><title>${esc(title)}</title><style>${CSS}</style></head><body>${body}</body></html>`;

/* ───────── 1) ชีทสรุป ───────── */
function cheatsheet() {
  const init = PY.initials.map(g => `<tr><td class="sm">${esc(g.g)}</td><td>${g.items.map(i => `<span class="zh">${i[0]}</span> <span class="sm">${i[1]} ${i[2]}</span>`).join(' &nbsp;·&nbsp; ')}</td></tr>`).join('');
  const fin = PY.finals.map(g => `<tr><td class="sm">${esc(g.g)}</td><td>${g.items.map(i => `<b>${i[0]}</b> <span class="zh sm">${i[1]}</span>`).join(' &nbsp; ')}</td></tr>`).join('');
  const tones = PY.tones.map(t => `<tr><td><b>${t.name}</b> <span class="py">${t.mark}</span></td><td class="sm">${esc(t.desc)}</td><td>${t.ex.map(e => `<span class="zh">${e[0]}</span> <span class="py">${e[1]}</span>`).join(' &nbsp; ')}</td></tr>`).join('');
  let h = `<h1>HSK 1 สรุปสำหรับพิมพ์ (Cheat Sheet)</h1><p class="sub">พินอิน · วรรณยุกต์ · คำศัพท์ 13 บท · รูปประโยคสำคัญ — คำไทยในวงเล็บของพยัญชนะเป็นการเทียบโดยประมาณ ให้ยึดเสียงจริงเป็นหลัก</p>
  <h2>บทที่ 0 พินอิน (拼音)</h2>
  <h3>พยัญชนะต้น</h3><table>${init}</table>
  <h3>สระ</h3><table>${fin}</table>
  <div class="box-note"><b>ข้อสังเกต:</b> i หลัง zh ch sh r z c s อ่านเป็นเสียง "อึ" (是 shì, 吃 chī, 四 sì) · ü หลัง j q x y เขียนเป็น u (去 qù) · ui = uei, iu = iou, un = uen · ใส่เครื่องหมายวรรณยุกต์ที่ a ก่อน ถ้าไม่มี a ใส่ที่ o หรือ e · iu/ui ใส่ตัวหลัง</div>
  <h3>วรรณยุกต์</h3><table><tr><th>เสียง</th><th>ลักษณะ</th><th>ตัวอย่าง</th></tr>${tones}</table>
  <div class="box-note avoid"><b>กฎเปลี่ยนเสียง</b><br>
  • เสียง 3 + เสียง 3 → ตัวแรกอ่านเป็นเสียง 2: 你好 nǐ hǎo → ní hǎo<br>
  • 不 bù: ก่อนเสียง 4 อ่าน bú — 不是 bú shì, 不客气 bú kèqi (นอกนั้น bù: 不好 bù hǎo)<br>
  • 一 yī: ก่อนเสียง 4 → yí (一个 yí gè) · ก่อนเสียง 1/2/3 → yì (一天 yì tiān, 一本 yì běn) · อ่านเป็นเลข → yī<br>
  • เสียงเบา ไม่ใส่เครื่องหมาย: 妈妈 māma, 谢谢 xièxie · เครื่องหมาย ’ คั่นพยางค์: nǚ’ér, shí’èr</div>`;
  LESSONS.forEach(l => {
    h += `<h2 class="${l.no === 1 ? 'pb' : ''}">บทที่ ${l.no} · ${esc(l.title)} <span class="zh">${esc(l.zh)}</span></h2><p class="sub">${esc(l.goal)}</p>`;
    h += `<div class="cols"><table>${l.words.map(w => `<tr style="break-inside:avoid"><td class="hz zh">${esc(w.zh)}</td><td class="py">${esc(w.py)}</td><td class="th">${esc(w.th)}</td></tr>`).join('')}</table></div>`;
    h += `<p class="sm chips"><b>คำเสริม:</b> ${l.extras.map(e => `<span><span class="zh">${esc(e.zh)}</span> <span class="py">${esc(e.py)}</span> ${esc(e.th)}</span>`).join('')}</p>`;
    h += `<h3>รูปประโยคสำคัญ</h3>` + l.grammar.map(g => `<div class="avoid"><div class="sm"><b>▸ ${esc(g.title)}</b></div>${g.examples.slice(0, 3).map(e => `<div class="ex"><span class="zh">${esc(e.zh)}</span> <span class="py sm">${esc(e.py)}</span> <span class="sm">— ${esc(e.th)}</span></div>`).join('')}</div>`).join('');
    h += `<div class="box-note">💡 ${esc(l.tip)}</div>`;
  });
  return page('HSK 1 Cheat Sheet', h);
}

/* ───────── 2) ฝึกอ่าน ───────── */
function reading() {
  let h = `<h1>HSK 1 ฝึกอ่านบทสนทนา</h1><p class="sub"><b>วิธีใช้:</b> พับกระดาษตามเส้นประ ปิดฝั่งขวา อ่านภาษาจีนฝั่งซ้ายให้ออกก่อน แล้วค่อยเปิดดูพินอินและคำแปล อ่านออกเสียงดังๆ ทุกบรรทัด และลองจดว่าบรรทัดไหนยังอ่านไม่ออก</p>`;
  LESSONS.forEach(l => {
    h += `<h2 class="${l.no > 1 ? '' : ''}">บทที่ ${l.no} · ${esc(l.title)}</h2>`;
    l.dialogues.forEach(d => {
      h += `<h3>${esc(d.title)}</h3><table class="dl avoid">${d.lines.map(x => `<tr><td class="who">${x.who}</td><td class="z zh">${esc(x.zh)}</td><td class="r"><div class="py">${esc(x.py)}</div><div class="sm">${esc(x.th)}</div></td></tr>`).join('')}</table>`;
    });
  });
  return page('HSK 1 Reading Practice', h);
}

/* ───────── 3) สมุดฝึกเขียน ───────── */
const box = (c, cls) => `<div class="b ${cls || ''} zh">${c ? esc(c) : ''}</div>`;
function writing() {
  let h = `<h1>HSK 1 สมุดฝึกเขียนตัวอักษรจีน</h1><p class="sub"><b>วิธีใช้:</b> ช่องตัวเข้ม = ตัวอย่าง · ช่องตัวจาง = เขียนทับ · ช่องว่าง = เขียนเองจากความจำ พูดออกเสียงทุกครั้งที่เขียน ตัวอย่างเป็นแบบอักษรพิมพ์ ลำดับขีดให้ดูจากแหล่งสอนเขียนอักษรจีนประกอบ ใช้เมื่อเรียนคำนั้นในบทแล้ว</p>`;
  LESSONS.forEach((l, li) => {
    h += `<h2 class="${li ? 'pb' : ''}">บทที่ ${l.no} · ${esc(l.title)} <span class="zh">${esc(l.zh)}</span></h2><h3>คัดคำศัพท์</h3>`;
    l.words.forEach(w => {
      const cs = chars(w.zh); const cells = [];
      cs.forEach(c => cells.push(box(c, 'd'))); cs.forEach(c => cells.push(box(c, 'g'))); cs.forEach(c => cells.push(box(c, 'g')));
      while (cells.length < 12) cells.push(box('', ''));
      h += `<div class="wrow"><div class="wlab"><b class="zh">${esc(w.zh)}</b> <span class="py">${esc(w.py)}</span><br><span class="sm">${esc(w.th.replace(/\s*\(.*?\)/g, ''))}</span></div><div class="gb">${cells.slice(0, 12).join('')}</div></div>`;
    });
    // ประโยคคัดลอก
    const pool = [];
    l.grammar.forEach(g => g.examples.forEach(e => { const n = chars(e.zh).length; if (n >= 4 && n <= 12 && !pool.some(p => p.zh === e.zh)) pool.push(e); }));
    const picks = pool.slice(0, 4);
    if (picks.length) {
      h += `<h3>คัดประโยค (แถวบนทับตัวจาง แถวล่างเขียนเอง)</h3>`;
      picks.forEach(e => {
        const cs = chars(e.zh);
        h += `<div class="srow"><div class="cap"><span class="py">${esc(e.py)}</span><span class="sm">${esc(e.th)}</span></div><div class="gb">${cs.map(c => box(c, 'g')).join('')}</div><div class="gb">${cs.map(() => box('', '')).join('')}</div></div>`;
      });
    }
  });
  return page('HSK 1 Writing Practice', h);
}

(async () => {
  const browser = await chromium.launch();
  const jobs = [
    ['hsk1-cheatsheet.pdf', cheatsheet()],
    ['hsk1-reading-practice.pdf', reading()],
    ['hsk1-writing-practice.pdf', writing()]
  ];
  for (const [name, html] of jobs) {
    const p = await browser.newPage();
    await p.setContent(html, { waitUntil: 'load' });
    await p.pdf({ path: path.join(OUT, name), format: 'A4', printBackground: true, margin: { top: '12mm', bottom: '12mm', left: '14mm', right: '14mm' }, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#888"><span class="pageNumber"></span> / <span class="totalPages"></span></div>' });
    await p.close();
    console.log('wrote', name);
  }
  await browser.close();
})();
