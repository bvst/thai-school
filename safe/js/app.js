/* Brave to Tell: screens and steps.
   Privacy by design: nothing is saved, nothing is sent, and there is no sound. Reloading the page clears everything. */
(function () {
  'use strict';
  var C = SAFE_CONTENT, A = QG_ART, UI = C.UI;
  var app = document.getElementById('app');
  var lang = 'th';
  var done = {};                // chapters finished in this visit only
  var view = { name: 'home' };  // home | step | end | help | adults
  var timers = [];

  function L(t) { t = C.T(t); return t[lang] || t.th; }
  function ui(key, vars) {
    var s = L(UI[key]);
    if (vars) Object.keys(vars).forEach(function (k) { s = s.replace('{' + k + '}', vars[k]); });
    return s;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function heart(on) { return '<svg class="heart' + (on ? ' on' : '') + '" viewBox="0 0 32 30" aria-hidden="true"><path d="M16 29 C3 20 0 12 4 6 C8 1 14 3 16 8 C18 3 24 1 28 6 C32 12 29 20 16 29 Z"/></svg>'; }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function later(f, ms) { timers.push(setTimeout(f, ms)); }
  function show(v) { clearTimers(); view = v; render(); window.scrollTo(0, 0); var h = app.querySelector('h1, .text'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }

  // ---------- pictures ----------
  function backdrop(c, bg, w, h) {
    var floor = h - 34;
    if (bg === 'village') {
      c.fillStyle = '#bfe3f7'; c.fillRect(0, 0, w, h); c.fillStyle = '#8ecf68'; c.fillRect(0, floor - 14, w, h);
      c.fillStyle = '#ffd43b'; c.beginPath(); c.arc(w - 46, 36, 20, 0, 6.3); c.fill();
      c.fillStyle = '#8a5a33'; c.fillRect(34, floor - 62, 10, 52);
      c.fillStyle = '#3aa655'; c.beginPath(); c.arc(39, floor - 74, 30, 0, 6.3); c.fill();
      return;
    }
    var night = bg === 'night', school = bg === 'school';
    c.fillStyle = night ? '#3b3f63' : school ? '#fdf6e3' : '#fbe9c9'; c.fillRect(0, 0, w, h);
    c.fillStyle = night ? '#2a2c47' : school ? '#d9c7a3' : '#c9a06b'; c.fillRect(0, floor, w, h - floor);
    if (school) {
      c.fillStyle = '#2f7d5b'; c.fillRect(w / 2 - 80, 22, 160, 64); c.strokeStyle = '#8a5a33'; c.lineWidth = 5; c.strokeRect(w / 2 - 80, 22, 160, 64);
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(w / 2 - 60, 44); c.lineTo(w / 2 + 20, 44); c.moveTo(w / 2 - 60, 60); c.lineTo(w / 2 + 50, 60); c.stroke();
    } else {
      c.fillStyle = night ? '#1f2140' : '#9ed8f5'; c.fillRect(w - 96, 26, 62, 52); c.strokeStyle = night ? '#55598a' : '#fff'; c.lineWidth = 4; c.strokeRect(w - 96, 26, 62, 52);
      if (night) { c.fillStyle = '#ffe066'; c.beginPath(); c.arc(w - 60, 48, 10, 0, 6.3); c.fill(); }
    }
  }
  function drawStage(canvas, step) {
    var c = canvas.getContext('2d'), w = 360, h = 190;
    c.setTransform(2, 0, 0, 2, 0, 0); // drawn at double size for sharp phones
    backdrop(c, step.bg || 'home', w, h);
    var cast = step.cast || [], n = cast.length;
    cast.forEach(function (p, i) {
      var x = w * (i + 1) / (n + 1), y = h - 22;
      c.save(); c.translate(x, y); c.scale(2.1, 2.1);
      A.person(c, 0, 0, C.CAST[p.id].look, { t: 0, mood: p.mood, dir: n === 2 ? (i === 0 ? 'right' : 'left') : 'down' });
      c.restore();
      c.font = 'bold 13px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      var name = L(C.CAST[p.id].name), tw = c.measureText(name).width + 14;
      c.fillStyle = 'rgba(255,255,255,.92)'; c.fillRect(x - tw / 2, h - 19, tw, 17);
      c.fillStyle = '#22303c'; c.fillText(name, x, h - 10);
    });
  }
  function stageHtml(step) {
    var names = (step.cast || []).map(function (p) { return L(C.CAST[p.id].name); }).join(', ');
    return '<canvas class="stage" width="720" height="380" role="img" aria-label="' + esc(names) + '"></canvas>';
  }
  function portrait(canvas, id) {
    var c = canvas.getContext('2d');
    c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, 64, 76);
    c.save(); c.translate(32, 70); c.scale(1.15, 1.15); A.person(c, 0, 0, C.CAST[id].look, { t: 0 }); c.restore();
  }

  // ---------- screens ----------
  function vHome() {
    var all = C.CHAPTERS.every(function (ch) { return done[ch.id]; });
    var h = '<h1>' + ui('title') + '</h1><p>' + ui('sub') + '</p><p class="muted">' + ui('intro') + '</p>';
    if (all) h += '<div class="reply good"><b>' + ui('all') + '</b><p>' + ui('remember') + '</p><ol class="three"><li>' + ui('r1') + '</li><li>' + ui('r2') + '</li><li>' + ui('r3') + '</li></ol></div>';
    h += '<h2>' + ui('chapters') + '</h2><ol class="chapters">';
    C.CHAPTERS.forEach(function (ch, i) {
      h += '<li><button class="btn" data-ch="' + i + '">' + heart(done[ch.id]) + '<span>' + (i + 1) + '. ' + esc(L(ch.title)) + '</span></button></li>';
    });
    h += '</ol><div class="note muted"><p>' + ui('privacy') + '</p><p>' + ui('exitNote') + '</p></div>' +
      '<p><button class="btn ghost" data-go="adults">' + ui('adults') + '</button></p>';
    return h;
  }

  function vHelp() {
    var h = '<h1>' + ui('helpTitle') + '</h1><p>' + ui('helpLead') + '</p>';
    C.HELP.forEach(function (n) {
      h += '<a class="call" href="tel:' + n.number + '"><b>' + esc(L(n.name)) + '</b>' + esc(L(n.what)) + '</a>';
    });
    return h + '<p>' + ui('helpSay') + '</p><p>' + ui('helpAdult') + '</p><div class="row end"><button class="btn primary" data-go="back">' + ui('back') + '</button></div>';
  }

  function vAdults() {
    return '<h1>' + ui('adultsTitle') + '</h1>' + UI.adultsBody.map(function (p) { return '<p>' + esc(L(p)) + '</p>'; }).join('') +
      '<div class="row end"><button class="btn primary" data-go="home">' + ui('back') + '</button></div>';
  }

  function vEnd() {
    var ch = C.CHAPTERS[view.ch];
    return '<div class="hearts">' + C.CHAPTERS.map(function (x) { return heart(done[x.id]); }).join('') + '</div>' +
      '<h1>' + esc(L(ch.title)) + '</h1><p class="text">' + ui('heart') + '</p>' +
      '<div class="row end"><button class="btn primary" data-go="home">' + ui('next') + '</button></div>';
  }

  function vStep() {
    var ch = C.CHAPTERS[view.ch], step = ch.steps[view.i], s = view.s;
    var h = '<p class="muted">' + (view.ch + 1) + '. ' + esc(L(ch.title)) + '</p><div class="progress" aria-hidden="true">' +
      ch.steps.map(function (x, i) { return '<i class="' + (i <= view.i ? 'on' : '') + '"></i>'; }).join('') + '</div>';
    if (step.cast) h += stageHtml(step);
    h += '<p class="text' + (step.fact ? ' fact' : '') + '">' + esc(L(step.text)) + '</p>';
    var canNext = true;

    if (step.t === 'choice') {
      canNext = s.solved;
      h += '<div class="options">';
      step.options.forEach(function (o, i) {
        h += '<button class="btn' + (s.tried[i] ? ' tried' : '') + '" data-opt="' + i + '"' + (s.solved ? ' disabled' : '') + '>' + esc(L(o.text)) + '</button>';
      });
      h += '</div><div aria-live="polite">';
      if (s.shown !== null) {
        var o = step.options[s.shown];
        h += '<div class="reply ' + o.kind + '"><p>' + esc(L(o.reply)) + '</p>' + (o.kind === 'think' ? '<p><b>' + ui('again') + '</b></p>' : '') + '</div>';
      }
      h += '</div>';
    }
    if (step.t === 'feelings') {
      h += '<div class="chips">' + step.feelings.map(function (f, i) {
        return '<button class="btn' + (s.on[i] ? ' on' : '') + '" data-feel="' + i + '" aria-pressed="' + !!s.on[i] + '">' + esc(L(f)) + '</button>';
      }).join('') + '</div><div aria-live="polite">' + (s.any ? '<div class="reply good"><p>' + esc(L(step.reply)) + '</p></div>' : '') + '</div>';
      canNext = s.any;
    }
    if (step.t === 'hand') {
      var n = Object.keys(s.on).length;
      h += '<div class="people">' + step.people.map(function (id) {
        return '<button class="btn' + (s.on[id] ? ' on' : '') + '" data-person="' + id + '" aria-pressed="' + !!s.on[id] + '"' + (!s.on[id] && n >= 5 ? ' disabled' : '') + '>' +
          '<canvas width="128" height="152" data-portrait="' + id + '" aria-hidden="true"></canvas>' + esc(L(C.CAST[id].name)) + '</button>';
      }).join('') + '</div><p class="muted" aria-live="polite">' + (n ? ui('picked', { n: n }) : ui('pickOne')) + '</p>' +
        (n ? '<div class="reply good"><p>' + esc(L(step.reply)) + '</p></div>' : '');
      canNext = n > 0;
    }
    if (step.t === 'breathe') {
      h += '<div class="breath"><div class="circle" id="circle"></div><b id="breathText" aria-live="polite">' + esc(L(step.inText)) + '</b><span class="muted" id="breathRound"></span></div>' +
        '<div aria-live="polite" id="breathDone"></div>';
    }
    if (step.t === 'pick') { // tap every item that belongs; an item that does not belong gets a gentle note
      var need = step.items.filter(function (it) { return it.right; }).length, got = Object.keys(s.on).length;
      canNext = got === need;
      h += '<div class="chips">' + step.items.map(function (it, i) {
        return '<button class="btn' + (s.on[i] ? ' on' : '') + '" data-pick="' + i + '" aria-pressed="' + !!s.on[i] + '">' + esc(L(it.text)) + '</button>';
      }).join('') + '</div><div aria-live="polite">' +
        (canNext ? '<div class="reply good"><p>' + esc(L(step.reply)) + '</p></div>'
          : s.slip ? '<div class="reply think"><p>' + esc(L(step.other)) + '</p></div>' : '<p class="muted">' + got + ' / ' + need + '</p>') + '</div>';
    }
    if (step.t === 'numbers') {
      h += '<div class="numbers">' + C.HELP.map(function (x, i) {
        return '<button class="btn" data-num="' + i + '" aria-expanded="' + !!s.open[i] + '"><span class="num">' + x.number + '</span>' + esc(L(x.name).replace(' ' + x.number, '')) +
          (s.open[i] ? '<span class="what">' + esc(L(x.what)) + '</span>' : '') + '</button>';
      }).join('') + '</div>';
    }
    if (step.t === 'dial') {
      canNext = s.typed === step.number;
      h += '<div class="dial"><output aria-live="polite" aria-label="' + ui('dialHint') + '">' + esc(s.typed) + '</output><div class="keys">' +
        '1234567890'.split('').map(function (k) { return '<button class="btn" data-key="' + k + '"' + (canNext ? ' disabled' : '') + '>' + k + '</button>'; }).join('') + '</div></div>' +
        '<div aria-live="polite">' + (canNext ? '<div class="reply good"><p>' + esc(L(step.reply)) + '</p></div>' : s.slip ? '<div class="reply think"><p>' + ui('wrongKey', { n: step.number.split('').join(' ') }) + '</p></div>' : '') + '</div>';
    }
    var last = view.i === ch.steps.length - 1;
    h += '<div class="row end">' + (view.i > 0 ? '<button class="btn" data-go="prev">' + ui('back') + '</button>' : '<button class="btn" data-go="home">' + ui('back') + '</button>') +
      '<button class="btn primary" data-go="next"' + (canNext ? '' : ' disabled') + '>' + ui(last ? 'done' : 'next') + '</button></div>';
    return h;
  }

  function freshState(step) {
    return { tried: {}, shown: null, solved: false, on: {}, any: false, open: {}, typed: '', slip: false };
  }
  function openStep(ch, i) { show({ name: 'step', ch: ch, i: i, s: freshState(C.CHAPTERS[ch].steps[i]) }); }

  function startBreathing(step) {
    var circle = document.getElementById('circle'), text = document.getElementById('breathText'), round = document.getElementById('breathRound');
    if (!circle) return;
    function cycle(n) {
      if (view.name !== 'step' || !document.getElementById('circle')) return;
      if (n > 3) {
        text.textContent = '';
        round.textContent = '';
        document.getElementById('breathDone').innerHTML = '<div class="reply good"><p>' + esc(L(step.reply)) + '</p></div>';
        return;
      }
      round.textContent = ui('round', { n: n });
      text.textContent = L(step.inText); circle.classList.add('in');
      later(function () { text.textContent = L(step.outText); circle.classList.remove('in'); }, 4000);
      later(function () { cycle(n + 1); }, 8000);
    }
    later(function () { cycle(1); }, 300);
  }

  var views = { home: vHome, step: vStep, end: vEnd, help: vHelp, adults: vAdults };
  function render() {
    document.documentElement.lang = lang;
    document.title = ui('title');
    document.getElementById('exit').textContent = ui('exit');
    document.getElementById('help').textContent = ui('help');
    document.getElementById('lang').textContent = lang === 'th' ? 'English' : 'ภาษาไทย';
    app.innerHTML = views[view.name]();
    if (view.name === 'step') {
      var step = C.CHAPTERS[view.ch].steps[view.i], cv = app.querySelector('.stage');
      if (cv) drawStage(cv, step);
      [].forEach.call(app.querySelectorAll('[data-portrait]'), function (el) { portrait(el, el.dataset.portrait); });
      if (step.t === 'breathe' && !view.s.breathing) { view.s.breathing = true; startBreathing(step); }
    }
  }
  /** Re-draw after a tap inside a step, keeping the place on the page. */
  function refresh(focusSel) {
    var y = window.scrollY;
    if (view.s) view.s.breathing = false;
    clearTimers(); render(); window.scrollTo(0, y);
    var el = focusSel ? app.querySelector(focusSel) : null; if (el) el.focus({ preventScroll: true });
  }

  app.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('button') : null;
    if (!el || el.disabled) return;
    var d = el.dataset, s = view.s, step = view.name === 'step' ? C.CHAPTERS[view.ch].steps[view.i] : null;
    if (d.ch !== undefined) { openStep(+d.ch, 0); return; }
    if (d.go === 'home') { show({ name: 'home' }); return; }
    if (d.go === 'adults') { show({ name: 'adults' }); return; }
    if (d.go === 'back') { var from = view.from || { name: 'home' }; if (from.s) from.s.breathing = false; show(from); return; }
    if (d.go === 'prev') { openStep(view.ch, view.i - 1); return; }
    if (d.go === 'next') {
      if (view.i < C.CHAPTERS[view.ch].steps.length - 1) { openStep(view.ch, view.i + 1); return; }
      done[C.CHAPTERS[view.ch].id] = true; show({ name: 'end', ch: view.ch }); return;
    }
    if (d.opt !== undefined) {
      var o = step.options[+d.opt];
      s.shown = +d.opt;
      if (o.kind === 'good') s.solved = true; else s.tried[+d.opt] = true;
      refresh(o.kind === 'good' ? '[data-go="next"]' : null); return;
    }
    if (d.feel !== undefined) { if (s.on[d.feel]) delete s.on[d.feel]; else s.on[d.feel] = true; s.any = Object.keys(s.on).length > 0; refresh('[data-feel="' + d.feel + '"]'); return; }
    if (d.person) { if (s.on[d.person]) delete s.on[d.person]; else s.on[d.person] = true; refresh('[data-person="' + d.person + '"]'); return; }
    if (d.pick !== undefined) {
      if (step.items[+d.pick].right) { s.on[d.pick] = true; s.slip = false; } else s.slip = true;
      refresh(Object.keys(s.on).length === step.items.filter(function (it) { return it.right; }).length ? '[data-go="next"]' : '[data-pick="' + d.pick + '"]'); return;
    }
    if (d.num !== undefined) { s.open[d.num] = !s.open[d.num]; refresh('[data-num="' + d.num + '"]'); return; }
    if (d.key) {
      var want = step.number.charAt(s.typed.length);
      if (d.key === want) { s.typed += d.key; s.slip = false; } else { s.typed = ''; s.slip = true; }
      refresh(s.typed === step.number ? '[data-go="next"]' : '[data-key="' + d.key + '"]'); return;
    }
  });

  document.getElementById('lang').onclick = function () { lang = lang === 'th' ? 'en' : 'th'; refresh(); };
  document.getElementById('help').onclick = function () { if (view.name !== 'help') show({ name: 'help', from: view }); };
  // Leave quickly: replace this page so the Back button does not return here.
  document.getElementById('exit').onclick = function () { window.location.replace('../index.html'); };

  render();
})();
