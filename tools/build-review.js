/* Builds review.html: every word, letter and sentence in the app on one page, for a teacher to check. */
const fs = require('fs');
const path = require('path');
const D = require('../js/data.js');

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let n = 0;
const row = (label, html) =>
  `<li><label><input type="checkbox" id="i${++n}" data-label="${esc(label)}"><span class="item">${html}</span><span class="flag">แก้ไข</span></label></li>`;
const section = (id, th, en, note, rows) =>
  `<section id="${id}"><h2>${th} <small>${en} · ${rows.length}</small></h2><p class="note">${note}</p><ul>${rows.join('')}</ul></section>`;
const blank = (s, w) => esc(s).replace('___', `<b class="ans">${esc(w)}</b>`);

const sections = [
  section('letters', 'พยัญชนะ', 'Consonants', 'ตัวอักษรและคำเรียก', D.CONSONANTS.map(c =>
    row(`${c[0]} ${c[1]}`, `<b class="big">${c[0]}</b> ${esc(c[1])}`))),
  section('words', 'คำกับภาพ', 'Picture words', 'ภาพ คำไทย และคำอังกฤษต้องตรงกัน ระดับ 1 คือคำง่าย', D.WORDS.map(w =>
    row(`${w.th} / ${w.en}`, `<span class="pic">${w.e}</span> <b>${esc(w.th)}</b> <span lang="en">${esc(w.en)}</span> <i>ระดับ ${w.g}</i>`))),
  section('colors', 'สี', 'Colours', 'สี คำไทย และคำอังกฤษ', D.COLORS.map(c =>
    row(`${c.th} / ${c.en}`, `<span class="sw" style="background:${c.color}"></span> <b>${esc(c.th)}</b> <span lang="en">${esc(c.en)}</span>`))),
  section('spelling', 'คำที่เขียนถูก', 'Spelling pairs', 'คำแรกต้องเป็นคำที่ถูก คำที่ขีดฆ่าคือคำที่ผิด', D.SPELLING.map(p =>
    row(`${p[0]} (ผิด: ${p[1]})`, `<b class="ans">${esc(p[0])}</b> <s>${esc(p[1])}</s>`))),
  section('thai-sentences', 'เติมคำ ภาษาไทย', 'Thai sentences', 'คำตอบที่ถูกอยู่ในประโยค ตัวเลือกที่ผิดอยู่ด้านล่าง ต้องผิดจริงทุกคำ', D.TH_SENTENCES.map(s =>
    row(s[0].replace('___', s[1]), `${blank(s[0], s[1])}<span class="wrong">${s.slice(2).map(esc).join(' · ')}</span>`))),
  section('english-sentences', 'เติมคำ ภาษาอังกฤษ', 'English sentences', 'The right word is in the sentence. The words below it must all be wrong.', D.EN_SENTENCES.map(s =>
    row(s[0].replace('___', s[1]), `<span lang="en">${blank(s[0], s[1])}</span><span class="wrong" lang="en">${s.slice(2).map(esc).join(' · ')}</span>`)))
];

const html = `<!DOCTYPE html>
<html lang="th">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Rian Sanuk content check</title>
<meta name="claude:search" content="A checklist of every Thai letter, picture word, colour, spelling pair and fill-in sentence used in the Rian Sanuk primary school learning app. A reviewer reads each item, ticks the ones that need fixing, and copies the ticked list. Plain single-column list in Thai and English, made for a phone.">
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
li + li { border-top:1px solid var(--line); }
label { display:flex; align-items:center; gap:12px; padding:10px 12px; cursor:pointer; }
input[type=checkbox] { width:22px; height:22px; flex:none; accent-color:var(--bad); }
.item { flex:1; min-width:0; overflow-wrap:anywhere; }
.flag { display:none; color:var(--bad); font-size:.8rem; font-weight:700; }
li:has(input:checked) { background:var(--flag); }
li:has(input:checked) .flag { display:inline; }
.big { font-size:1.5rem; display:inline-block; min-width:1.6em; }
.pic { font-size:1.6rem; display:inline-block; min-width:1.5em; }
.sw { display:inline-block; width:1.4em; height:1.4em; border-radius:50%; border:2px solid var(--muted); vertical-align:middle; margin-right:.2em; }
.item i { color:var(--muted); font-style:normal; font-size:.8rem; margin-left:.3em; }
.item [lang=en] { color:var(--accent); margin-left:.3em; }
.ans { color:var(--good); }
s, .wrong { color:var(--bad); }
.wrong { display:block; font-size:.9rem; }
.bar { position:fixed; left:0; right:0; bottom:0; background:var(--card); border-top:1px solid var(--line); padding:10px 16px; display:flex; gap:12px; align-items:center; justify-content:center; }
.bar span { font-variant-numeric:tabular-nums; }
button { font:inherit; font-weight:700; color:var(--bg); background:var(--accent); border:0; border-radius:10px; padding:10px 16px; min-height:44px; cursor:pointer; }
button:focus-visible, a:focus-visible, input:focus-visible { outline:3px solid var(--accent); outline-offset:2px; }
textarea { width:100%; min-height:8rem; font:inherit; margin-top:1rem; background:var(--card); color:var(--ink); border:1px solid var(--line); border-radius:10px; padding:8px; }
[hidden] { display:none; }
</style>
</head>
<body>
<main>
<h1>ตรวจเนื้อหา เรียนสนุก</h1>
<p class="lead">รายการนี้คือเนื้อหาทั้งหมดในแอป ${n} รายการ แตะรายการที่ต้องแก้ไข แล้วกดคัดลอกเพื่อส่งกลับ<br><span lang="en">All ${n} content items in the app. Tick anything that is wrong, then copy the list and send it back.</span></p>
<p class="note">โจทย์คณิตศาสตร์ เลขไทย และตัวเลขภาษาอังกฤษ แอปสร้างขึ้นเองและตรวจด้วยชุดทดสอบแล้ว จึงไม่อยู่ในรายการนี้</p>
<nav aria-label="หมวด">
<a href="#letters">พยัญชนะ</a><a href="#words">คำกับภาพ</a><a href="#colors">สี</a><a href="#spelling">คำที่เขียนถูก</a><a href="#thai-sentences">ประโยคไทย</a><a href="#english-sentences">English</a>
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
