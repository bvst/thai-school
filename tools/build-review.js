/* Builds review.html: every word, letter and sentence in the app on one page, for a teacher to check. */
const fs = require('fs');
const path = require('path');
const D = require('../js/data.js');
const Q = require('../js/questions.js');
const Y = require('../js/symbols.js');
const AUDIO = require('../js/audio.js');
const DN = require('../js/dance.js');

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let n = 0;
// say: [[language, text], ...] adds a play button for each recorded voice clip.
const play = say => (say || []).filter(([l, t]) => AUDIO[l + '|' + t]).map(([l, t]) =>
  `<button type="button" class="play" data-src="${AUDIO[l + '|' + t]}" aria-label="ฟังเสียง ${esc(t)}">${Y.svg('speaker')}<span>${l === 'th' ? 'ไทย' : 'EN'}</span></button>`).join('');
const row = (label, html, say) =>
  `<li><label><input type="checkbox" id="i${++n}" data-label="${esc(label)}"><span class="item">${html}</span><span class="flag">แก้ไข</span></label>${play(say)}</li>`;
const fill = s => s[0].replace('___', s[1]);
const section = (id, th, en, note, rows) =>
  `<section id="${id}"><h2>${th} <small>${en} · ${rows.length}</small></h2><p class="note">${note}</p><ul>${rows.join('')}</ul></section>`;
const blank = (s, w) => esc(s).replace('___', `<b class="ans">${esc(w)}</b>`);

const sections = [
  section('letters', 'พยัญชนะ', 'Consonants', 'ตัวอักษรและคำเรียก', D.CONSONANTS.map(c =>
    row(`${c[0]} ${c[1]}`, `<b class="big">${c[0]}</b> ${esc(c[1])}`, [['th', D.CONSONANT_SOUNDS[c[0]] + ' ' + c[1]]]))),
  section('words', 'คำกับภาพ', 'Picture words', 'ภาพ คำไทย คำอังกฤษ และเสียงต้องตรงกัน ระดับ 1 คือคำง่าย', D.WORDS.map(w =>
    row(`${w.th} / ${w.en}`, `<span class="pic">${Y.svg(w.id)}</span> <b>${esc(w.th)}</b> <span lang="en">${esc(w.en)}</span> <i>ระดับ ${w.g}</i>`, [['th', w.th], ['en', w.en]]))),
  section('colors', 'สี', 'Colours', 'สี คำไทย และคำอังกฤษ', D.COLORS.map(c =>
    row(`${c.th} / ${c.en}`, `<span class="sw" style="background:${c.color}"></span> <b>${esc(c.th)}</b> <span lang="en">${esc(c.en)}</span>`, [['en', c.en]]))),
  section('spelling', 'คำที่เขียนถูก', 'Spelling pairs', 'คำแรกต้องเป็นคำที่ถูก คำที่ขีดฆ่าคือคำที่ผิด', D.SPELLING.map(p =>
    row(`${p[0]} (ผิด: ${p[1]})`, `<b class="ans">${esc(p[0])}</b> <s>${esc(p[1])}</s>`, [['th', p[0]]]))),
  section('thai-sentences', 'เติมคำ ภาษาไทย', 'Thai sentences', 'คำตอบที่ถูกอยู่ในประโยค ตัวเลือกที่ผิดอยู่ด้านล่าง ต้องผิดจริงทุกคำ', D.TH_SENTENCES.map(s =>
    row(s[0].replace('___', s[1]), `${blank(s[0], s[1])}<span class="wrong">${s.slice(2).map(esc).join(' · ')}</span>`, [['th', fill(s)]]))),
  section('english-sentences', 'เติมคำ ภาษาอังกฤษ', 'English sentences', 'The right word is in the sentence. The words below it must all be wrong.', D.EN_SENTENCES.map(s =>
    row(s[0].replace('___', s[1]), `<span lang="en">${blank(s[0], s[1])}</span><span class="wrong" lang="en">${s.slice(2).map(esc).join(' · ')}</span>`, [['en', fill(s)]]))),
  section('letters-en', 'ตัวอักษรอังกฤษ', 'English letters', 'ฟังเสียงชื่อตัวอักษร', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l =>
    row(`letter ${l}`, `<b class="big" lang="en">${l}</b>`, [['en', l]]))),
  section('numbers-en', 'ตัวเลขอังกฤษ', 'English numbers', 'ฟังเสียงตัวเลข 1 ถึง 20 และจำนวนเต็มสิบ', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 30, 40, 50, 60, 70, 80, 90, 100].map(x =>
    row(`number ${x}`, `<b>${x}</b> <span lang="en">${Q.numWord(x)}</span>`, [['en', Q.numWord(x)]]))),
  section('dance', 'คำในเกมเต้น', 'Dance words', 'ท่าเต้นและคำสั่ง คำไทยและคำอังกฤษต้องหมายถึงท่าเดียวกัน', DN.MOVES.concat(DN.POSES, Object.keys(DN.LINES).map(k => DN.LINES[k])).map(w =>
    row(`${w.th} / ${w.en}`, `<b>${esc(w.th)}</b> <span lang="en">${esc(w.en)}</span>`, [['th', w.th], ['en', w.en]]))),
  section('numbers-th', 'ตัวเลขไทยในเกมเต้น', 'Thai numbers for counting', 'ฟังเสียงนับเลขและชื่อสูตรคูณ', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 20, 21, 25, 36, 49, 64, 81, 100].map(x =>
    row(`เลข ${x}`, `<b>${x}</b> ${DN.thNumWord(x)}`, [['th', DN.thNumWord(x)]])).concat([2, 3, 4, 5, 6, 7, 8, 9, 10].map(k =>
    row(`สูตรคูณแม่ ${k}`, `<b>แม่ ${k}</b> สูตรคูณแม่${DN.thNumWord(k)} <span lang="en">The ${Q.numWord(k)} times table</span>`, [['th', 'สูตรคูณแม่' + DN.thNumWord(k)], ['en', 'The ' + Q.numWord(k) + ' times table']])))),
  section('symbols', 'ภาพอื่น ๆ ในแอป', 'Other pictures', 'ภาพที่ใช้ในปุ่มและหน้าจอ', ['star', 'star-off', 'speaker', 'speaker-off', 'maths', 'check', 'coin', 'bubble', 'teacher', 'add', 'replay', 'download', 'close', 'music', 'dancer', 'snow', 'pause', 'play', 'fullscreen'].map(id =>
    row(`picture ${id}`, `<span class="pic">${Y.svg(id)}</span> <span lang="en">${id}</span>`)))
];

const html = `<!DOCTYPE html>
<html lang="th">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Rian Sanuk content check</title>
<meta name="claude:search" content="A checklist of every Thai letter, picture word, colour, spelling pair and fill-in sentence used in the Rian Sanuk primary school learning app. A reviewer reads each item, listens to its recorded voice, ticks the ones that need fixing, and copies the ticked list. Plain single-column list in Thai and English, made for a phone.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Sarabun:wght@400;700&display=swap">
<style>
/* layout: one narrow column of checklist rows, sticky summary bar at the bottom */
:root { --bg:#f4f6f3; --card:#ffffff; --ink:#1d2a24; --muted:#5d6b64; --line:#d5dcd7; --accent:#0b7285; --good:#2b8a3e; --bad:#c92a2a; --flag:#fff0f0; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --bg:#151b18; --card:#1f2723; --ink:#e8eeea; --muted:#9fada6; --line:#35403a; --accent:#66d9e8; --good:#8ce99a; --bad:#ffa8a8; --flag:#3a2224; color-scheme: dark; } }
:root[data-theme="dark"] { --bg:#151b18; --card:#1f2723; --ink:#e8eeea; --muted:#9fada6; --line:#35403a; --accent:#66d9e8; --good:#8ce99a; --bad:#ffa8a8; --flag:#3a2224; color-scheme: dark; }
* { box-sizing: border-box; }
body { margin:0; background:var(--bg); color:var(--ink); font:17px/1.65 Sarabun, "Noto Sans Thai", Tahoma, system-ui, sans-serif; }
main { max-width:640px; margin:0 auto; padding:16px 16px 120px; }
h1 { font-size:1.5rem; line-height:1.3; margin:.4rem 0; text-wrap:balance; }
h2 { font-size:1.15rem; margin:1.6rem 0 .1rem; }
h2 small { font-weight:400; color:var(--muted); font-size:.85rem; }
.note, .lead { color:var(--muted); margin:.1rem 0 .6rem; font-size:.95rem; }
nav { display:flex; flex-wrap:wrap; gap:8px; margin:.8rem 0; }
nav a { color:var(--accent); background:var(--card); border:1px solid var(--line); border-radius:999px; padding:4px 12px; text-decoration:none; font-size:.9rem; }
ul { list-style:none; margin:0; padding:0; background:var(--card); border:1px solid var(--line); border-radius:12px; overflow:hidden; }
li { display:flex; align-items:center; gap:6px; padding-right:8px; }
li + li { border-top:1px solid var(--line); }
label { display:flex; align-items:center; gap:12px; padding:10px 12px; cursor:pointer; flex:1; min-width:0; }
.sym { width:1.3em; height:1.3em; vertical-align:-0.3em; }
.pic .sym { width:2.6rem; height:2.6rem; vertical-align:middle; }
.play { display:inline-flex; flex-direction:column; align-items:center; gap:0; padding:4px 8px; min-height:44px; min-width:44px; font-size:.7rem; background:transparent; color:var(--ink); border:1px solid var(--line); }
.play .sym { width:1.5rem; height:1.5rem; }
.play.on { border-color:var(--accent); background:var(--bg); }
input[type=checkbox] { width:22px; height:22px; flex:none; accent-color:var(--bad); }
.item { flex:1; min-width:0; overflow-wrap:anywhere; }
.flag { display:none; color:var(--bad); font-size:.8rem; font-weight:700; }
li:has(input:checked) { background:var(--flag); }
li:has(input:checked) .flag { display:inline; }
.big { font-size:1.5rem; display:inline-block; min-width:1.6em; }
.pic { display:inline-block; margin-right:.3em; }
.sw { display:inline-block; width:1.4em; height:1.4em; border-radius:50%; border:2px solid var(--muted); vertical-align:middle; margin-right:.2em; }
.item i { color:var(--muted); font-style:normal; font-size:.8rem; margin-left:.3em; }
.item [lang=en] { color:var(--accent); margin-left:.3em; }
.ans { color:var(--good); }
s, .wrong { color:var(--bad); }
.wrong { display:block; font-size:.9rem; }
.bar { position:fixed; left:0; right:0; bottom:0; background:var(--card); border-top:1px solid var(--line); padding:10px 16px; display:flex; gap:12px; align-items:center; justify-content:center; }
.bar span { font-variant-numeric:tabular-nums; }
button { font:inherit; font-family:inherit; font-weight:700; color:var(--bg); background:var(--accent); border:0; border-radius:10px; padding:10px 16px; min-height:44px; cursor:pointer; }
button:focus-visible, a:focus-visible, input:focus-visible { outline:3px solid var(--accent); outline-offset:2px; }
textarea { width:100%; min-height:8rem; font:inherit; margin-top:1rem; background:var(--card); color:var(--ink); border:1px solid var(--line); border-radius:10px; padding:8px; }
[hidden] { display:none; }
</style>
</head>
<body>
<main>
<h1>ตรวจเนื้อหา เรียนสนุก</h1>
<p class="lead">รายการนี้คือเนื้อหาทั้งหมดในแอป ${n} รายการ กดรูปลำโพงเพื่อฟังเสียง แตะรายการที่ต้องแก้ไข แล้วกดคัดลอกเพื่อส่งกลับ<br><span lang="en">All ${n} content items in the app, with our own pictures and the recorded voices. Press a speaker to listen. Tick anything that is wrong (picture, word or voice), then copy the list and send it back.</span></p>
<p class="note">โจทย์คณิตศาสตร์และเลขไทย แอปสร้างขึ้นเองและตรวจด้วยชุดทดสอบแล้ว จึงไม่อยู่ในรายการนี้</p>
<nav aria-label="หมวด">
<a href="#letters">พยัญชนะ</a><a href="#words">คำกับภาพ</a><a href="#colors">สี</a><a href="#spelling">คำที่เขียนถูก</a><a href="#thai-sentences">ประโยคไทย</a><a href="#english-sentences">English</a><a href="#letters-en">A–Z</a><a href="#numbers-en">1–100</a><a href="#dance">เต้น</a><a href="#numbers-th">เลขไทย</a><a href="#symbols">ภาพอื่น ๆ</a>
</nav>
${sections.join('\n')}
<textarea id="out" hidden readonly aria-label="รายการที่ต้องแก้ไข"></textarea>
</main>
<div class="bar"><span id="count" role="status">ต้องแก้ไข 0 รายการ</span><button id="copy" type="button">คัดลอกรายการที่ต้องแก้ไข</button></div>
<script>
(function () {
  var KEY = 'rianSanukReview.v1', boxes = [].slice.call(document.querySelectorAll('input[type=checkbox]'));
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  // Ticks are remembered by the item's text, so they survive content being added or reordered.
  boxes.forEach(function (b) { b.checked = !!saved[b.dataset.label]; });
  function flagged() { return boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.dataset.label; }); }
  function update() {
    var f = flagged(), o = {};
    f.forEach(function (l) { o[l] = 1; });
    try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
    document.getElementById('count').textContent = 'ต้องแก้ไข ' + f.length + ' รายการ';
  }
  document.addEventListener('change', update);
  var player = null;
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.play') : null;
    if (!b) return;
    try {
      player = player || new Audio();
      player.src = (window.TS_CLIP_URLS || {})[b.dataset.src] || b.dataset.src;
      var on = document.querySelector('.play.on'); if (on) on.classList.remove('on');
      b.classList.add('on');
      player.onended = function () { b.classList.remove('on'); };
      var pr = player.play(); if (pr && pr.catch) pr.catch(function () { b.classList.remove('on'); });
    } catch (err) { /* no sound on this device */ }
  });
  document.getElementById('copy').addEventListener('click', function () {
    var f = flagged(), btn = this, out = document.getElementById('out');
    var text = f.length ? 'ต้องแก้ไข / Needs fixing:\\n' + f.map(function (l) { return '- ' + l; }).join('\\n') : 'ตรวจแล้ว ไม่มีรายการที่ต้องแก้ไข / Checked, nothing to fix.';
    function done(ok) {
      btn.textContent = ok ? 'คัดลอกแล้ว' : 'คัดลอกจากกล่องด้านล่าง';
      if (!ok) { out.hidden = false; out.value = text; out.focus(); out.select(); out.scrollIntoView(); }
      setTimeout(function () { btn.textContent = 'คัดลอกรายการที่ต้องแก้ไข'; }, 2500);
    }
    try { navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); }); }
    catch (e) { done(false); }
  });
  update();
})();
</script>
</body>
</html>
`.replace('${n}', n);
fs.writeFileSync(path.join(__dirname, '..', 'review.html'), html);
console.log('review.html: ' + n + ' items');
