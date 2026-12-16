/* The quest game: walking, talking to villagers, quests, saving. */
(function () {
  'use strict';
  var W = QG_WORLD, A = QG_ART, Q = QG_QUESTS, SND = QG_SOUND, CLIPS = window.QG_AUDIO || {};
  var TS = A.TS, T = Q.T;
  var KEY = 'rianSanukQuest.v1';
  var $ = function (id) { return document.getElementById(id); };
  var canvas = $('game'), ctx = canvas.getContext('2d');

  // ---------- interface text ----------
  var TEXT = {
    title: 'เจ้าทุยกับงานวัด|Thui and the Temple Fair',
    tagline: 'เดินไปรอบหมู่บ้าน ช่วยชาวบ้านเตรียมงานวัด แล้วเก็บโคมให้ครบ 12 ดวง|Walk around the village, help everyone get ready for the temple fair, and collect all 12 lanterns.',
    pickHero: 'เลือกตัวละคร|Choose your character', girl: 'น้องฟ้า|Fah', boy: 'น้องต้น|Ton',
    pickLevel: 'เลือกระดับ|Choose a level', level1: 'ป.3 – ป.4|Grades 3–4', level2: 'ป.5 – ป.6|Grades 5–6',
    start: 'เริ่มเล่น|Start', cont: 'เล่นต่อ|Continue', newGame: 'เริ่มใหม่|New game',
    sureNew: 'กดอีกครั้งเพื่อลบความคืบหน้า|Press again to erase progress',
    iButton: 'ติดตั้งเกมบนเครื่องนี้|Install the game on this phone',
    iIos: 'ติดตั้งบน iPhone หรือ iPad: เปิดหน้านี้ใน Safari แตะปุ่มแชร์ (สี่เหลี่ยมที่มีลูกศรชี้ขึ้น) แล้วเลือก "เพิ่มไปยังหน้าจอโฮม"|To install on iPhone or iPad: open this page in Safari, tap the Share button (a square with an arrow pointing up), then choose "Add to Home Screen".',
    iManual: 'ติดตั้ง: แตะเมนูของเบราว์เซอร์ (จุดสามจุด) แล้วเลือก "ติดตั้งแอป" หรือ "เพิ่มไปยังหน้าจอหลัก"|To install: tap the browser menu (three dots), then choose "Install app" or "Add to Home screen".',
    toApp: 'ไปที่แอปฝึกทักษะ เรียนสนุก|Go to the Rian Sanuk practice app',
    howTo: 'แตะที่พื้นเพื่อเดิน แตะที่คนเพื่อคุย|Tap the ground to walk. Tap a person to talk.',
    next: 'ต่อไป|Next', right: 'ถูกต้อง!|Correct!', tryAgain: 'ยังไม่ถูก ลองอีกครั้งนะ|Not quite. Try again.',
    listen: 'ฟังอีกครั้ง|Listen again', menu: 'ภารกิจ|Quests', close: 'ปิด|Close', sound: 'เสียง|Sound', music: 'เพลง|Music', on: 'เปิด|On', off: 'ปิด|Off',
    quests: 'ภารกิจทั้งหมด|All quests', notYet: 'ยังไม่ได้ทำ|Not done yet', toTitle: 'กลับหน้าแรก|Back to title',
    objStart: 'ไปคุยกับยายที่หน้าบ้าน|Talk to Grandma in front of the house',
    objFree: 'หาคนที่มีเครื่องหมาย ! แล้วช่วยงาน|Find someone with a ! and help them',
    objFair: 'โคมครบแล้ว! ไปหาหลวงตาที่วัดเพื่อเริ่มงาน|You have every lantern! Go to the monk at the temple to start the fair',
    objDone: 'งานวัดเริ่มแล้ว! คุยกับชาวบ้านเพื่อฝึกซ้ำและเก็บดาวเพิ่ม|The fair is on! Talk to villagers to practise again and earn more stars',
    busy: 'ตอนนี้เธอกำลังช่วย {who} อยู่ ทำให้เสร็จก่อนแล้วค่อยกลับมานะ|You are busy helping {who}. Finish that first, then come back.',
    seeGrandma: 'ไปคุยกับยายที่บ้านก่อนนะ|Go and talk to Grandma at home first.',
    again: 'อยากฝึกอีกรอบไหม|Would you like to practise again?', noThanks: 'ไม่เป็นไร|No, thank you',
    gotLantern: 'ได้โคม 1 ดวง!|You earned a lantern!', done: 'ภารกิจสำเร็จ|Quest complete',
    jarDone: 'คว่ำโอ่งแล้ว {n} / 3 ใบ|Jars tipped out: {n} / 3', jarIdle: 'โอ่งใบนี้คว่ำไว้แล้ว|This jar has been tipped out.',
    idle_well: 'บ่อน้ำของหมู่บ้าน น้ำใสเย็น|The village well. The water is clear and cool.',
    idle_pond: 'สระบัว มีดอกบัวสีชมพูบานอยู่|The lotus pond, with pink flowers in bloom.',
    idle_flag: 'เสาธงหน้าโรงเรียน|The flagpole in front of the school.',
    idle_jar: 'โอ่งมีน้ำขังอยู่|A jar with water standing in it.',
    fair1: 'เจริญพร โคมครบ 12 ดวงแล้ว เธอช่วยทุกคนในหมู่บ้านจนงานพร้อม ขอให้เจริญด้วยปัญญานะ|Blessings, child. All 12 lanterns are here. You helped everyone in the village get ready. May your wisdom keep growing.',
    fair2: 'งานวัดเริ่มได้แล้ว! (เธอได้ดาวทั้งหมด {s} จาก {m} ดวง)|Let the temple fair begin! (You have {s} of {m} stars.)',
    you: 'เธอ|You'
  };
  function L(t) { t = T(t); return t[S.lang] || t.th; }
  function tx(key, vars) {
    var s = L(TEXT[key]);
    if (vars) Object.keys(vars).forEach(function (k) { s = s.replace('{' + k + '}', vars[k]); });
    return s;
  }

  // ---------- saved state ----------
  function fresh() { return { v: 1, lang: 'th', sound: true, music: true, hero: 'girl', level: 1, started: false, flags: { jars: {} }, quests: {}, x: W.START.x, y: W.START.y }; }
  var S = fresh();
  try {
    var saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && saved.v === 1) { S = saved; S.flags = S.flags || {}; S.flags.jars = S.flags.jars || {}; S.quests = S.quests || {}; if (S.music === undefined) S.music = true; }
  } catch (e) { /* no storage: play without saving */ }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } }

  // ---------- runtime state ----------
  var hero = { x: S.x, y: S.y, dir: 'down', moving: false, path: [] };
  var trail = [];            // where the hero has been, for Thui and Anna to follow
  var active = null;         // { quest, steps, i, mistakes, collected }
  var escort = false;        // Anna is following
  var pending = null;        // thing to interact with on arrival
  var dialogOpen = false, screen = 'title';
  var time = 0, flagUp = S.flags.flag ? 1 : 0, sparks = [], fairGlow = S.flags.fair ? 1 : 0;
  var npcById = {}, pointById = {};
  W.npcs.forEach(function (n) { npcById[n.id] = n; });
  W.points.forEach(function (p) { pointById[p.id] = p; });

  function lanterns() { return Q.QUESTS.filter(function (q) { return q.lantern && S.quests[q.id]; }).length; }
  function stars() { return Q.QUESTS.reduce(function (n, q) { return n + (S.quests[q.id] && q.lantern ? S.quests[q.id].stars : 0); }, 0); }
  function touristPos() { return S.flags.touristAtTemple ? W.TOURIST_AT_TEMPLE : npcById.tourist; }
  function npcPos(id) { return id === 'tourist' ? touristPos() : npcById[id]; }
  function syncBlocks() {
    var bus = npcById.tourist, tmp = W.TOURIST_AT_TEMPLE;
    W.block(bus.x, bus.y, !S.flags.touristAtTemple && !escort);
    W.block(tmp.x, tmp.y, !!S.flags.touristAtTemple && !escort);
    W.block(pointById.thui.x, pointById.thui.y, !S.flags.buffalo);
  }

  // ---------- sound ----------
  // Music and effects are made by js/sound.js; the recorded English lines are played here.
  var player = null;
  function speak(text) {
    var src = CLIPS[text];
    if (!src || !S.sound) return;
    try {
      player = player || new Audio();
      player.onended = player.onerror = player.onpause = function () { SND.duck(false); };
      player.src = src;
      SND.duck(true); // the music steps back while someone is speaking
      var p = player.play(); if (p && p.catch) p.catch(function () { SND.duck(false); });
    } catch (e) { SND.duck(false); }
  }
  function beep(kind) { SND.play(kind); }
  function syncSound() {
    SND.set(S.sound, S.music);
    SND.scene(S.flags.fair ? 'fair' : 'village', !!active && screen === 'play', !!S.flags.fair);
  }
  // Browsers only allow sound after the first tap or key press.
  ['pointerdown', 'keydown'].forEach(function (ev) { window.addEventListener(ev, function () { SND.start(); }, true); });
  document.addEventListener('visibilitychange', function () {
    SND.pause(document.hidden);
    try { if (document.hidden && player) player.pause(); } catch (e) { /* ignore */ }
  });
  // Every button gives a small tap; answers have their own right and wrong sounds.
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button') : null;
    if (b && !b.classList.contains('choice')) beep('tap');
  });

  // ---------- quests ----------
  function questsOf(giver) { return Q.QUESTS.filter(function (q) { return q.giver === giver; }); }
  function nextQuestOf(giver) {
    if (!S.quests.thui && giver !== 'grandma') return null;
    return questsOf(giver).filter(function (q) { return !S.quests[q.id]; })[0] || null;
  }
  function currentStep() { return active ? active.steps[active.i] : null; }
  function targetOfStep() {
    var st = currentStep();
    if (!st) return null;
    if (st.t === 'go') return st.to;
    if (st.t === 'collect') {
      var left = st.ids.filter(function (id) { return !active.collected[id]; });
      left.sort(function (a, b) { return dist(pointById[a]) - dist(pointById[b]); });
      return left[0] || null;
    }
    return null;
  }
  function dist(p) { return Math.abs(p.x - hero.x) + Math.abs(p.y - hero.y); }
  function posOf(id) { return npcById[id] ? npcPos(id) : pointById[id]; }

  function objective() {
    var st = currentStep();
    if (st && st.hint) return L(st.hint);
    if (!S.quests.thui) return tx('objStart');
    if (lanterns() < Q.LANTERNS) return tx('objFree');
    return S.flags.fair ? tx('objDone') : tx('objFair');
  }
  /** Where the guiding arrow should point when no dialog is open. */
  function guideTarget() {
    var id = targetOfStep();
    if (id) return posOf(id);
    if (active) return null;
    if (!S.quests.thui) return npcById.grandma;
    if (lanterns() >= Q.LANTERNS) return S.flags.fair ? null : npcById.monk;
    var best = null;
    W.npcs.forEach(function (n) { if (nextQuestOf(n.id)) { var p = npcPos(n.id); if (!best || dist(p) < dist(best)) best = p; } });
    return best;
  }

  function startQuest(q) {
    var seed = (Date.now() ^ (Math.random() * 1e9)) >>> 0;
    var r = function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    if (q.id === 'health') S.flags.jars = {};
    active = { quest: q, steps: q.build(S.level, r, S.hero), i: 0, mistakes: 0, collected: {} };
    beep('quest');
    runSteps();
  }
  function advance() { active.i++; }

  function runSteps() {
    if (!active) return;
    var st = currentStep();
    if (!st) { finishQuest(); return; }
    if (st.t === 'set') { applyFlag(st.flag); advance(); runSteps(); return; }
    if (st.t === 'say') { showSay(st, function () { advance(); runSteps(); }); return; }
    if (st.t === 'ask') { showAsk(st, function () { advance(); runSteps(); }); return; }
    closeDialog(); // go / collect: the player walks there
    updateHud();
  }
  function applyFlag(f) {
    if (f === 'buffalo') { S.flags.buffalo = true; beep('moo'); }
    if (f === 'flag') { S.flags.flag = true; beep('flag'); }
    if (f === 'station') S.flags.station = true;
    if (f === 'escort') escort = true;
    if (f === 'arrived') { escort = false; S.flags.touristAtTemple = true; }
    syncBlocks(); save();
  }
  function finishQuest() {
    var q = active.quest, first = !S.quests[q.id];
    var got = active.mistakes === 0 ? 3 : active.mistakes <= 2 ? 2 : 1;
    S.quests[q.id] = { stars: Math.max(got, first ? 0 : S.quests[q.id].stars) };
    active = null; escort = false; syncBlocks(); save();
    if (!q.lantern) { closeDialog(); updateHud(); return; }
    beep('get');
    showPanel({ who: null, name: tx('done'), text: L(q.name) + '  ' + '★'.repeat(got) + '☆'.repeat(3 - got) + (first ? '\n' + tx('gotLantern') : ''), lantern: first },
      [{ label: tx('next'), primary: true, act: function () { closeDialog(); updateHud(); } }]);
    updateHud();
  }

  // ---------- talking ----------
  var talkingTo = null; // where the person or thing last spoken to stands
  function interact(id) {
    if (dialogOpen) return;
    talkingTo = posOf(id) || null;
    var st = currentStep();
    if (st && st.t === 'go' && st.to === id) { beep('go'); advance(); runSteps(); return; }
    if (st && st.t === 'collect' && st.ids.indexOf(id) >= 0 && !active.collected[id]) {
      active.collected[id] = true; S.flags.jars[id] = true; beep('splash');
      var n = Object.keys(active.collected).length;
      toast(tx('jarDone', { n: n }));
      if (n >= st.ids.length) { advance(); runSteps(); }
      updateHud();
      return;
    }
    if (npcById[id]) { talk(id); return; }
    if (id === 'thui') { beep('moo'); return; }
    if (id === 'well' || id === 'pond') beep('splash');
    var key = id.indexOf('jar') === 0 ? (S.flags.jars[id] ? 'jarIdle' : 'idle_jar') : 'idle_' + id;
    showPanel({ who: null, name: L(pointById[id].name), text: tx(key) }, [{ label: tx('close'), primary: true, act: closeDialog }]);
  }

  function talk(id) {
    var name = L(npcById[id].name);
    beep('talk');
    if (active) {
      var q = active.quest, st = currentStep();
      var text = q.giver === id && st && st.hint ? L(st.hint) : tx('busy', { who: L(npcById[q.giver].name) });
      showPanel({ who: id, name: name, text: text }, [{ label: tx('close'), primary: true, act: closeDialog }]);
      return;
    }
    if (id === 'monk' && lanterns() >= Q.LANTERNS && !S.flags.fair) { startFair(); return; }
    if (!S.quests.thui && id !== 'grandma') {
      showPanel({ who: id, name: name, text: tx('seeGrandma') }, [{ label: tx('close'), primary: true, act: closeDialog }]);
      return;
    }
    var next = nextQuestOf(id);
    if (next) { startQuest(next); return; }
    // Everything here is done: offer to practise again with new questions.
    var opts = questsOf(id).filter(function (x) { return x.lantern; }).map(function (x) {
      return { label: L(x.name) + '  ' + '★'.repeat(S.quests[x.id].stars), act: function () { startQuest(x); } };
    });
    opts.push({ label: tx('noThanks'), act: closeDialog });
    showPanel({ who: id, name: name, text: tx('again') }, opts);
  }

  function startFair() {
    S.flags.fair = true; save();
    beep('gong');
    showPanel({ who: 'monk', name: L(npcById.monk.name), text: tx('fair1') }, [{
      label: tx('next'), primary: true, act: function () {
        beep('get');
        showPanel({ who: 'monk', name: L(npcById.monk.name), text: tx('fair2', { s: stars(), m: Q.LANTERNS * 3 }) },
          [{ label: tx('next'), primary: true, act: function () { closeDialog(); updateHud(); } }]);
      }
    }]);
  }

  // ---------- dialog panel ----------
  function portrait(who) {
    var c = $('face').getContext('2d');
    c.clearRect(0, 0, 80, 80);
    c.save(); c.scale(1.45, 1.45); c.translate(27.5, 62);
    if (who === 'thui') { c.translate(-6, -4); A.buffalo(c, 0, 0, { t: time }); }
    else A.person(c, 0, 0, who || S.hero, { t: 0 });
    c.restore();
  }
  function showPanel(d, buttons) {
    dialogOpen = true; hero.path = []; pending = null;
    $('dlg').hidden = false;
    $('who').textContent = d.name || '';
    $('txt').textContent = d.text;
    $('txt').className = d.english ? 'english' : '';
    $('txt').lang = d.english ? 'en' : S.lang;
    $('gloss').textContent = d.gloss || ''; $('gloss').hidden = !d.gloss;
    $('note').textContent = d.note || ''; $('note').className = d.noteKind || ''; $('note').hidden = !d.note;
    $('hear').hidden = !(d.say && CLIPS[d.say]);
    $('hear').onclick = function () { speak(d.say); };
    $('hear').textContent = tx('listen');
    if (d.lantern) { var lc = $('face').getContext('2d'); lc.clearRect(0, 0, 80, 80); A.lanternIcon(lc, 40, 40, 3, true); }
    else portrait(d.who);
    var box = $('opts'); box.innerHTML = '';
    box.className = buttons.length > 1 ? 'choices' : '';
    buttons.forEach(function (b) {
      var el = document.createElement('button');
      el.type = 'button'; el.textContent = b.label; el.className = 'btn' + (b.primary ? ' primary' : '') + (b.cls ? ' ' + b.cls : '');
      if (b.lang) el.lang = b.lang;
      el.onclick = function () { b.act(el); };
      box.appendChild(el);
    });
    var first = box.querySelector('button'); if (first && buttons.length === 1) first.focus();
  }
  function closeDialog() { dialogOpen = false; $('dlg').hidden = true; }
  function nameOf(who) { return who === null ? tx('you') : who === 'thui' ? L(pointById.thui.name) : L(npcById[who].name); }

  function showSay(st, done) {
    showPanel({ who: st.who, name: nameOf(st.who), text: L(st.text), english: st.english, gloss: st.gloss, say: st.say },
      [{ label: tx('next'), primary: true, act: done }]);
    if (st.say) speak(st.say);
  }
  function showAsk(st, done) {
    var q = st.question, tried = {};
    function render(note, kind, solved) {
      var buttons;
      if (solved) buttons = [{ label: tx('next'), primary: true, act: done }];
      else buttons = q.choices.map(function (ch, i) {
        return {
          label: L(ch), lang: q.english ? 'en' : null, cls: 'choice' + (tried[i] ? ' tried' : ''),
          act: function () {
            if (tried[i]) return;
            if (i === q.answer) {
              beep('right');
              if (q.sayRight) setTimeout(function () { speak(q.sayRight); }, 350);
              render(tx('right') + (q.why ? ' ' + L(q.why) : ''), 'ok', true);
            } else { tried[i] = true; active.mistakes++; beep('wrong'); render(tx('tryAgain'), 'no', false); }
          }
        };
      });
      showPanel({ who: st.who, name: nameOf(st.who), text: solved ? L(q.choices[q.answer]) : L(q.q), english: q.english, gloss: solved ? null : q.gloss,
        say: solved ? q.sayRight : q.say, note: note, noteKind: kind }, buttons);
    }
    render(null, null, false);
    if (q.say) speak(q.say);
  }

  var toastTimer = 0;
  function toast(text) {
    var el = $('toast'); el.textContent = text; el.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.hidden = true; }, 2200);
  }

  // ---------- heads-up display and menus ----------
  function updateHud() {
    $('count').textContent = lanterns() + ' / ' + Q.LANTERNS;
    $('obj').textContent = objective();
    $('menuBtn').textContent = tx('menu');
    $('langBtn').textContent = S.lang === 'th' ? 'English' : 'ภาษาไทย';
    document.documentElement.lang = S.lang;
    document.title = tx('title');
  }
  function drawHudIcon() { var c = $('lant').getContext('2d'); c.clearRect(0, 0, 36, 44); A.lanternIcon(c, 18, 22, 1.9, true); }

  function showMenu() {
    var h = '<h2>' + tx('quests') + '</h2><ul class="qlist">';
    Q.QUESTS.forEach(function (q) {
      if (!q.lantern) return;
      var d = S.quests[q.id];
      h += '<li class="' + (d ? 'done' : '') + '"><b>' + esc(L(q.name)) + '</b><span>' + esc(L(npcById[q.giver].name)) + '</span><i>' +
        (d ? '★'.repeat(d.stars) + '☆'.repeat(3 - d.stars) : tx('notYet')) + '</i></li>';
    });
    h += '</ul><div class="row"><button class="btn" id="mSound">' + tx('sound') + ': ' + tx(S.sound ? 'on' : 'off') + '</button>' +
      '<button class="btn" id="mMusic"' + (S.sound ? '' : ' disabled') + '>' + tx('music') + ': ' + tx(S.music && S.sound ? 'on' : 'off') + '</button>' +
      '<button class="btn" id="mLevel">' + tx(S.level === 1 ? 'level1' : 'level2') + '</button>' +
      '<button class="btn" id="mTitle">' + tx('toTitle') + '</button><button class="btn primary" id="mClose">' + tx('close') + '</button></div>';
    $('menu').innerHTML = h; $('menu').hidden = false;
    $('mSound').onclick = function () { S.sound = !S.sound; save(); showMenu(); };
    $('mMusic').onclick = function () { S.music = !S.music; save(); showMenu(); };
    $('mLevel').onclick = function () { if (!active) { S.level = S.level === 1 ? 2 : 1; save(); showMenu(); } };
    $('mTitle').onclick = function () { $('menu').hidden = true; showTitle(); };
    $('mClose').onclick = function () { $('menu').hidden = true; };
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function showTitle() {
    screen = 'title'; closeDialog();
    var armed = false;
    function render() {
      var h = '<h1>' + tx('title') + '</h1><p>' + tx('tagline') + '</p>' +
        '<h2>' + tx('pickHero') + '</h2><div class="row">' +
        ['girl', 'boy'].map(function (k) { return '<button class="btn pick' + (S.hero === k ? ' on' : '') + '" data-hero="' + k + '" aria-pressed="' + (S.hero === k) + '"><canvas width="72" height="88" data-look="' + k + '"></canvas>' + tx(k) + '</button>'; }).join('') +
        '</div><h2>' + tx('pickLevel') + '</h2><div class="row">' +
        [1, 2].map(function (n) { return '<button class="btn pick' + (S.level === n ? ' on' : '') + '" data-level="' + n + '" aria-pressed="' + (S.level === n) + '">' + tx('level' + n) + '</button>'; }).join('') +
        '</div><p class="how">' + tx('howTo') + '</p><div class="row">' +
        '<button class="btn primary big" id="tStart">' + tx(S.started ? 'cont' : 'start') + '</button>' +
        (S.started ? '<button class="btn" id="tNew">' + tx(armed ? 'sureNew' : 'newGame') + '</button>' : '') +
        '<button class="btn" id="tLang">' + (S.lang === 'th' ? 'English' : 'ภาษาไทย') + '</button></div>';
      var inst = window.TS_INSTALL ? TS_INSTALL.state() : 'none';
      if (inst === 'prompt') h += '<p><button class="btn" id="tInstall">' + tx('iButton') + '</button></p>';
      else if (inst === 'ios' || inst === 'manual') h += '<p class="how">' + tx(inst === 'ios' ? 'iIos' : 'iManual') + '</p>';
      h += '<p><a class="applink" href="../index.html">' + tx('toApp') + '</a></p>';
      var el = $('title'); el.innerHTML = h; el.hidden = false;
      if ($('tInstall')) $('tInstall').onclick = function () { TS_INSTALL.install(); };
      [].forEach.call(el.querySelectorAll('canvas'), function (cv) {
        var c = cv.getContext('2d'); c.save(); c.scale(1.4, 1.4); A.person(c, 26, 58, cv.dataset.look, { t: 0 }); c.restore();
      });
      [].forEach.call(el.querySelectorAll('[data-hero]'), function (b) { b.onclick = function () { S.hero = b.dataset.hero; save(); render(); }; });
      [].forEach.call(el.querySelectorAll('[data-level]'), function (b) { b.onclick = function () { S.level = +b.dataset.level; save(); render(); }; });
      $('tLang').onclick = function () { S.lang = S.lang === 'th' ? 'en' : 'th'; save(); render(); updateHud(); };
      $('tStart').onclick = function () { S.started = true; save(); el.hidden = true; screen = 'play'; updateHud(); };
      if ($('tNew')) $('tNew').onclick = function () {
        if (!armed) { armed = true; render(); return; }
        var keep = { lang: S.lang, sound: S.sound, music: S.music, hero: S.hero, level: S.level };
        S = fresh(); Object.keys(keep).forEach(function (k) { S[k] = keep[k]; });
        hero.x = S.x; hero.y = S.y; hero.path = []; trail = []; active = null; escort = false; flagUp = 0; fairGlow = 0;
        syncBlocks(); save(); armed = false; render(); updateHud();
      };
    }
    render();
    if (window.TS_INSTALL && !showTitle.watching) { showTitle.watching = true; TS_INSTALL.onChange(function () { if (screen === 'title') showTitle(); }); }
  }

  // ---------- walking ----------
  function tileOfHero() { return { x: Math.round(hero.x), y: Math.round(hero.y) }; }
  function thingAt(tx2, ty2) {
    var found = null;
    W.npcs.forEach(function (n) { var p = npcPos(n.id); if (n.id === 'tourist' && escort) return; if (p.x === tx2 && (p.y === ty2 || p.y === ty2 + 1)) found = found || n.id; });
    W.points.forEach(function (p) { if (p.id === 'thui' && S.flags.buffalo) return; if (p.x === tx2 && p.y === ty2) found = found || p.id; });
    if (!found) W.points.forEach(function (p) { if (p.id === 'thui' && S.flags.buffalo) return; if (p.x === tx2 && p.y === ty2 + 1 && p.id !== 'pond') found = p.id; });
    return found;
  }
  function walkTo(tx2, ty2) {
    var h = tileOfHero(), id = thingAt(tx2, ty2);
    if (id) {
      var p = posOf(id);
      if (Math.abs(p.x - h.x) + Math.abs(p.y - h.y) === 1 && !hero.moving) { face(p); interact(id); return; }
      var path = W.pathBeside(h.x, h.y, p.x, p.y);
      if (path) { hero.path = path; pending = id; }
      return;
    }
    pending = null;
    var best = null;
    // The tapped tile, or the nearest walkable one to it.
    for (var rad = 0; rad <= 2 && !best; rad++) {
      for (var dy = -rad; dy <= rad; dy++) for (var dx = -rad; dx <= rad; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== rad) continue;
        var pp = W.findPath(h.x, h.y, tx2 + dx, ty2 + dy);
        if (pp && (!best || pp.length < best.length)) best = pp;
      }
    }
    if (best) hero.path = best;
  }
  function face(p) {
    var dx = p.x - hero.x, dy = p.y - hero.y;
    hero.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
  }
  function stepKey(dx, dy) {
    if (dialogOpen || screen !== 'play' || hero.moving) return;
    var h = tileOfHero(), nx = h.x + dx, ny = h.y + dy;
    hero.dir = dx > 0 ? 'right' : dx < 0 ? 'left' : dy > 0 ? 'down' : 'up';
    var id = null;
    W.npcs.forEach(function (n) { var p = npcPos(n.id); if (p.x === nx && p.y === ny && !(n.id === 'tourist' && escort)) id = n.id; });
    W.points.forEach(function (p) { if (p.x === nx && p.y === ny && !(p.id === 'thui' && S.flags.buffalo)) id = p.id; });
    if (id) { interact(id); return; }
    if (W.walkable(nx, ny)) { hero.path = [[nx, ny]]; pending = null; }
  }

  var walked = 0;
  function update(dt) {
    time += dt;
    syncSound();
    if (S.flags.flag && flagUp < 1) flagUp = Math.min(1, flagUp + dt * 0.6);
    if (S.flags.fair && fairGlow < 1) fairGlow = Math.min(1, fairGlow + dt * 0.4);
    if (screen !== 'play' || dialogOpen) { hero.moving = false; return; }
    if (hero.path.length) {
      var t = hero.path[0], dx = t[0] - hero.x, dy = t[1] - hero.y, d = Math.sqrt(dx * dx + dy * dy), stepLen = 4.4 * dt;
      hero.moving = true;
      if (Math.abs(dx) > Math.abs(dy)) hero.dir = dx > 0 ? 'right' : 'left'; else if (d > 0.01) hero.dir = dy > 0 ? 'down' : 'up';
      if (d <= stepLen) { hero.x = t[0]; hero.y = t[1]; hero.path.shift(); }
      else { hero.x += dx / d * stepLen; hero.y += dy / d * stepLen; }
      var last = trail[trail.length - 1];
      if (!last || Math.abs(last.x - hero.x) + Math.abs(last.y - hero.y) > 0.08) { trail.push({ x: hero.x, y: hero.y }); if (trail.length > 80) trail.shift(); }
      walked += Math.min(d, stepLen);
      if (walked >= 0.55) { // a footstep about every half tile, and Thui's bell when he is following
        walked = 0; beep('step');
        if (S.flags.buffalo && Math.random() < 0.3) beep('bell');
      }
      if (!hero.path.length) {
        hero.moving = false; S.x = hero.x; S.y = hero.y; save();
        if (pending) { var id = pending; pending = null; face(posOf(id)); interact(id); }
      }
    } else hero.moving = false;
  }
  function follower(k) { // k-th follower walks a little behind on the hero's trail
    var i = trail.length - 1 - k * 13, p = trail[Math.max(0, i)] || { x: hero.x - 0.9 * k, y: hero.y };
    var q = trail[Math.max(0, i - 2)] || p;
    return { x: p.x, y: p.y, dir: p.x < q.x ? 'left' : p.x > q.x ? 'right' : (hero.dir === 'left' ? 'left' : 'right'), moving: hero.moving && i > 0 };
  }

  // ---------- drawing ----------
  var view = { w: 0, h: 0, scale: 1, dpr: 1 }, cam = { x: 0, y: 0 };
  function resize() {
    var cw = window.innerWidth, ch = window.innerHeight;
    view.dpr = Math.min(window.devicePixelRatio || 1, 2);
    view.scale = Math.max(0.85, Math.min(1.6, cw / (8.5 * TS)));
    canvas.width = Math.round(cw * view.dpr); canvas.height = Math.round(ch * view.dpr);
    view.w = cw / view.scale; view.h = ch / view.scale;
  }
  function feet(x, y) { return { x: (x + 0.5) * TS, y: (y + 0.86) * TS }; }
  // The hero is kept a little above the middle of the screen. The view only moves for a message box
  // when the box would cover the hero or the person being spoken to, and then it glides, never jumps.
  var LOOK = 0.12, shiftNow = 0, shiftAt = 0;
  function camShift(heroOnScreen) { // heroOnScreen: how far down the view the hero's feet are before any shift
    var want = 0, t = performance.now(), dt = Math.min(0.05, (t - shiftAt) / 1000);
    shiftAt = t;
    if (dialogOpen && !$('dlg').hidden) {
      var boxTop = $('dlg').getBoundingClientRect().top / view.scale;                   // in the same units as the view
      var low = Math.max(0, talkingTo ? talkingTo.y - hero.y : 0) * TS + 0.35 * TS;    // room for the person, if they stand below
      want = Math.max(0, Math.min(view.h * 0.4, heroOnScreen + low - boxTop));
    }
    shiftNow += (want - shiftNow) * Math.min(1, dt * 7);
    if (Math.abs(want - shiftNow) < 0.3) shiftNow = want;
    return shiftNow;
  }

  function render() {
    var k = view.scale * view.dpr;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    var hp = feet(hero.x, hero.y);
    cam.x = Math.max(0, Math.min(W.W * TS - view.w, hp.x - view.w / 2));
    cam.y = Math.max(0, Math.min(W.H * TS - view.h, hp.y - view.h * (0.5 - LOOK)));
    if (view.w > W.W * TS) cam.x = (W.W * TS - view.w) / 2;
    if (view.h > W.H * TS) cam.y = (W.H * TS - view.h) / 2;
    cam.y += camShift(hp.y - cam.y); // may show a little grass past the edge of the map rather than hide the speaker
    ctx.fillStyle = '#2f8f46'; ctx.fillRect(0, 0, view.w, view.h);
    ctx.translate(-Math.round(cam.x), -Math.round(cam.y));
    var x0 = Math.max(0, Math.floor(cam.x / TS)), x1 = Math.min(W.W - 1, Math.ceil((cam.x + view.w) / TS));
    var y0 = Math.max(0, Math.floor(cam.y / TS)), y1 = Math.min(W.H - 1, Math.ceil((cam.y + view.h) / TS));
    for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) A.ground(ctx, W, x, y, time);
    A.boat(ctx, W.boat, time);

    var st = { t: time, flagUp: flagUp, jars: S.flags.jars, station: !!S.flags.station }, list = [];
    W.objects.forEach(function (o) { list.push({ y: (o.y + o.h) * TS - 8, f: function () { A.object(ctx, o, st); } }); });
    W.trees.forEach(function (tr) { if (tr.x >= x0 - 1 && tr.x <= x1 + 1 && tr.y >= y0 - 1 && tr.y <= y1 + 2) list.push({ y: (tr.y + 0.92) * TS, f: function () { A.tree(ctx, tr, time); } }); });
    W.npcs.forEach(function (n) {
      if (n.id === 'tourist' && escort) return;
      var p = npcPos(n.id), ft = feet(p.x, p.y);
      list.push({ y: ft.y, f: function () { A.person(ctx, ft.x, ft.y, n.id, { t: time + p.x }); } });
    });
    if (!S.flags.buffalo) { var tp = feet(pointById.thui.x, pointById.thui.y); list.push({ y: tp.y, f: function () { A.buffalo(ctx, tp.x, tp.y, { t: time, dir: 'left' }); } }); }
    else { var b = follower(1), bf = feet(b.x, b.y); list.push({ y: bf.y - 1, f: function () { A.buffalo(ctx, bf.x, bf.y, { t: time, dir: b.dir, moving: b.moving }); } }); }
    if (escort) { var a = follower(2), af = feet(a.x, a.y); list.push({ y: af.y - 2, f: function () { A.person(ctx, af.x, af.y, 'tourist', { t: time, dir: a.dir, moving: a.moving }); } }); }
    list.push({ y: hp.y, f: function () { A.person(ctx, hp.x, hp.y, S.hero, { t: time, dir: hero.dir, moving: hero.moving }); } });
    list.sort(function (p, q) { return p.y - q.y; });
    list.forEach(function (e) { e.f(); });

    // the fair: evening light, lantern strings, fireworks
    if (fairGlow > 0) {
      ctx.fillStyle = 'rgba(24,22,70,' + (0.42 * fairGlow) + ')'; ctx.fillRect(cam.x, cam.y, view.w, view.h);
      A.lanternString(ctx, 10 * TS, 5.2 * TS, 14.5 * TS, 5 * TS, time, true); A.lanternString(ctx, 14.5 * TS, 5 * TS, 19 * TS, 5.2 * TS, time, true);
      A.lanternString(ctx, 10 * TS, 8.6 * TS, 14.5 * TS, 8.4 * TS, time, true); A.lanternString(ctx, 14.5 * TS, 8.4 * TS, 19 * TS, 8.6 * TS, time, true);
      fireworks();
    }

    // markers
    var guide = dialogOpen ? null : guideTarget();
    W.npcs.forEach(function (n) {
      if (active || dialogOpen || (n.id === 'tourist' && escort)) return;
      var p = npcPos(n.id), ft = feet(p.x, p.y);
      if (nextQuestOf(n.id) || (n.id === 'monk' && lanterns() >= Q.LANTERNS && !S.flags.fair)) A.bang(ctx, ft.x, ft.y - 78, time);
    });
    if (guide && screen === 'play') {
      var g = feet(guide.x, guide.y), sx = g.x - cam.x, sy = g.y - cam.y;
      if (sx > 20 && sx < view.w - 20 && sy > 90 && sy < view.h - 20) { if (active) A.arrow(ctx, g.x, g.y - 74, time); }
      else edgeArrow(g);
    }
  }
  function edgeArrow(g) { // target is off screen: an arrow at the edge points towards it
    var cx = cam.x + view.w / 2, cy = cam.y + view.h / 2, ang = Math.atan2(g.y - cy, g.x - cx);
    var rx = view.w / 2 - 34, ry = view.h / 2 - 70, s = Math.min(Math.abs(rx / Math.cos(ang)), Math.abs(ry / Math.sin(ang)));
    var px = cx + Math.cos(ang) * s, py = cy + Math.sin(ang) * s + 20, pulse = 1 + Math.sin(time * 6) * 0.12;
    ctx.save(); ctx.translate(px, py); ctx.rotate(ang); ctx.scale(pulse, pulse);
    ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-10, -13); ctx.lineTo(-4, 0); ctx.lineTo(-10, 13); ctx.closePath();
    ctx.fillStyle = '#e03131'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.restore();
  }
  function fireworks() {
    if (Math.random() < 0.04 && sparks.length < 240) {
      var cx = (10 + Math.random() * 9) * TS, cy = (1 + Math.random() * 3) * TS, col = ['#ffd43b', '#ff8787', '#74c0fc', '#8ce99a', '#f783ac'][Math.floor(Math.random() * 5)];
      beep('firework');
      for (var i = 0; i < 26; i++) { var a = i / 26 * Math.PI * 2, v = 40 + Math.random() * 50; sparks.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, col: col }); }
    }
    sparks = sparks.filter(function (s) { return s.life > 0; });
    sparks.forEach(function (s) {
      s.x += s.vx / 60; s.y += s.vy / 60; s.vy += 0.6; s.life -= 0.014;
      ctx.globalAlpha = Math.max(0, s.life); ctx.fillStyle = s.col; ctx.beginPath(); ctx.arc(s.x, s.y, 2.4, 0, 6.3); ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  // ---------- input ----------
  canvas.addEventListener('pointerdown', function (e) {
    if (screen !== 'play' || dialogOpen) return;
    var r = canvas.getBoundingClientRect();
    var wx = (e.clientX - r.left) / view.scale + cam.x, wy = (e.clientY - r.top) / view.scale + cam.y;
    walkTo(Math.floor(wx / TS), Math.floor(wy / TS));
  });
  window.addEventListener('keydown', function (e) {
    var k = e.key;
    if (k === 'ArrowUp' || k === 'w') stepKey(0, -1);
    else if (k === 'ArrowDown' || k === 's') stepKey(0, 1);
    else if (k === 'ArrowLeft' || k === 'a') stepKey(-1, 0);
    else if (k === 'ArrowRight' || k === 'd') stepKey(1, 0);
    else return;
    e.preventDefault();
  });
  $('menuBtn').onclick = function () { if (screen === 'play' && !dialogOpen) showMenu(); };
  $('langBtn').onclick = function () { if (!dialogOpen) { S.lang = S.lang === 'th' ? 'en' : 'th'; save(); updateHud(); } };
  window.addEventListener('resize', resize);

  // ---------- go ----------
  var lastT = 0;
  function frame(ms) {
    var dt = Math.min(0.05, (ms - lastT) / 1000 || 0); lastT = ms;
    update(dt); render();
    requestAnimationFrame(frame);
  }
  syncBlocks(); resize(); drawHudIcon(); updateHud(); showTitle();
  requestAnimationFrame(frame);

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(function () {});

  // Used by the automated play-through test.
  window.QG = {
    state: function () { return { S: S, active: active ? { id: active.quest.id, i: active.i, step: currentStep() } : null, dialogOpen: dialogOpen, hero: hero, target: targetOfStep(), escort: escort }; },
    walkTo: walkTo, interact: interact, posOf: posOf, sound: SND,
    camY: function () { return cam.y * view.scale; }, heroScreenY: function () { return (feet(hero.x, hero.y).y - cam.y) * view.scale; }
  };
})();
