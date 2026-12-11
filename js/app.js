/* Screens and game flow. */
(function () {
  'use strict';
  var D = TS_DATA, Q = TS_QUESTIONS, S = TS_STORE, I = TS_I18N;
  var root = document.getElementById('app');
  var AVATARS = ['🐱', '🐶', '🐵', '🐘', '🐯', '🐰', '🐸', '🐼', '🐷', '🐔', '🐢', '🐝'];
  var canSpeak = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

  var st = { screen: 'profiles', timer: 0 };

  // ---------- small helpers ----------
  function t(key, vars) {
    var s = (I[S.data.lang] || I.th)[key] || key;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.replace('{' + k + '}', vars[k]); });
    return s;
  }
  function L(o) { return o[S.data.lang] || o.th; }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function starStr(n) { return '★★★'.slice(0, n) + '☆☆☆'.slice(0, 3 - n); }
  function gradeLabel(g) { return t('gradeN', { n: g }); }
  function levelGrades(l) {
    return l.g[0] === l.g[1] ? gradeLabel(l.g[0]) : gradeLabel(l.g[0]) + '–' + l.g[1];
  }
  function go(screen) { clearTimeout(st.timer); st.screen = screen; render(); window.scrollTo(0, 0); }

  function speak(say) {
    if (!canSpeak || !say) return;
    try {
      var u = new SpeechSynthesisUtterance(say.text);
      u.lang = say.lang; u.rate = 0.85;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    } catch (e) { /* speech is optional */ }
  }

  var audioCtx = null;
  function beep(ok) {
    if (!S.data.sound) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = audioCtx || new AC();
      var notes = ok ? [660, 880] : [220];
      notes.forEach(function (f, i) {
        var o = audioCtx.createOscillator(), g = audioCtx.createGain(), at = audioCtx.currentTime + i * 0.12;
        o.frequency.value = f; o.type = ok ? 'sine' : 'triangle';
        g.gain.setValueAtTime(0.15, at);
        g.gain.exponentialRampToValueAtTime(0.001, at + 0.25);
        o.connect(g); g.connect(audioCtx.destination);
        o.start(at); o.stop(at + 0.25);
      });
    } catch (e) { /* sound is optional */ }
  }

  // ---------- screens ----------
  function header(backTo) {
    return '<header class="bar">' +
      (backTo ? '<button class="btn ghost" data-a="go" data-to="' + backTo + '">‹ ' + t('back') + '</button>'
        : '<span class="brand">' + t('appName') + '</span>') +
      '<span class="spacer"></span>' +
      '<button class="btn ghost" data-a="sound" aria-label="' + t('sound') + '" aria-pressed="' + !!S.data.sound + '">' +
      (S.data.sound ? '🔊' : '🔇') + '</button>' +
      '<button class="btn ghost" data-a="lang">' + (S.data.lang === 'th' ? 'English' : 'ภาษาไทย') + '</button>' +
      '</header>';
  }

  function vProfiles() {
    var h = header() + '<main><h1>' + t('who') + '</h1><p class="sub">' + t('tagline') + '</p><div class="grid">';
    S.data.pupils.forEach(function (p) {
      h += '<button class="card pupil" data-a="pick" data-id="' + p.id + '">' +
        '<span class="avatar">' + p.avatar + '</span><b>' + esc(p.name) + '</b>' +
        '<span class="muted">' + gradeLabel(p.grade) + ' · ★ ' + S.totals(p).stars + '</span></button>';
    });
    h += '<button class="card pupil add" data-a="go" data-to="add"><span class="avatar">＋</span><b>' + t('addPupil') + '</b></button>';
    return h + '</div><p class="center"><button class="btn ghost" data-a="go" data-to="teacher">👩‍🏫 ' + t('teacher') + '</button></p></main>';
  }

  function vAdd() {
    var f = st.form;
    var h = header('profiles') + '<main class="narrow"><h1>' + t('addPupil') + '</h1>' +
      '<label class="field"><span>' + t('name') + '</span>' +
      '<input id="name" type="text" maxlength="20" autocomplete="off" placeholder="' + t('namePh') + '" value="' + esc(f.name) + '"></label>' +
      '<div class="field"><span>' + t('grade') + '</span><div class="row">';
    for (var g = 1; g <= 6; g++) {
      h += '<button class="btn pill' + (f.grade === g ? ' on' : '') + '" data-a="fGrade" data-g="' + g + '" aria-pressed="' + (f.grade === g) + '">' + gradeLabel(g) + '</button>';
    }
    h += '</div></div><div class="field"><span>' + t('avatar') + '</span><div class="row">';
    AVATARS.forEach(function (a) {
      h += '<button class="btn pill avatar-pick' + (f.avatar === a ? ' on' : '') + '" data-a="fAvatar" data-v="' + a + '" aria-pressed="' + (f.avatar === a) + '">' + a + '</button>';
    });
    h += '</div></div>' + (f.error ? '<p class="error" role="alert">' + t('needName') + '</p>' : '') +
      '<p class="row"><button class="btn primary big" data-a="fSave">' + t('save') + '</button></p></main>';
    return h;
  }

  function vHome() {
    var p = S.current(), tot = S.totals(p);
    var h = header() + '<main><div class="hello"><span class="avatar">' + p.avatar + '</span><div><h1>' +
      t('hello', { name: esc(p.name) }) + '</h1><p class="sub">' + gradeLabel(p.grade) + ' · ★ ' + tot.stars + ' / ' + S.maxStars() +
      '</p></div></div><p class="sub">' + t('choose') + '</p><div class="grid">';
    D.SUBJECTS.forEach(function (s) {
      h += '<button class="card subject ' + s.id + '" data-a="subject" data-id="' + s.id + '">' +
        '<span class="icon">' + s.icon + '</span><b>' + L(s.name) + '</b>' +
        '<span class="muted">★ ' + (tot.bySubject[s.id] || 0) + '</span></button>';
    });
    return h + '</div><p class="center"><button class="btn ghost" data-a="go" data-to="profiles">' + t('switchPupil') + '</button></p></main>';
  }

  function vSubject() {
    var p = S.current();
    var subj = D.SUBJECTS.filter(function (s) { return s.id === st.subject; })[0];
    var h = header('home') + '<main><h1 class="' + subj.id + '-text">' + L(subj.name) + '</h1>';
    Q.ACTIVITIES.filter(function (a) { return a.subject === subj.id; }).forEach(function (a) {
      var rec = Q.recommendedLevel(a, p.grade);
      h += '<section class="activity ' + subj.id + '"><h2><span class="icon">' + a.icon + '</span> ' + L(a.name) + '</h2><div class="levels">';
      a.levels.forEach(function (l, i) {
        var r = S.result(p, a.id, i + 1);
        h += '<button class="btn level' + (rec === i + 1 ? ' rec' : '') + '" data-a="play" data-id="' + a.id + '" data-level="' + (i + 1) + '">' +
          '<b>' + t('level', { n: i + 1 }) + ' · ' + L(l.name) + '</b>' +
          '<span class="muted">' + levelGrades(l) + (rec === i + 1 ? ' · ' + t('forYou') : '') + '</span>' +
          '<span class="stars" aria-label="' + (r ? r.stars : 0) + ' / 3">' + starStr(r ? r.stars : 0) + '</span></button>';
      });
      h += '</div></section>';
    });
    return h + '</main>';
  }

  function showHtml(q) {
    if (q.showKind === 'color') return '<div class="show"><span class="swatch" style="background:' + q.show + '"></span></div>';
    if (!q.show) return '';
    return '<div class="show ' + q.showKind + '">' + esc(q.show) + '</div>';
  }

  function vGame() {
    var q = st.round[st.qi], n = st.round.length, last = st.qi === n - 1;
    var h = '<header class="bar"><button class="btn ghost" data-a="subject" data-id="' + st.act.subject + '">✕ ' + t('quit') + '</button>' +
      '<span class="spacer"></span><span class="muted">' + t('question', { i: st.qi + 1, n: n }) + ' · ★ ' + st.score + '</span></header>' +
      '<div class="progress"><i style="width:' + (100 * (st.qi + (st.answered ? 1 : 0)) / n) + '%"></i></div>' +
      '<main class="narrow game ' + st.act.subject + '"><p class="prompt">' + esc(L(q.prompt)) + '</p>' + showHtml(q);
    if (canSpeak && q.say) h += '<p class="center"><button class="btn ghost" data-a="say">🔊 ' + t('listen') + '</button></p>';

    if (q.kind === 'spell') {
      h += '<p class="center muted">' + t('means') + ' “' + esc(q.hint) + '”</p><div class="slots">';
      for (var i = 0; i < q.word.length; i++) {
        var pi = st.picked[i];
        h += '<button class="slot" data-a="unpick" data-i="' + i + '"' + (pi === undefined || st.answered ? ' disabled' : '') + '>' +
          (pi === undefined ? '&nbsp;' : esc(q.letters[pi])) + '</button>';
      }
      h += '</div><div class="tiles">';
      q.letters.forEach(function (ch, j) {
        var used = st.picked.indexOf(j) >= 0;
        h += '<button class="tile" data-a="tile" data-i="' + j + '"' + (used || st.answered ? ' disabled' : '') + '>' + esc(ch) + '</button>';
      });
      h += '</div>';
    } else {
      h += '<div class="choices n' + q.choices.length + '">';
      q.choices.forEach(function (c, j) {
        var cls = 'btn choice' + (q.choiceKind ? ' ' + q.choiceKind : '');
        if (st.answered) cls += j === q.answer ? ' good' : j === st.chosen ? ' bad' : ' dim';
        h += '<button class="' + cls + '" data-a="choose" data-i="' + j + '"' + (st.answered ? ' disabled' : '') +
          (q.choiceLang ? ' lang="' + q.choiceLang + '"' : '') + '>' + esc(c) + '</button>';
      });
      h += '</div>';
    }

    h += '<div class="feedback" role="status" aria-live="polite">';
    if (st.answered) {
      var right = q.kind === 'spell' ? q.word : q.choices[q.answer];
      h += st.ok ? '<p class="ok">' + t('right') + '</p>' : '<p class="no">' + t('wrong') + ' <b>' + esc(right) + '</b></p>';
      h += '<button class="btn primary big" data-a="next">' + (last ? t('finish') : t('next')) + ' ›</button>';
    }
    return h + '</div></main>';
  }

  function vResult() {
    var r = st.result, a = st.act;
    var h = header() + '<main class="narrow center"><div class="bigstars" aria-label="' + r.stars + ' / 3">' + starStr(r.stars) + '</div>' +
      '<h1>' + t('r' + r.stars) + '</h1><p class="sub">' + t('score', { s: st.score, n: st.round.length }) + '</p>' +
      (r.newBest ? '<p class="ok">' + t('newBest') + '</p>' : '') + '<div class="stack">';
    if (r.stars >= 2 && st.level < a.levels.length) {
      h += '<button class="btn primary big" data-a="play" data-id="' + a.id + '" data-level="' + (st.level + 1) + '">' + t('nextLevel') + ' ›</button>';
    }
    h += '<button class="btn big' + (r.stars < 2 ? ' primary' : '') + '" data-a="play" data-id="' + a.id + '" data-level="' + st.level + '">↻ ' + t('again') + '</button>' +
      '<button class="btn big" data-a="subject" data-id="' + a.subject + '">' + t('otherGames') + '</button></div></main>';
    return h;
  }

  function dateStr(ms) {
    if (!ms) return t('never');
    try { return new Date(ms).toLocaleDateString(S.data.lang === 'th' ? 'th-TH' : 'en-GB'); }
    catch (e) { return new Date(ms).toDateString(); }
  }

  function vTeacher() {
    var h = header('profiles') + '<main><h1>' + t('tTitle') + '</h1><p class="sub">' + t('tNote') + '</p>';
    if (!S.data.pupils.length) return h + '<p>' + t('tNone') + '</p></main>';
    h += '<div class="table-wrap"><table><thead><tr><th>' + t('name') + '</th><th>' + t('grade') + '</th><th>' + t('tStars') + '</th>';
    D.SUBJECTS.forEach(function (s) { h += '<th>' + L(s.name) + '</th>'; });
    h += '<th>' + t('tRounds') + '</th><th>' + t('tLast') + '</th><th></th></tr></thead><tbody>';
    S.data.pupils.forEach(function (p) {
      var tot = S.totals(p);
      h += '<tr><td>' + p.avatar + ' ' + esc(p.name) + '</td><td>' + gradeLabel(p.grade) + '</td><td>★ ' + tot.stars + '</td>';
      D.SUBJECTS.forEach(function (s) { h += '<td>' + (tot.bySubject[s.id] || 0) + '</td>'; });
      h += '<td>' + tot.plays + '</td><td>' + dateStr(tot.last) + '</td>' +
        '<td><button class="btn small danger" data-a="del" data-id="' + p.id + '">' + t('tDelete') + '</button></td></tr>';
    });
    return h + '</tbody></table></div><p><button class="btn primary" data-a="csv">⬇ ' + t('tExport') + '</button></p></main>';
  }

  /** One row per pupil per level played, for the teacher's spreadsheet. */
  function buildCsv() {
    var rows = [['name', 'grade', 'subject', 'activity', 'level', 'best_score', 'out_of', 'stars', 'rounds', 'last_played']];
    S.data.pupils.forEach(function (p) {
      Object.keys(p.results).sort().forEach(function (key) {
        var parts = key.split(':'), a = Q.byId[parts[0]], r = p.results[key];
        if (!a) return;
        rows.push([p.name, p.grade, a.subject, L(a.name), parts[1], r.best, Q.ROUND_SIZE, r.stars, r.plays,
          new Date(r.last).toISOString().slice(0, 10)]);
      });
    });
    return rows.map(function (r) {
      return r.map(function (c) {
        c = String(c);
        if (/^[=+\-@]/.test(c)) c = "'" + c; // keep spreadsheets from running a name as a formula
        return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c;
      }).join(',');
    }).join('\r\n');
  }

  var views = { profiles: vProfiles, add: vAdd, home: vHome, subject: vSubject, game: vGame, result: vResult, teacher: vTeacher };
  function render() {
    if (!S.current() && ['home', 'subject', 'game', 'result'].indexOf(st.screen) >= 0) st.screen = 'profiles';
    document.documentElement.lang = S.data.lang;
    document.title = t('appName');
    root.innerHTML = views[st.screen]();
  }

  // ---------- actions ----------
  function keepName() { var el = document.getElementById('name'); if (el) st.form.name = el.value; }
  function finishAnswer(ok) {
    st.answered = true; st.ok = ok;
    if (ok) st.score++;
    beep(ok);
    render();
    var nextBtn = root.querySelector('[data-a="next"]');
    if (nextBtn) nextBtn.focus();
    if (ok) st.timer = setTimeout(actions.next, 1100);
  }

  var actions = {
    go: function (d) {
      if (d.to === 'add') st.form = { name: '', grade: 1, avatar: AVATARS[0], error: false };
      go(d.to);
    },
    lang: function () { keepName(); S.data.lang = S.data.lang === 'th' ? 'en' : 'th'; S.save(); render(); },
    sound: function () { keepName(); S.data.sound = !S.data.sound; S.save(); render(); },
    pick: function (d) { S.data.current = d.id; S.save(); go('home'); },
    fGrade: function (d) { keepName(); st.form.grade = +d.g; render(); },
    fAvatar: function (d) { keepName(); st.form.avatar = d.v; render(); },
    fSave: function () {
      keepName();
      var name = st.form.name.trim();
      if (!name) { st.form.error = true; render(); document.getElementById('name').focus(); return; }
      S.addPupil(name, st.form.grade, st.form.avatar);
      go('home');
    },
    subject: function (d) { st.subject = d.id; go('subject'); },
    play: function (d) {
      st.act = Q.byId[d.id]; st.level = +d.level;
      st.round = Q.makeRound(d.id, st.level);
      st.qi = 0; st.score = 0; st.answered = false; st.picked = [];
      go('game');
    },
    say: function () { speak(st.round[st.qi].say); },
    choose: function (d) {
      if (st.answered) return;
      st.chosen = +d.i;
      finishAnswer(st.chosen === st.round[st.qi].answer);
    },
    tile: function (d) {
      var q = st.round[st.qi];
      if (st.answered || st.picked.indexOf(+d.i) >= 0) return;
      st.picked.push(+d.i);
      if (st.picked.length < q.word.length) { render(); return; }
      finishAnswer(st.picked.map(function (i) { return q.letters[i]; }).join('') === q.word);
    },
    unpick: function (d) { if (!st.answered) { st.picked = st.picked.slice(0, +d.i); render(); } },
    next: function () {
      clearTimeout(st.timer);
      if (st.screen !== 'game' || !st.answered) return;
      if (st.qi < st.round.length - 1) {
        st.qi++; st.answered = false; st.picked = [];
        render();
        return;
      }
      st.result = S.record(S.current(), st.act.id, st.level, st.score, st.round.length);
      go('result');
    },
    del: function (d) {
      var p = S.data.pupils.filter(function (x) { return x.id === d.id; })[0];
      if (p && window.confirm(t('tConfirm', { name: p.name }))) { S.removePupil(p.id); render(); }
    },
    csv: function () {
      var blob = new Blob(['﻿' + buildCsv()], { type: 'text/csv;charset=utf-8' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'rian-sanuk-progress.csv';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    }
  };

  root.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-a]') : null;
    if (el && !el.disabled && actions[el.dataset.a]) actions[el.dataset.a](el.dataset);
  });
  root.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.id === 'name') actions.fSave();
  });

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register('sw.js').catch(function () { /* offline cache is optional */ });
  }

  st.screen = 'profiles'; // shared devices: always ask who is learning
  render();
})();
