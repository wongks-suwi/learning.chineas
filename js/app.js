/* เรียนภาษาจีน HSK 1 — แอปหลัก (ไม่มี dependency, เปิดไฟล์ index.html ได้เลย) */
(function () {
  'use strict';

  const LEVEL = window.COURSE.levels[0];
  const LESSONS = LEVEL.lessons;
  const PY = window.PINYIN;
  const DAY = 864e5;
  const INTERVALS = [0, 1, 2, 4, 8, 16, 32]; // วันที่ต้องทบทวนซ้ำ ตามกล่อง Leitner
  const PASS = 0.8;

  /* ───────────── helpers ───────────── */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = a => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
  const sample = (a, n) => shuffle(a).slice(0, n);
  const short = th => th.replace(/\s*\(.*?\)/g, '').replace(/[\s/]+$/, '').trim();
  const strip = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ü/g, 'u').toLowerCase();

  /* ───────────── ที่เก็บความคืบหน้า (localStorage) ───────────── */
  const Store = (() => {
    const KEY = 'chineas.hsk1.v1';
    const def = () => ({ s: { hidePy: false, hideTh: false, slow: false }, lessons: {}, srs: {}, test: { best: 0, tries: 0 }, tone: { best: 0 }, seen: {} });
    let d = def();
    try { const raw = localStorage.getItem(KEY); if (raw) d = Object.assign(def(), JSON.parse(raw)); } catch (e) { /* ใช้หน่วยความจำชั่วคราวแทน */ }
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* ignore */ } };
    return { get d() { return d; }, save, reset() { d = def(); save(); } };
  })();

  /* ───────────── ข้อมูลหลักสูตร ───────────── */
  const WORDS = [];
  LESSONS.forEach(l => l.words.forEach(w => { w.lesson = l.no; WORDS.push(w); }));
  const BYZH = new Map(WORDS.map(w => [w.zh, w]));
  const speakText = w => w.say || w.zh;

  // ตัวตัดคำสำหรับแบบฝึกเรียงประโยค
  const DICT = new Set(WORDS.map(w => w.zh));
  LESSONS.forEach(l => l.extras.forEach(e => DICT.add(e.zh)));
  ['小美', '李明', '小明', '王', '李', '你们', '他们', '她们'].forEach(x => DICT.add(x));
  const PUNCT = /^[，。？！、：；,.?!:]+$/;
  function tokenize(s) {
    const out = []; let i = 0;
    while (i < s.length) {
      let m = 1;
      for (let L = Math.min(5, s.length - i); L >= 1; L--) { if (DICT.has(s.substr(i, L))) { m = L; break; } }
      out.push(s.substr(i, m)); i += m;
    }
    const merged = [];
    out.forEach(t => { if (PUNCT.test(t) && merged.length) merged[merged.length - 1] += t; else merged.push(t); });
    return merged;
  }

  // ประโยคทั้งหมดที่ใช้ทำแบบฝึกเรียงประโยค
  const SENTENCES = [];
  (function collect() {
    const seen = new Set();
    LESSONS.forEach(l => {
      const add = (zh, py, th) => {
        if (seen.has(zh)) return;
        const tokens = tokenize(zh);
        if (/[—/]/.test(zh) || tokens.length < 3 || tokens.length > 9) return;
        seen.add(zh); SENTENCES.push({ zh, py, th, tokens, lesson: l.no });
      };
      l.dialogues.forEach(dl => dl.lines.forEach(ln => add(ln.zh, ln.py, ln.th)));
      l.grammar.forEach(gr => gr.examples.forEach(e => add(e.zh, e.py, e.th)));
    });
  })();

  /* ───────────── เสียงพูด (Web Speech API) ───────────── */
  const Voice = {
    voice: null, ok: null, supported: 'speechSynthesis' in window,
    init() {
      if (!this.supported) { this.ok = false; return; }
      const load = () => {
        const vs = speechSynthesis.getVoices();
        if (!vs.length) return;
        const zh = vs.filter(v => /^zh/i.test(v.lang) || /chinese|mandarin|普通话|中文/i.test(v.name));
        this.voice = zh.find(v => /zh[-_]CN/i.test(v.lang)) || zh[0] || null;
        this.ok = !!this.voice;
        updateWarn();
      };
      load();
      if (speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', load);
      setTimeout(() => { if (this.ok === null) { this.ok = false; updateWarn(); } }, 2000);
    },
    make(text) {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'zh-CN';
      if (this.voice) u.voice = this.voice;
      u.rate = Store.d.s.slow ? 0.6 : 0.85;
      return u;
    },
    speak(text, btn) {
      if (!this.supported) return;
      speechSynthesis.cancel();
      const u = this.make(text);
      if (btn) { btn.classList.add('playing'); u.onend = u.onerror = () => btn.classList.remove('playing'); }
      setTimeout(() => speechSynthesis.speak(u), 30);
    },
    queue(texts) {
      if (!this.supported) return;
      speechSynthesis.cancel();
      setTimeout(() => texts.forEach(t => speechSynthesis.speak(this.make(t))), 30);
    },
    stop() { if (this.supported) speechSynthesis.cancel(); }
  };
  function updateWarn() {
    const el = $('#voiceWarn');
    if (Voice.ok === false) {
      el.hidden = false;
      el.textContent = Voice.supported
        ? '⚠️ เบราว์เซอร์นี้ยังไม่พบเสียงภาษาจีน ปุ่ม 🔊 อาจไม่มีเสียง ลองใช้ Chrome / Edge / Safari และติดตั้งเสียงภาษาจีนในระบบ (ส่วนอื่นของคอร์สใช้งานได้ปกติ)'
        : '⚠️ เบราว์เซอร์นี้ไม่รองรับเสียงพูด ลองใช้ Chrome / Edge / Safari (ส่วนอื่นของคอร์สใช้งานได้ปกติ)';
    } else el.hidden = true;
  }
  const playBtn = (text, cls = '') => `<button class="icon-btn ${cls}" type="button" data-say="${esc(text)}" aria-label="ฟังเสียง">🔊</button>`;

  /* ───────────── ระบบทบทวน (Spaced repetition แบบ Leitner) ───────────── */
  const SRS = {
    add(words) { let n = 0; words.forEach(w => { if (!Store.d.srs[w.zh]) { Store.d.srs[w.zh] = { box: 0, due: 0, n: 0 }; n++; } }); if (n) Store.save(); return n; },
    keys() { return Object.keys(Store.d.srs).filter(z => BYZH.has(z)); },
    due() { const now = Date.now(); return this.keys().filter(z => Store.d.srs[z].due <= now).sort((a, b) => Store.d.srs[a].due - Store.d.srs[b].due); },
    grade(zh, g) {
      const c = Store.d.srs[zh]; if (!c) return;
      c.n++;
      if (g === 0) { c.box = 0; c.due = Date.now(); }
      else if (g === 1) { c.due = Date.now() + DAY; }
      else { c.box = Math.min(c.box + 1, INTERVALS.length - 1); c.due = Date.now() + INTERVALS[c.box] * DAY; }
      Store.save();
    },
    miss(zh) { const c = Store.d.srs[zh] || (Store.d.srs[zh] = { box: 0, due: 0, n: 0 }); c.box = 0; c.due = 0; Store.save(); }
  };
  function updateBadge() {
    const b = $('#dueBadge'); const n = SRS.due().length;
    b.hidden = n === 0; b.textContent = n;
  }

  /* ───────────── แบบฝึกหัด: สร้างคำถาม ───────────── */
  function distract(w, pool, n, keyFn) {
    const out = []; const seen = new Set([keyFn(w)]);
    const cands = shuffle(pool.filter(x => x !== w)).concat(shuffle(WORDS.filter(x => x !== w)));
    for (const c of cands) {
      const k = keyFn(c); if (seen.has(k)) continue;
      seen.add(k); out.push(c); if (out.length >= n) break;
    }
    return out;
  }
  const qMeaning = (w, pool) => ({ type: 'meaning', word: w, options: shuffle([w, ...distract(w, pool, 3, x => short(x.th))]).map(x => ({ label: short(x.th), ok: x === w })) });
  const qHanzi = (w, pool) => ({ type: 'hanzi', word: w, options: shuffle([w, ...distract(w, pool, 3, x => x.zh)]).map(x => ({ label: x.zh, ok: x === w })) });
  const qListen = (w, pool) => ({ type: 'listen', word: w, options: shuffle([w, ...distract(w, pool, 3, x => x.py)]).map(x => ({ label: x.zh, ok: x === w })) });
  function qOrder(s) {
    let sh = shuffle(s.tokens), tries = 0;
    while (sh.join('') === s.tokens.join('') && tries++ < 10) sh = shuffle(s.tokens);
    return { type: 'order', sent: s, shuffled: sh };
  }
  const listenable = w => !w.say;

  function buildLessonQuiz(no) {
    const own = LESSONS[no - 1].words;
    const earlier = WORDS.filter(w => w.lesson < no);
    const useListen = Voice.ok !== false;
    const order = shuffle(own);
    const qs = [];
    order.slice(0, 4).forEach(w => qs.push(qMeaning(w, own)));
    order.slice(4, 7).forEach(w => qs.push(qHanzi(w, own)));
    const listenWords = shuffle(own.filter(listenable)).slice(0, 2);
    listenWords.forEach(w => qs.push(useListen ? qListen(w, own) : qMeaning(w, own)));
    sample(SENTENCES.filter(s => s.lesson === no), 3).forEach(s => qs.push(qOrder(s)));
    for (let k = 7; qs.length < 12; k++) qs.push(qHanzi(order[k % order.length], own));
    if (earlier.length) sample(earlier, 2).forEach((w, i) => qs.push(i % 2 ? qHanzi(w, earlier) : qMeaning(w, earlier)));
    return shuffle(qs);
  }
  function buildFinalTest() {
    const useListen = Voice.ok !== false;
    const qs = [];
    const speakable = shuffle(WORDS.filter(listenable));
    const rest = shuffle(WORDS.filter(w => !listenable(w)));
    const pool = speakable.slice(0, 30).concat(rest.slice(0, 4));
    const all = shuffle(pool);
    const listenWords = speakable.slice(30, 40);
    all.slice(0, 12).forEach(w => qs.push(qMeaning(w, WORDS)));
    all.slice(12, 20).forEach(w => qs.push(qHanzi(w, WORDS)));
    (listenWords.length >= 10 ? listenWords : all.slice(20, 30)).forEach(w => qs.push(useListen && listenable(w) ? qListen(w, WORDS) : qHanzi(w, WORDS)));
    // เรียงประโยค: สุ่มให้กระจายทุกบท
    const per = [];
    LESSONS.forEach(l => { const s = SENTENCES.filter(x => x.lesson === l.no); if (s.length) per.push(s[Math.floor(Math.random() * s.length)]); });
    sample(per, 10).forEach(s => qs.push(qOrder(s)));
    return shuffle(qs);
  }

  /* ───────────── ตัวเล่นแบบฝึกหัด ───────────── */
  const State = { cleanup: null };
  function runQuiz(mount, qs, cfg) {
    let i = 0, score = 0; let keyHandler = null;
    const wrong = new Map(); // zh -> info
    const stopKeys = () => { if (keyHandler) document.removeEventListener('keydown', keyHandler); keyHandler = null; };
    State.cleanup = stopKeys;

    const head = () => `<div class="q-head"><span class="muted">ข้อ ${i + 1} / ${qs.length}</span><span class="pill">คะแนน ${score}</span></div><div class="bar"><i style="width:${(i / qs.length) * 100}%"></i></div>`;
    const nextLabel = () => (i + 1 >= qs.length ? 'ดูผลคะแนน' : 'ข้อต่อไป →');
    const answerInfo = w => `<div class="row"><b class="zh" style="font-size:1.4rem">${esc(w.zh)}</b><span class="pyk" style="color:var(--red)">${esc(w.py)}</span><span class="th keep">${esc(short(w.th))}</span>${playBtn(speakText(w))}</div>`;

    function bindNext(btn) {
      stopKeys();
      const go = () => { stopKeys(); Voice.stop(); i++; i >= qs.length ? finish() : show(); };
      btn.addEventListener('click', go);
      keyHandler = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } };
      document.addEventListener('keydown', keyHandler);
      btn.focus();
    }

    function show() {
      const q = qs[i];
      if (q.type === 'order') return showOrder(q);
      const w = q.word;
      let prompt = '';
      if (q.type === 'meaning') prompt = `<div class="q-label">คำนี้แปลว่าอะไร?</div><div class="q-prompt"><div class="big">${esc(w.zh)}</div>${cfg.showPinyin ? `<div class="sub">${esc(w.py)}</div>` : ''}</div>`;
      else if (q.type === 'hanzi') prompt = `<div class="q-label">เลือกคำจีนที่ตรงกับความหมาย</div><div class="q-prompt"><div class="th-big">${esc(short(w.th))}</div></div>`;
      else prompt = `<div class="q-label">ฟังแล้วเลือกคำที่ได้ยิน</div><div class="q-prompt">${playBtn(speakText(w), 'lg')}<div><button class="btn sm" type="button" data-say="${esc(speakText(w))}">🔊 ฟังอีกครั้ง</button></div></div>`;
      mount.innerHTML = `<div class="card">${head()}${prompt}<div class="opts">${q.options.map((o, k) => `<button class="opt" type="button" data-k="${k}">${q.type === 'meaning' ? esc(o.label) : `<span class="zh">${esc(o.label)}</span>`}</button>`).join('')}</div><div id="fb"></div></div>`;
      if (q.type === 'listen') setTimeout(() => Voice.speak(speakText(w)), 250);
      let locked = false;
      const choose = k => {
        if (locked) return; locked = true;
        const ok = q.options[k].ok;
        $$('.opt', mount).forEach((b, idx) => { b.disabled = true; if (q.options[idx].ok) b.classList.add('right'); else if (idx === k) b.classList.add('wrong'); });
        if (ok) score++; else wrong.set(w.zh, { zh: w.zh, py: w.py, th: short(w.th) });
        $('.pill', mount).textContent = 'คะแนน ' + score;
        $('#fb', mount).innerHTML = `<div class="feedback ${ok ? 'ok' : 'no'}"><b>${ok ? '✅ ถูกต้อง!' : '❌ ยังไม่ใช่ คำตอบคือ'}</b> ${answerInfo(w)}</div><div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn primary" type="button" id="nextQ">${nextLabel()}</button></div>`;
        bindNext($('#nextQ', mount));
      };
      $$('.opt', mount).forEach(b => b.addEventListener('click', () => choose(+b.dataset.k)));
      stopKeys();
      keyHandler = e => { const n = parseInt(e.key, 10); if (n >= 1 && n <= q.options.length) choose(n - 1); };
      document.addEventListener('keydown', keyHandler);
    }

    function showOrder(q) {
      const s = q.sent; const picked = []; let checked = false;
      mount.innerHTML = `<div class="card">${head()}<div class="q-label">เรียงคำให้เป็นประโยคที่ถูกต้อง</div><div class="q-prompt"><div class="th-big" style="font-size:1.3rem">“${esc(s.th)}”</div></div><div class="build" id="build"></div><div class="bank" id="bank"></div><div class="row" style="justify-content:center;margin-top:14px"><button class="btn" type="button" id="clr">ล้าง</button><button class="btn primary" type="button" id="chk" disabled>ตรวจคำตอบ</button></div><div id="fb"></div></div>`;
      const draw = () => {
        $('#build', mount).innerHTML = picked.length ? picked.map((k, n) => `<button class="tok" type="button" data-n="${n}">${esc(q.shuffled[k])}</button>`).join('') : '<span class="muted small">แตะคำด้านล่างเพื่อเรียง</span>';
        $('#bank', mount).innerHTML = q.shuffled.map((t, k) => `<button class="tok ${picked.includes(k) ? 'used' : ''}" type="button" data-k="${k}">${esc(t)}</button>`).join('');
        $('#chk', mount).disabled = picked.length !== q.shuffled.length || checked;
        if (!checked) {
          $$('#bank .tok', mount).forEach(b => b.addEventListener('click', () => { picked.push(+b.dataset.k); draw(); }));
          $$('#build .tok', mount).forEach(b => b.addEventListener('click', () => { picked.splice(+b.dataset.n, 1); draw(); }));
        }
      };
      draw();
      $('#clr', mount).addEventListener('click', () => { if (checked) return; picked.length = 0; draw(); });
      $('#chk', mount).addEventListener('click', () => {
        if (checked) return; checked = true;
        const ans = picked.map(k => q.shuffled[k]).join('');
        const ok = ans === s.tokens.join('');
        if (ok) score++; else wrong.set('S:' + s.zh, { zh: s.zh, py: s.py, th: s.th, sentence: true });
        $('.pill', mount).textContent = 'คะแนน ' + score;
        $('#chk', mount).disabled = true;
        $('#fb', mount).innerHTML = `<div class="feedback ${ok ? 'ok' : 'no'}"><b>${ok ? '✅ ถูกต้อง!' : '❌ ประโยคที่ถูกคือ'}</b><div class="row"><span class="zh" style="font-size:1.4rem">${esc(s.zh)}</span>${playBtn(s.zh)}</div><div style="color:var(--red)">${esc(s.py)}</div><div class="muted">${esc(s.th)}</div></div><div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn primary" type="button" id="nextQ">${nextLabel()}</button></div>`;
        bindNext($('#nextQ', mount));
      });
    }

    function finish() {
      stopKeys();
      const total = qs.length; const pass = score / total >= cfg.pass;
      const wl = Array.from(wrong.values());
      const res = { score, total, pass, wrongWords: wl.filter(x => !x.sentence).map(x => x.zh) };
      if (cfg.onFinish) cfg.onFinish(res);
      mount.innerHTML = `<div class="card"><div class="score-big ${pass ? 'pass' : 'fail'}">${score} / ${total}</div><p style="text-align:center">${pass ? cfg.passMsg : cfg.failMsg}</p>${wl.length ? `<h3>ควรทบทวน (${wl.length})</h3><ul class="ex-list">${wl.map(x => `<li>${playBtn(x.zh)}<span class="t"><span class="zh">${esc(x.zh)}</span><span class="pyk">${esc(x.py)}</span><span class="th keep">${esc(x.th)}</span></span></li>`).join('')}</ul><p class="small muted">คำที่ตอบผิดถูกเพิ่มเข้าชุดทบทวนให้แล้ว</p>` : '<p style="text-align:center">🎉 ถูกทุกข้อ!</p>'}<div class="row" style="justify-content:center;margin-top:12px">${cfg.actions}</div></div>`;
      updateBadge();
    }
    show();
  }

  /* ───────────── ชิ้นส่วนหน้าตา ───────────── */
  function settingsBar() {
    const s = Store.d.s;
    return `<div class="toggles small"><label><input type="checkbox" data-set="hidePy" ${s.hidePy ? 'checked' : ''}> ซ่อนพินอิน (แตะเพื่อดู)</label><label><input type="checkbox" data-set="hideTh" ${s.hideTh ? 'checked' : ''}> ซ่อนคำแปล (แตะเพื่อดู)</label><label><input type="checkbox" data-set="slow" ${s.slow ? 'checked' : ''}> พูดช้า</label></div>`;
  }
  function applySettings() {
    document.body.classList.toggle('hide-py', !!Store.d.s.hidePy);
    document.body.classList.toggle('hide-th', !!Store.d.s.hideTh);
  }
  const exItem = e => `<li>${playBtn(e.zh)}<span class="t"><span class="zh">${esc(e.zh)}</span><span class="py">${esc(e.py)}</span><span class="th">${esc(e.th)}</span></span></li>`;
  const progressOf = () => LESSONS.filter(l => (Store.d.lessons[l.no] || {}).done).length;

  /* ───────────── หน้าแรก ───────────── */
  function viewHome() {
    const done = progressOf(); const deck = SRS.keys().length; const due = SRS.due().length;
    const next = LESSONS.find(l => !(Store.d.lessons[l.no] || {}).done);
    const seenPy = Store.d.seen.pinyin;
    const cta = !seenPy && done === 0
      ? `<a class="btn primary" href="#/pinyin/overview">เริ่มที่บทที่ 0: พินอิน →</a>`
      : next ? `<a class="btn primary" href="#/lesson/${next.no}/vocab">เรียนต่อ: บทที่ ${next.no} ${esc(next.title)} →</a>`
        : `<a class="btn primary" href="#/test">ทำข้อสอบรวม HSK 1 →</a>`;
    const plan = [
      ['สัปดาห์ 1', 'บทที่ 0 พินอินและวรรณยุกต์ (ทำให้แม่นก่อน!) + บทที่ 1'],
      ['สัปดาห์ 2', 'บทที่ 2–3 โครงประโยค และแนะนำตัว'],
      ['สัปดาห์ 3', 'บทที่ 4–5 ตัวเลข และซื้อของ'],
      ['สัปดาห์ 4', 'บทที่ 6–7 ครอบครัว และเวลา'],
      ['สัปดาห์ 5', 'บทที่ 8–9 อาหาร และตำแหน่ง'],
      ['สัปดาห์ 6', 'บทที่ 10–11 การเดินทาง และการเรียน'],
      ['สัปดาห์ 7', 'บทที่ 12–13 อากาศ ความสามารถ และชีวิตประจำวัน'],
      ['สัปดาห์ 8', 'ทบทวนคำที่ยังจำไม่ได้ + ข้อสอบรวม']
    ];
    $('#app').innerHTML = `
      <section class="hero">
        <div><h1>เรียนภาษาจีนจากศูนย์ถึง HSK 1</h1>
          <p>คอร์สภาษาไทย ${LESSONS.length} บท · คำศัพท์ ${WORDS.length} คำ · มีเสียง แบบฝึกหัด และระบบทบทวนอัตโนมัติ</p>
          <div class="row">${cta}${due ? `<a class="btn" href="#/review">ทบทวน ${due} คำ</a>` : ''}</div></div>
        <div class="hero-zh zh" aria-hidden="true">汉语</div>
      </section>
      <section class="stats">
        <div class="stat"><b>${done} / ${LESSONS.length}</b>บทที่เรียนจบ (ผ่านแบบฝึกหัด ≥ 80%)</div>
        <div class="stat"><b>${deck}</b>คำในชุดทบทวน</div>
        <div class="stat"><b>${due}</b>คำที่ถึงเวลาทบทวน</div>
        <div class="stat"><b>${Store.d.test.best ? Math.round(Store.d.test.best * 100) + '%' : '—'}</b>คะแนนข้อสอบรวมสูงสุด</div>
      </section>
      <h2>แผนที่คอร์ส</h2>
      <div class="grid cols-3">
        <a class="card lesson-card" href="#/pinyin/overview"><span class="no">บทที่ 0</span><span class="lz">拼音</span><span class="lt">พินอินและวรรณยุกต์</span><span class="small muted">เสียงพื้นฐาน 4 วรรณยุกต์ กฎเปลี่ยนเสียง</span>${seenPy ? '<span class="done">✓ เข้าชมแล้ว</span>' : ''}</a>
        ${LESSONS.map(l => {
          const p = Store.d.lessons[l.no] || {};
          return `<a class="card lesson-card" href="#/lesson/${l.no}/vocab"><span class="no">บทที่ ${l.no}</span><span class="lz">${esc(l.zh)}</span><span class="lt">${esc(l.title)}</span><span class="small muted">${l.words.length} คำ${p.best != null ? ` · ทำได้สูงสุด ${Math.round(p.best * 100)}%` : ''}</span>${p.done ? '<span class="done">✓ จบแล้ว</span>' : ''}</a>`;
        }).join('')}
        <a class="card lesson-card" href="#/test"><span class="no">ปลายทาง</span><span class="lz">考试</span><span class="lt">ข้อสอบรวม HSK 1</span><span class="small muted">40 ข้อ จากทุกบท</span></a>
      </div>
      <h2 style="margin-top:26px">แผนเรียนที่แนะนำ (ประมาณ 8 สัปดาห์)</h2>
      <div class="card"><table class="plan"><tr><th>ช่วง</th><th>เนื้อหา</th></tr>${plan.map(p => `<tr><td><b>${p[0]}</b></td><td>${p[1]}</td></tr>`).join('')}</table>
        <p class="small muted" style="margin:10px 0 0">แต่ละวัน: เรียนบทใหม่ ~25 นาที + ทบทวนคำศัพท์ ~10 นาที + ฟังประโยคซ้ำ ~10 นาที · ระยะเวลาเป็นค่าประมาณ ปรับตามเวลาที่คุณมี</p></div>
      <h2>ที่จะตามมา</h2>
      <div class="grid cols-3">
        ${['HSK 2', 'HSK 3', 'HSK 4'].map(n => `<div class="card lesson-card coming"><span class="no">เร็วๆ นี้</span><span class="lz">${n}</span><span class="small muted">ต่อยอดจากโครงสร้างเดิม</span></div>`).join('')}
      </div>
      <h2 style="margin-top:26px">ตั้งค่า</h2>
      <div class="card">${settingsBar()}<p class="small muted" style="margin:12px 0 0">ความคืบหน้าเก็บในเบราว์เซอร์เครื่องนี้ <button class="btn sm ghost" type="button" data-act="reset">ล้างความคืบหน้าทั้งหมด</button></p></div>
      <p class="small muted">หมายเหตุ: คำศัพท์ตามแนว HSK 1 แบบเดิม (HSK 2.0) ราว 150 คำ ควรเทียบกับรายการคำศัพท์ทางการของ HSK ที่คุณจะสอบอีกครั้งก่อนสอบจริง</p>`;
  }

  /* ───────────── บทที่ 0: พินอิน ───────────── */
  function toneSvg(n) {
    const y = { 1: 87, 2: 69, 3: 51, 4: 33, 5: 15 };
    const lines = [1, 2, 3, 4, 5].map(k => `<line class="grid-l" x1="10" x2="110" y1="${y[k]}" y2="${y[k]}"/>`).join('');
    const d = { 1: `M18 ${y[5]} L102 ${y[5]}`, 2: `M18 ${y[3]} Q60 ${y[3] - 4} 102 ${y[5]}`, 3: `M18 ${y[2]} Q36 ${y[1] + 6} 54 ${y[1]} Q84 ${y[1] - 6} 102 ${y[4]}`, 4: `M18 ${y[5]} Q70 ${y[5] + 8} 102 ${y[1]}` }[n];
    const start = { 1: y[5], 2: y[3], 3: y[2], 4: y[5] }[n];
    return `<svg viewBox="0 0 120 100" role="img" aria-label="เส้นเสียงวรรณยุกต์ที่ ${n}">${lines}<path class="curve" d="${d}"/><circle cx="18" cy="${start}" r="5" fill="var(--red)"/></svg>`;
  }
  const PINYIN_TABS = [['overview', 'ภาพรวม'], ['initials', 'พยัญชนะต้น'], ['finals', 'สระ'], ['tones', 'วรรณยุกต์'], ['rules', 'กฎเปลี่ยนเสียง'], ['practice', 'ฝึกฟังวรรณยุกต์']];
  function viewPinyin(tab) {
    if (!PINYIN_TABS.some(t => t[0] === tab)) tab = 'overview';
    Store.d.seen.pinyin = true; Store.save();
    const cell = (it, hint) => `<button class="cell" type="button" data-say="${esc(it[1])}"><span class="big">${esc(it[0])}</span><span class="eg">${esc(it[1])} <span class="muted">${esc(it[2])}</span></span>${hint ? `<span class="hint">${esc(hint)}</span>` : ''}</button>`;
    let body = '';
    if (tab === 'overview') {
      body = `
      <div class="card"><h2>ภาษาจีนกลางคืออะไร</h2>
        <p><b>ภาษาจีนกลาง</b> (普通话 pǔtōnghuà) คือภาษาราชการของจีน ข้อสอบ HSK ใช้ภาษานี้ และใช้ <b>อักษรจีนตัวย่อ</b> (简体字) เป็นหลัก</p>
        <p>ทุกคำที่คุณเรียนมี <b>3 ส่วน</b> ที่ต้องจำไปพร้อมกัน:</p>
        <ul><li><b>汉字 (ฮั่นจื้อ)</b> ตัวอักษรจีน เช่น 你</li><li><b>拼音 (พินอิน)</b> ระบบตัวอักษรโรมันที่ใช้บอกเสียง เช่น nǐ</li><li><b>声调 (เสียงวรรณยุกต์)</b> ระดับเสียงสูง–ต่ำ เช่น ǐ = เสียงที่ 3</li></ul>
        <p class="note">พินอิน <u>ไม่ใช่</u> การสะกดแบบอังกฤษ เช่น <b>q</b> ออกเสียงคล้าย "ฉ" ไม่ใช่ "ค" และ <b>x</b> คล้าย "ซ" ลิ้นแบน ดังนั้นอย่าอ่านพินอินเหมือนอ่านภาษาอังกฤษ</p></div>
      <div class="card"><h2>คนไทยได้เปรียบตรงไหน</h2>
        <ul><li>✅ เราคุ้นกับ <b>ภาษามีวรรณยุกต์</b> อยู่แล้ว (ไทยมี 5 เสียง จีนมี 4 + เสียงเบา)</li>
        <li>✅ เสียงคู่ <b>ไม่มีลม / มีลม</b> ตรงกับไทย: b/p ≈ ป/พ · d/t ≈ ต/ท · g/k ≈ ก/ค · j/q ≈ จ/ฉ</li>
        <li>⚠️ ส่วนที่ต้องฝึกเพิ่ม: เสียงม้วนลิ้น (zh ch sh r) · สระ <b>ü</b> · เสียงที่ 3 · การแยก <b>z/zh</b>, <b>c/ch</b>, <b>s/sh</b></li></ul>
        <p class="warn">แนะนำ: <b>ไม่ควรพึ่งการถอดเสียงเป็นอักษรไทย</b> เพราะไม่มีตัวอักษรไทยที่ตรงกับเสียงจีนทุกเสียง ให้ฟังเสียงจริงและจำพินอินแทน</p></div>
      <div class="card"><h2>วิธีใช้คอร์สนี้</h2>
        <ol><li>บทที่ 0 (หน้านี้): ฟังและออกเสียงตามให้ครบทุกแท็บ ใช้เวลา 2–3 วัน ไม่ต้องรีบ</li>
        <li>แต่ละบท: <b>คำศัพท์ → ไวยากรณ์ → บทสนทนา → แบบฝึกหัด</b> ฟังเสียง 🔊 ทุกคำและประโยค พูดตามออกเสียงดังๆ</li>
        <li>ผ่านแบบฝึกหัด ≥ 80% = จบบท ทุกบทจะเพิ่มคำเข้า <b>ชุดทบทวน</b> ให้อัตโนมัติ</li>
        <li>เข้าหน้า <b>ทบทวน</b> ทุกวัน ครั้งละ 10 นาที (สำคัญกว่าการเรียนบทใหม่!)</li></ol>
        <div class="row"><a class="btn primary" href="#/pinyin/initials">เริ่มที่พยัญชนะต้น →</a></div></div>`;
    } else if (tab === 'initials') {
      body = `<p class="muted">กดแต่ละช่องเพื่อฟังคำตัวอย่าง คำไทยในวงเล็บเป็นการเทียบโดยประมาณเท่านั้น ให้เชื่อเสียงจริงเป็นหลัก</p>
        ${PY.initials.map(gr => `<h3>${esc(gr.g)}</h3><div class="chart">${gr.items.map(it => cell(it, it[3])).join('')}</div>`).join('<div style="height:10px"></div>')}
        <div class="tip" style="margin-top:16px"><b>วิธีเช็กเสียงมีลม:</b> วางกระดาษบางๆ ไว้หน้าปาก พูด <b>pà</b> กระดาษควรสั่น/ปลิว ส่วน <b>bà</b> แทบไม่ขยับ ใช้ได้กับคู่ b/p, d/t, g/k, j/q, zh/ch, z/c</div>`;
    } else if (tab === 'finals') {
      body = `<p class="muted">สระ (韵母) ทั้งหมดในภาษาจีน กดเพื่อฟังคำตัวอย่าง</p>
        ${PY.finals.map(gr => `<h3>${esc(gr.g)}</h3><div class="chart">${gr.items.map(it => cell(it)).join('')}</div>`).join('<div style="height:10px"></div>')}
        <div class="card soft" style="margin-top:16px"><h3>ข้อสังเกตสำคัญ</h3><ul>
        <li><b>i</b> หลัง zh ch sh r z c s ไม่ใช่ "อี" แต่เป็นเสียง "อึ" ติดฟัน เช่น 是 shì, 吃 chī, 四 sì</li>
        <li><b>ü</b> ปากห่อเหมือนพูด "อู" แต่ลิ้นออกเสียง "อี" (ไม่มีในภาษาไทย) เมื่ออยู่หลัง <b>j q x y</b> จะเขียนเป็น u เฉยๆ เช่น 去 qù, 鱼 yú</li>
        <li><b>ui = uei, iu = iou, un = uen</b> เวลาเขียนตัวกลางหายไป แต่เวลาอ่านยังต้องมี</li>
        <li><b>er</b> และ <b>儿</b> ท้ายคำ: ม้วนลิ้นขึ้น เช่น 哪儿 nǎr, 一点儿 yìdiǎnr</li>
        <li>เครื่องหมายวรรณยุกต์ใส่ที่สระ: ถ้ามี <b>a</b> ใส่ที่ a · ถ้าไม่มี a ให้ใส่ที่ <b>o</b> หรือ <b>e</b> · ถ้าเป็น <b>iu/ui</b> ใส่ที่ตัวหลัง</li></ul></div>`;
    } else if (tab === 'tones') {
      body = `<p class="muted">ภาษาจีนกลางมี 4 วรรณยุกต์ + เสียงเบา เสียงวรรณยุกต์เปลี่ยนความหมาย: <b>mā</b> แม่ · <b>má</b> ป่าน · <b>mǎ</b> ม้า · <b>mà</b> ด่า ระดับเสียงเป็นแบบ <u>สัมพัทธ์</u> ขึ้นกับระดับเสียงปกติของแต่ละคน และเสียงจีนไม่ตรงกับวรรณยุกต์ไทยเป๊ะ ให้ฟังและเลียนเสียงจริง</p>
        <div class="grid cols-2">${PY.tones.map(t => `<div class="card tone-card">${toneSvg(t.n)}<div><h3>${t.name} <span class="zh" style="color:var(--red)">${t.mark}</span></h3><p class="small">${esc(t.desc)}</p><div class="extras">${t.ex.map(e => `<button class="chip" type="button" data-say="${esc(e[0])}"><span class="zh">${esc(e[0])}</span><span class="py">${esc(e[1])}</span><span class="muted small">${esc(e[2])}</span></button>`).join('')}</div></div></div>`).join('')}
        <div class="card"><h3>${PY.neutral.name}</h3><p class="small">${esc(PY.neutral.desc)}</p><div class="extras">${PY.neutral.ex.map(e => `<button class="chip" type="button" data-say="${esc(e[0])}"><span class="zh">${esc(e[0])}</span><span class="py">${esc(e[1])}</span><span class="muted small">${esc(e[2])}</span></button>`).join('')}</div></div></div>
        <h2 style="margin-top:22px">ตารางคู่วรรณยุกต์ (ฝึกเสียงสองพยางค์)</h2><p class="muted small">แถว = วรรณยุกต์พยางค์แรก · คอลัมน์ = พยางค์ที่สอง กดเพื่อฟัง ฝึกพูดตามให้ครบ 16 ช่อง</p>
        <div class="card" style="overflow-x:auto"><table class="pairs"><tr><th></th>${[1, 2, 3, 4].map(n => `<th>… + เสียง ${n}</th>`).join('')}</tr>
        ${[1, 2, 3, 4].map(a => `<tr><th>เสียง ${a} + …</th>${[1, 2, 3, 4].map(b => { const p = PY.pairs.find(x => x[3] === a && x[4] === b); return `<td><button type="button" data-say="${esc(p[0])}"><span class="zh">${esc(p[0])}</span><span class="py">${esc(p[1])}</span></button></td>`; }).join('')}</tr>`).join('')}</table></div>`;
    } else if (tab === 'rules') {
      const sy = (zh, py, th, note) => `<li>${playBtn(zh)}<span class="t"><span class="zh">${esc(zh)}</span><span class="py">${esc(py)}</span><span class="th">${esc(th)}${note ? ' · ' + esc(note) : ''}</span></span></li>`;
      body = `
      <div class="card gcard"><h3>1) เสียง 3 สองตัวติดกัน → ตัวแรกเป็นเสียง 2</h3><p>เมื่อเสียงที่ 3 สองพยางค์มาติดกัน พยางค์แรกอ่านเป็นเสียงที่ 2 แต่เวลาเขียนพินอินยังเขียนตามเดิม</p><ul class="ex-list">${sy('你好', 'nǐ hǎo → ní hǎo', 'สวัสดี')}${sy('水果', 'shuǐguǒ → shuíguǒ', 'ผลไม้')}${sy('很好', 'hěn hǎo → hén hǎo', 'ดีมาก')}</ul></div>
      <div class="card gcard"><h3>2) 不 bù: ก่อนเสียง 4 อ่านเป็น bú</h3><ul class="ex-list">${sy('不是', 'bú shì', 'ไม่ใช่', 'ก่อนเสียง 4 → bú')}${sy('不客气', 'bú kèqi', 'ไม่เป็นไร', 'ก่อนเสียง 4 → bú')}${sy('不好', 'bù hǎo', 'ไม่ดี', 'ก่อนเสียง 3 → bù ตามเดิม')}${sy('不来', 'bù lái', 'ไม่มา', 'ก่อนเสียง 2 → bù ตามเดิม')}${sy('不吃', 'bù chī', 'ไม่กิน', 'ก่อนเสียง 1 → bù ตามเดิม')}</ul></div>
      <div class="card gcard"><h3>3) 一 yī: เปลี่ยนเสียงตามพยางค์ที่ตามมา</h3><ul><li>อ่านเลข / ลำดับ / อยู่ท้ายคำ → <b>yī</b></li><li>ก่อนเสียง 4 → <b>yí</b></li><li>ก่อนเสียง 1, 2, 3 → <b>yì</b></li></ul><ul class="ex-list">${sy('一二三', 'yī èr sān', 'หนึ่ง สอง สาม', 'อ่านเป็นเลข → yī')}${sy('一个', 'yí gè', 'หนึ่งอัน', 'ก่อนเสียง 4 → yí')}${sy('一年', 'yì nián', 'หนึ่งปี', 'ก่อนเสียง 2 → yì')}${sy('一本', 'yì běn', 'หนึ่งเล่ม', 'ก่อนเสียง 3 → yì')}${sy('一点儿', 'yìdiǎnr', 'นิดหน่อย', 'ก่อนเสียง 3 → yì')}</ul></div>
      <div class="card gcard"><h3>4) เสียงเบา (轻声)</h3><p>พยางค์ท้ายของบางคำอ่านสั้นและเบา ไม่ใส่เครื่องหมาย ต้องจำไปพร้อมคำ เสียงเบาเปลี่ยนความหมายได้</p><ul class="ex-list">${sy('妈妈', 'māma', 'แม่')}${sy('谢谢', 'xièxie', 'ขอบคุณ')}${sy('东西', 'dōngxi', 'สิ่งของ', 'ถ้าเป็น dōngxī = ตะวันออก–ตะวันตก')}</ul></div>
      <div class="card gcard"><h3>5) เครื่องหมายและการสะกด</h3><ul><li>เครื่องหมาย ’ คั่นพยางค์ที่กำกวม เช่น <b>nǚ’ér</b> (ลูกสาว) <b>shí’èr</b> (สิบสอง)</li><li><b>y / w</b> ใช้แทน i / u ที่ต้นพยางค์: yī (ไม่ใช่ i), wǒ (ไม่ใช่ uo)</li><li><b>ü</b> หลัง n/l ต้องเขียนจุดสองจุด: 女 nǚ, 绿 lǜ</li></ul></div>`;
    } else {
      body = toneQuizShell();
    }
    $('#app').innerHTML = `<div class="crumb"><a href="#/">หน้าแรก</a> › บทที่ 0</div>
      <div class="lesson-head"><span class="emoji">🔤</span><div><div class="lh-zh zh">拼音 · 声调</div><h1 style="margin:0">บทที่ 0: พินอินและวรรณยุกต์</h1></div></div>
      <div class="tabs">${PINYIN_TABS.map(t => `<a class="tab ${t[0] === tab ? 'active' : ''}" href="#/pinyin/${t[0]}">${t[1]}</a>`).join('')}</div>${body}
      <div class="lesson-nav"><span></span><a class="btn primary" href="#/lesson/1/vocab">ไปบทที่ 1 →</a></div>`;
  }
  function toneQuizShell() {
    return `<div class="card"><h2>ฟังแล้วเลือกวรรณยุกต์</h2><p class="muted">ฟังเสียงแล้วตอบว่าเป็นเสียงที่เท่าไร 10 ข้อ ลองหลับตาฟังแล้วตอบ ${Store.d.tone.best ? `(คะแนนสูงสุดของคุณ: ${Store.d.tone.best}/10)` : ''}</p>
      ${Voice.ok === false ? '<p class="warn">เบราว์เซอร์นี้ไม่มีเสียงภาษาจีน ข้อนี้อาจใช้งานไม่ได้</p>' : ''}<div id="toneMount"><button class="btn primary" type="button" data-act="tone-start">เริ่มฝึก</button></div></div>`;
  }
  function runToneQuiz() {
    const mount = $('#toneMount'); const items = sample(PY.toneQuiz, 10); let i = 0, score = 0;
    const marks = ['ˉ', 'ˊ', 'ˇ', 'ˋ'];
    const names = ['เสียง 1 (สูงราบ)', 'เสียง 2 (ขึ้น)', 'เสียง 3 (ต่ำ-โค้ง)', 'เสียง 4 (ตก)'];
    const show = () => {
      const it = items[i];
      mount.innerHTML = `<div class="q-head"><span class="muted">ข้อ ${i + 1} / 10</span><span class="pill">คะแนน ${score}</span></div><div class="bar"><i style="width:${i * 10}%"></i></div><div class="q-prompt">${playBtn(it[0], 'lg')}<div><button class="btn sm" type="button" data-say="${esc(it[0])}">🔊 ฟังอีกครั้ง</button></div></div><div class="opts">${names.map((n, k) => `<button class="opt" type="button" data-k="${k + 1}"><b style="font-size:1.4rem" class="zh">${marks[k]}</b><br>${n}</button>`).join('')}</div><div id="tfb"></div>`;
      setTimeout(() => Voice.speak(it[0]), 200);
      $$('.opt', mount).forEach(b => b.addEventListener('click', () => {
        const k = +b.dataset.k; const ok = k === it[1]; if (ok) score++;
        $$('.opt', mount).forEach(o => { o.disabled = true; if (+o.dataset.k === it[1]) o.classList.add('right'); else if (o === b) o.classList.add('wrong'); });
        $('.pill', mount).textContent = 'คะแนน ' + score;
        $('#tfb', mount).innerHTML = `<div class="feedback ${ok ? 'ok' : 'no'}"><b>${ok ? '✅ ถูก' : '❌ คำตอบคือ'}</b> <span class="zh" style="font-size:1.3rem">${esc(it[0])}</span> <span style="color:var(--red)">${esc(it[2])}</span> (${names[it[1] - 1]})</div><div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn primary" type="button" id="tn">${i + 1 >= 10 ? 'ดูผล' : 'ข้อต่อไป →'}</button></div>`;
        $('#tn', mount).addEventListener('click', () => { i++; if (i >= 10) done(); else show(); });
      }));
    };
    const done = () => {
      if (score > Store.d.tone.best) { Store.d.tone.best = score; Store.save(); }
      mount.innerHTML = `<div class="score-big ${score >= 8 ? 'pass' : 'fail'}">${score} / 10</div><p style="text-align:center">${score >= 8 ? 'เยี่ยม! หูแยกวรรณยุกต์ได้ดีแล้ว' : 'ลองกลับไปฟังตัวอย่างในแท็บ "วรรณยุกต์" แล้วฝึกอีกรอบ'}</p><div class="row" style="justify-content:center"><button class="btn primary" type="button" data-act="tone-start">ฝึกอีกรอบ</button><a class="btn" href="#/lesson/1/vocab">ไปบทที่ 1 →</a></div>`;
    };
    show();
  }

  /* ───────────── หน้าบทเรียน ───────────── */
  const LESSON_TABS = [['vocab', 'คำศัพท์'], ['grammar', 'ไวยากรณ์'], ['dialogue', 'บทสนทนา'], ['practice', 'แบบฝึกหัด']];
  function viewLesson(no, tab) {
    const l = LESSONS[no - 1];
    if (!l) return viewHome();
    if (!LESSON_TABS.some(t => t[0] === tab)) tab = 'vocab';
    let body = '';
    if (tab === 'vocab') {
      const added = SRS.add(l.words);
      updateBadge();
      body = `<div class="tip"><b>เป้าหมายบทนี้:</b> ${esc(l.goal)}</div>
        <p class="small muted" style="margin-top:10px">กด 🔊 ฟังเสียง พูดตามดังๆ ทุกคำ ${added ? `· เพิ่ม <b>${added}</b> คำเข้าชุดทบทวนแล้ว` : '· คำศัพท์บทนี้อยู่ในชุดทบทวนแล้ว'}</p>
        <div class="row" style="margin-bottom:12px"><button class="btn sm" type="button" data-act="play-words">🔊 ฟังทุกคำต่อเนื่อง</button></div>
        <div class="grid cols-2">${l.words.map(w => `<div class="card vcard"><div class="hz">${esc(w.zh)}</div><div><div class="py">${esc(w.py)}</div><div class="th">${esc(w.th)}</div></div>${playBtn(speakText(w))}<div class="exwrap">${playBtn(w.ez)}<div><div class="zh">${esc(w.ez)}</div><div class="py">${esc(w.ep)}</div><div class="th">${esc(w.et)}</div></div></div></div>`).join('')}</div>
        <h3 style="margin-top:22px">คำเสริม (ไม่ต้องจำตอนนี้ แต่ควรรู้ไว้)</h3>
        <div class="extras">${l.extras.map(e => `<button class="chip" type="button" data-say="${esc(e.zh)}"><span class="zh">${esc(e.zh)}</span><span class="py">${esc(e.py)}</span><span class="muted small">${esc(e.th)}</span></button>`).join('')}</div>`;
    } else if (tab === 'grammar') {
      body = l.grammar.map(g => `<div class="card gcard"><h3>${esc(g.title)}</h3>${g.html}<ul class="ex-list">${g.examples.map(exItem).join('')}</ul></div>`).join('');
    } else if (tab === 'dialogue') {
      body = l.dialogues.map((dl, di) => `<div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${esc(dl.title)}</h3><button class="btn sm" type="button" data-act="play-dlg" data-l="${no}" data-d="${di}">🔊 ฟังทั้งบท</button></div><div class="dlg" style="margin-top:14px">${dl.lines.map(ln => `<div class="bub ${ln.who}"><span class="who">${ln.who}</span><div class="bd"><div class="bd-row"><span class="zh">${esc(ln.zh)}</span>${playBtn(ln.zh)}</div><div class="py">${esc(ln.py)}</div><div class="th">${esc(ln.th)}</div></div></div>`).join('')}</div></div>`).join('')
        + `<div class="tip">💡 <b>รู้ไว้ไม่เสียหลาย:</b> ${esc(l.tip)}</div>`;
    } else {
      const p = Store.d.lessons[no] || {};
      body = `<div class="card"><h2>แบบฝึกหัดบทที่ ${no}</h2><p class="muted">ผสมหลายแบบ: เลือกความหมาย · เลือกคำจีน · ฟังแล้วเลือก · เรียงประโยค (ทบทวนบทก่อนหน้าด้วย) ต้องได้ ≥ 80% จึงถือว่าจบบท${p.best != null ? ` · ทำได้สูงสุด <b>${Math.round(p.best * 100)}%</b>` : ''}</p><div class="small muted">ลัด: กดเลข 1–4 เลือกคำตอบ · Enter ไปข้อต่อไป</div></div><div id="quizMount"><button class="btn primary" type="button" data-act="quiz-start" data-l="${no}">เริ่มทำแบบฝึกหัด</button></div>`;
    }
    const prev = LESSONS[no - 2], nxt = LESSONS[no];
    const p = Store.d.lessons[no] || {};
    $('#app').innerHTML = `<div class="crumb"><a href="#/">หน้าแรก</a> › บทที่ ${no}</div>
      <div class="lesson-head"><span class="emoji">${l.emoji}</span><div><div class="lh-zh zh">${esc(l.zh)}</div><h1 style="margin:0">บทที่ ${no}: ${esc(l.title)} ${p.done ? '<span class="pill ok">จบแล้ว ✓</span>' : ''}</h1></div></div>
      <div class="tabs">${LESSON_TABS.map(t => `<a class="tab ${t[0] === tab ? 'active' : ''}" href="#/lesson/${no}/${t[0]}">${t[1]}</a>`).join('')}</div>
      ${tab !== 'practice' ? `<div style="margin-bottom:14px">${settingsBar()}</div>` : ''}${body}
      <div class="lesson-nav">${prev ? `<a class="btn" href="#/lesson/${prev.no}/vocab">← บทที่ ${prev.no}</a>` : `<a class="btn" href="#/pinyin/overview">← บทที่ 0</a>`}${nxt ? `<a class="btn ${p.done ? 'primary' : ''}" href="#/lesson/${nxt.no}/vocab">บทที่ ${nxt.no} →</a>` : '<a class="btn primary" href="#/test">ข้อสอบรวม →</a>'}</div>`;
  }
  function startLessonQuiz(no) {
    const mount = $('#quizMount');
    const next = LESSONS[no];
    const qs = buildLessonQuiz(no);
    runQuiz(mount, qs, {
      pass: PASS, showPinyin: true,
      passMsg: 'ผ่านแล้ว! จบบทที่ ' + no + ' 🎉', failMsg: 'ยังไม่ถึง 80% ลองทบทวนคำศัพท์/บทสนทนาแล้วทำอีกครั้ง',
      onFinish(res) {
        const prevRec = Store.d.lessons[no] || {};
        Store.d.lessons[no] = { best: Math.max(prevRec.best || 0, res.score / res.total), done: prevRec.done || res.pass };
        res.wrongWords.forEach(z => SRS.miss(z));
        SRS.add(LESSONS[no - 1].words);
        Store.save();
      },
      actions: `<button class="btn" type="button" data-act="quiz-start" data-l="${no}">ทำอีกครั้ง</button><a class="btn" href="#/lesson/${no}/vocab">กลับไปดูคำศัพท์</a>${next ? `<a class="btn primary" href="#/lesson/${next.no}/vocab">บทที่ ${next.no} →</a>` : '<a class="btn primary" href="#/test">ข้อสอบรวม →</a>'}`
    });
  }

  /* ───────────── ทบทวนคำศัพท์ (Flashcard) ───────────── */
  const Review = { queue: [], seen: new Set(), flipped: false, handler: null };
  function viewReview() {
    const deck = SRS.keys().length; const due = SRS.due();
    if (!deck) {
      $('#app').innerHTML = `<h1>ทบทวนคำศัพท์</h1><div class="card empty"><p>ยังไม่มีคำในชุดทบทวน</p><p class="muted">เปิดหน้า "คำศัพท์" ของบทใดก็ได้ คำจะถูกเพิ่มให้อัตโนมัติ</p><a class="btn primary" href="#/lesson/1/vocab">ไปบทที่ 1 →</a></div>`;
      return;
    }
    if (!due.length) {
      $('#app').innerHTML = `<h1>ทบทวนคำศัพท์</h1><div class="card empty"><p style="font-size:1.4rem">🎉 วันนี้ไม่มีคำที่ถึงเวลาทบทวนแล้ว</p><p class="muted">ในชุดทบทวนมี ${deck} คำ กลับมาใหม่พรุ่งนี้ หรือจะทบทวนล่วงหน้าก็ได้</p><button class="btn primary" type="button" data-act="review-extra">ทบทวนเพิ่ม 10 คำ (สุ่ม)</button></div>`;
      return;
    }
    startReview(due.slice(0, 30));
  }
  function startReview(list) { Review.queue = list.slice(); Review.seen = new Set(); Review.flipped = false; drawCard(); }
  function stopReviewKeys() { if (Review.handler) document.removeEventListener('keydown', Review.handler); Review.handler = null; }
  function drawCard() {
    stopReviewKeys(); State.cleanup = stopReviewKeys;
    if (!Review.queue.length) {
      $('#app').innerHTML = `<h1>ทบทวนคำศัพท์</h1><div class="card empty"><p style="font-size:1.4rem">✅ จบรอบนี้แล้ว (ทบทวน ${Review.seen.size} คำ)</p>${SRS.due().length ? '<button class="btn primary" type="button" data-act="review-more">ทบทวนต่ออีกรอบ</button>' : '<p class="muted">คำที่ตอบได้จะกลับมาให้ทบทวนตามเวลาที่เหมาะสม</p>'} <a class="btn" href="#/">กลับหน้าแรก</a></div>`;
      updateBadge(); return;
    }
    const zh = Review.queue[0]; const w = BYZH.get(zh);
    const back = Review.flipped;
    $('#app').innerHTML = `<div class="q-head"><h1 style="margin:0">ทบทวนคำศัพท์</h1><span class="pill">เหลือ ${Review.queue.length} ใบ</span></div>
      <div class="card flash" id="flash" role="button" tabindex="0">
        <div class="big">${esc(w.zh)}</div>
        ${back ? `<div style="color:var(--red);font-size:1.4rem;font-weight:600">${esc(w.py)}</div><div style="font-size:1.25rem">${esc(w.th)}</div><div class="small muted" style="border-top:1px dashed var(--line);padding-top:10px"><span class="zh" style="font-size:1.2rem;color:var(--ink)">${esc(w.ez)}</span><br>${esc(w.ep)}<br>${esc(w.et)}</div>` : '<div class="muted">นึกคำอ่านและความหมาย แล้วแตะเพื่อดูคำตอบ</div>'}
        <div>${playBtn(speakText(w))}</div>
      </div>
      ${back ? `<div class="grade"><button class="btn again" type="button" data-g="0">ยังจำไม่ได้<br><small>(1)</small></button><button class="btn hard" type="button" data-g="1">พอจำได้<br><small>(2)</small></button><button class="btn good" type="button" data-g="2">จำได้แม่น<br><small>(3)</small></button></div>` : '<p class="small muted" style="text-align:center">ลัด: Space = พลิกการ์ด · 1/2/3 = ให้คะแนน</p>'}`;
    const flip = () => { Review.flipped = true; drawCard(); };
    const grade = g => {
      SRS.grade(zh, g); Review.seen.add(zh); Review.queue.shift(); if (g === 0) Review.queue.push(zh);
      Review.flipped = false; updateBadge(); drawCard();
    };
    if (!back) {
      $('#flash').addEventListener('click', e => { if (!e.target.closest('[data-say]')) flip(); });
      Review.handler = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); } };
      setTimeout(() => Voice.speak(speakText(w)), 150);
    } else {
      $$('.grade [data-g]').forEach(b => b.addEventListener('click', () => grade(+b.dataset.g)));
      Review.handler = e => { if (['1', '2', '3'].includes(e.key)) grade(+e.key - 1); };
    }
    document.addEventListener('keydown', Review.handler);
  }

  /* ───────────── ข้อสอบรวม ───────────── */
  function viewTest() {
    const t = Store.d.test;
    $('#app').innerHTML = `<h1>ข้อสอบรวม HSK 1</h1>
      <div class="card"><p>40 ข้อ สุ่มจากคำศัพท์และประโยคทุกบท: เลือกความหมาย · เลือกคำจีน · ฟังแล้วเลือก · เรียงประโยค ผ่านเมื่อได้ ≥ 80% (ในข้อสอบนี้ <b>ไม่แสดงพินอิน</b> ให้)</p>
      <p class="muted">ทำแล้ว ${t.tries} ครั้ง · คะแนนสูงสุด ${t.best ? Math.round(t.best * 100) + '%' : '—'}</p>
      ${progressOf() < LESSONS.length ? `<p class="note">คุณเรียนจบ ${progressOf()} จาก ${LESSONS.length} บท ถ้ายังไม่จบทุกบทอาจทำได้ไม่เต็มที่ แต่ลองดูได้เลย</p>` : ''}
      <p class="small muted">หมายเหตุ: ข้อสอบนี้เป็นแบบฝึกของคอร์ส ไม่ใช่ข้อสอบ HSK จริง ก่อนสอบจริงควรลองข้อสอบเก่าจากผู้จัดสอบด้วย</p></div>
      <div id="testMount"><button class="btn primary" type="button" data-act="test-start">เริ่มทำข้อสอบ</button></div>`;
  }
  function startTest() {
    runQuiz($('#testMount'), buildFinalTest(), {
      pass: PASS, showPinyin: false,
      passMsg: '🎉 ผ่าน! คุณมีพื้นฐานภาษาจีนระดับ HSK 1 ที่แน่นแล้ว', failMsg: 'ยังไม่ถึง 80% ไม่เป็นไร ทบทวนคำที่ผิดแล้วลองใหม่',
      onFinish(res) { Store.d.test.tries++; Store.d.test.best = Math.max(Store.d.test.best, res.score / res.total); res.wrongWords.forEach(z => SRS.miss(z)); Store.save(); },
      actions: '<button class="btn primary" type="button" data-act="test-start">ทำอีกครั้ง</button><a class="btn" href="#/review">ไปทบทวนคำที่ผิด</a>'
    });
  }

  /* ───────────── รายการคำศัพท์ทั้งหมด ───────────── */
  function viewWords() {
    $('#app').innerHTML = `<h1>คำศัพท์ทั้งหมด (${WORDS.length} คำ)</h1><input class="search" id="q" type="search" placeholder="ค้นหา: 你 / ni / สวัสดี" aria-label="ค้นหาคำศัพท์"><div id="wlist"></div>`;
    const draw = () => {
      const q = strip($('#q').value.trim());
      let html = '';
      LESSONS.forEach(l => {
        const rows = l.words.filter(w => !q || w.zh.includes(q) || strip(w.py).includes(q) || w.th.toLowerCase().includes(q));
        if (!rows.length) return;
        html += `<h3 style="margin-top:18px"><a href="#/lesson/${l.no}/vocab" style="text-decoration:none">บทที่ ${l.no} · ${esc(l.title)}</a></h3>` + rows.map(w => `<div class="wrow"><span class="zh">${esc(w.zh)}</span><span class="py">${esc(w.py)}</span><span class="th">${esc(w.th)}</span>${playBtn(speakText(w))}</div>`).join('');
      });
      $('#wlist').innerHTML = html || '<div class="empty">ไม่พบคำที่ค้นหา</div>';
    };
    $('#q').addEventListener('input', draw); draw();
  }

  /* ───────────── ตัวจัดการเหตุการณ์ ───────────── */
  function handleAct(el) {
    const a = el.dataset.act;
    if (a === 'quiz-start') startLessonQuiz(+el.dataset.l);
    else if (a === 'test-start') startTest();
    else if (a === 'tone-start') runToneQuiz();
    else if (a === 'play-words') { const no = +location.hash.split('/')[2]; Voice.queue(LESSONS[no - 1].words.map(speakText)); }
    else if (a === 'play-dlg') Voice.queue(LESSONS[+el.dataset.l - 1].dialogues[+el.dataset.d].lines.map(x => x.zh));
    else if (a === 'review-extra') startReview(sample(SRS.keys(), 10));
    else if (a === 'review-more') { const d = SRS.due(); startReview(d.slice(0, 30)); }
    else if (a === 'reset') { if (confirm('ล้างความคืบหน้าและชุดทบทวนทั้งหมดใช่ไหม?')) { Store.reset(); applySettings(); updateBadge(); route(); } }
  }
  document.addEventListener('click', e => {
    const say = e.target.closest('[data-say]');
    if (say) { Voice.speak(say.dataset.say, say.classList.contains('icon-btn') ? say : null); return; }
    const act = e.target.closest('[data-act]');
    if (act) { handleAct(act); return; }
    const hid = e.target.closest('.py,.pyc,.th,.thc');
    if (hid && ((hid.matches('.py,.pyc') && document.body.classList.contains('hide-py')) || (hid.matches('.th,.thc') && document.body.classList.contains('hide-th')))) hid.classList.toggle('reveal');
  });
  document.addEventListener('change', e => {
    const k = e.target.dataset && e.target.dataset.set; if (!k) return;
    Store.d.s[k] = e.target.checked; Store.save(); applySettings();
    $$('[data-set="' + k + '"]').forEach(c => { c.checked = e.target.checked; });
  });

  /* ───────────── เราเตอร์ ───────────── */
  function route() {
    if (State.cleanup) { State.cleanup(); State.cleanup = null; }
    stopReviewKeys(); Voice.stop();
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    const [a, b, c] = parts; let nav = 'home';
    if (!a) viewHome();
    else if (a === 'pinyin') { nav = 'pinyin'; viewPinyin(b); }
    else if (a === 'lesson' && LESSONS[+b - 1]) viewLesson(+b, c || 'vocab');
    else if (a === 'words') { nav = 'words'; viewWords(); }
    else if (a === 'review') { nav = 'review'; viewReview(); }
    else if (a === 'test') { nav = 'test'; viewTest(); }
    else viewHome();
    $$('.nav a').forEach(x => x.classList.toggle('active', x.dataset.nav === nav));
    updateBadge();
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  window.__chineas = { WORDS, SENTENCES, tokenize }; // ใช้ตอนดีบัก/ทดสอบอัตโนมัติ
  applySettings(); Voice.init(); route();
})();
