/* Screens and game flow. */
(function () {
  'use strict';
  var D = TS_DATA, Q = TS_QUESTIONS, S = TS_STORE, I = TS_I18N, Y = TS_SYMBOLS, DN = TS_DANCE, STAGE = TS_STAGE;
  var CLIPS = window.TS_AUDIO || {}; // recorded voice clips, keyed "en|cat" or "th|ช้าง"
  var root = document.getElementById('app');
  var AVATARS = ['cat', 'dog', 'monkey', 'elephant', 'tiger', 'rabbit', 'frog', 'bear', 'pig', 'hen', 'turtle', 'bee'];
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
  function sym(id, cls, label) { return Y.svg(id, cls, label); }
  /** An icon is one of our pictures ("@book") or a short piece of text ("123"). */
  function icon(x) { return x.charAt(0) === '@' ? sym(x.slice(1)) : '<span class="glyph">' + esc(x) + '</span>'; }
  function avatar(a) { return Y.has(a) ? sym(a) : esc(a); }
  function starStr(n) {
    var h = '';
    for (var i = 0; i < 3; i++) h += sym(i < n ? 'star' : 'star-off');
    return h;
  }
  function starCount(n) { return sym('star') + ' ' + n; }
  function gradeLabel(g) { return t('gradeN', { n: g }); }
  function levelGrades(l) {
    return l.g[0] === l.g[1] ? gradeLabel(l.g[0]) : gradeLabel(l.g[0]) + '–' + l.g[1];
  }
  function go(screen) { clearTimeout(st.timer); hush(); stopDance(); st.screen = screen; render(); window.scrollTo(0, 0); }

  // ---------- voice ----------
  // Recorded clips ship with the app, so speech works offline. The device voice is only a fallback.
  var player = null;
  function clipFor(say) { return say ? CLIPS[say.lang.slice(0, 2) + '|' + say.text] : null; }
  function hasVoice(say) { return !!say && (!!clipFor(say) || canSpeak); }
  function hush() {
    try { if (player) { player.onended = player.onerror = null; player.pause(); } } catch (e) { /* ignore */ }
    try { if (canSpeak) speechSynthesis.cancel(); } catch (e) { /* ignore */ }
  }
  function deviceSpeak(say, end) {
    if (!canSpeak) { end(); return; }
    try {
      var u = new SpeechSynthesisUtterance(say.text);
      u.lang = say.lang; u.rate = 0.85; u.onend = end; u.onerror = end;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    } catch (e) { end(); }
  }
  /** Say something aloud; onEnd is called once, when it finishes or cannot play. */
  function speak(say, onEnd) {
    var done = false;
    function end() { if (!done) { done = true; if (onEnd) onEnd(); } }
    if (!say) { end(); return; }
    hush();
    var src = clipFor(say);
    if (!src) { deviceSpeak(say, end); return; }
    try {
      player = player || new Audio();
      player.onended = end;
      player.onerror = function () { deviceSpeak(say, end); };
      player.src = src;
      var pr = player.play();
      if (pr && pr.catch) pr.catch(end);
    } catch (e) { end(); }
  }
  function isEnglish(q) { return !!q.say && q.say.lang.slice(0, 2) === 'en'; }
  /** English is spoken as soon as a question appears, so pupils always hear the word. */
  function presentQuestion() {
    var q = st.round[st.qi];
    if (S.data.sound && isEnglish(q) && q.sayWhen === 'ask') speak(q.say);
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
      sym(S.data.sound ? 'speaker' : 'speaker-off') + '</button>' +
      '<button class="btn ghost" data-a="lang">' + (S.data.lang === 'th' ? 'English' : 'ภาษาไทย') + '</button>' +
      '</header>';
  }

  function pupilName(p) { return p.name || t('pupil'); }

  /** A card that offers to put the app on the home screen, in whatever way this phone allows. */
  function installCard() {
    var state = window.TS_INSTALL ? TS_INSTALL.state() : 'none';
    if (state === 'none' || state === 'installed' || S.data.installHidden) return '';
    var body = state === 'prompt'
      ? '<p>' + t('iPrompt') + '</p><p class="row"><button class="btn primary" data-a="install">' + sym('download') + ' ' + t('iButton') + '</button>'
      : '<p>' + t(state === 'ios' ? 'iIos' : 'iManual') + '</p><p class="row">';
    return '<section class="install" aria-label="' + t('iTitle') + '"><h2>' + t('iTitle') + '</h2>' + body +
      '<button class="btn ghost" data-a="installHide">' + t('iHide') + '</button></p></section>';
  }
  function questCard() {
    return '<a class="card quest-link" href="quest/index.html"><b>' + t('questTitle') + '</b><span class="muted">' + t('questSub') + '</span></a>';
  }

  function vProfiles() {
    var h = header() + '<main><h1>' + t('who') + '</h1><p class="sub">' + t('tagline') + '</p><div class="grid">';
    S.data.pupils.forEach(function (p) {
      h += '<button class="card pupil" data-a="pick" data-id="' + p.id + '">' +
        '<span class="avatar">' + avatar(p.avatar) + '</span><b>' + esc(pupilName(p)) + '</b>' +
        '<span class="muted">' + gradeLabel(p.grade) + ' · ' + starCount(S.totals(p).stars) + '</span></button>';
    });
    h += '<button class="card pupil add" data-a="go" data-to="add"><span class="avatar">' + sym('add') + '</span><b>' + t('addPupil') + '</b></button>';
    h += '</div>' + danceCard('profiles') + installCard();
    return h + '<p class="center"><button class="btn ghost" data-a="go" data-to="teacher">' + sym('teacher') + ' ' + t('teacher') + '</button></p></main>';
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
      h += '<button class="btn pill avatar-pick' + (f.avatar === a ? ' on' : '') + '" data-a="fAvatar" data-v="' + a + '" aria-pressed="' + (f.avatar === a) + '">' + sym(a, '', a) + '</button>';
    });
    h += '</div></div>' + (f.error ? '<p class="error" role="alert">' + t('needName') + '</p>' : '') +
      '<p class="row"><button class="btn primary big" data-a="fSave">' + t('save') + '</button></p></main>';
    return h;
  }

  function vHome() {
    var p = S.current(), tot = S.totals(p);
    var h = header() + '<main><div class="hello"><span class="avatar">' + avatar(p.avatar) + '</span><div><h1>' +
      (p.name ? t('hello', { name: esc(p.name) }) : t('helloNoName')) + '</h1><p class="sub">' + starCount(tot.stars) + ' / ' + S.maxStars() +
      '</p></div></div><div class="grade-row" role="group" aria-label="' + t('myGrade') + '"><span>' + t('myGrade') + '</span>';
    for (var g = 1; g <= 6; g++) {
      h += '<button class="btn pill' + (p.grade === g ? ' on' : '') + '" data-a="setGrade" data-g="' + g + '" aria-pressed="' + (p.grade === g) + '">' + gradeLabel(g) + '</button>';
    }
    h += '</div>' + installCard() + '<p class="sub">' + t('choose') + '</p><div class="grid">';
    D.SUBJECTS.forEach(function (s) {
      h += '<button class="card subject ' + s.id + '" data-a="subject" data-id="' + s.id + '">' +
        '<span class="icon">' + icon(s.icon) + '</span><b>' + L(s.name) + '</b>' +
        '<span class="muted">' + starCount(tot.bySubject[s.id] || 0) + '</span></button>';
    });
    h += '</div>' + questCard() + danceCard('home');
    // The two protective games sit behind one quiet link, so a child who looks for help finds it
    // but it is not the first thing a small child taps.
    return h + '<p class="center"><button class="btn ghost" data-a="go" data-to="profiles">' + t('switchPupil') + '</button>' +
      '<button class="btn ghost" data-a="safety" data-from="home">' + t('staySafe') + '</button></p></main>';
  }

  function safeLinks() {
    return '<a class="card safe-link" href="safe/index.html"><b>' + t('safeTitle') + '</b><span class="muted">' + t('safeSub') + '</span></a>' +
      '<a class="card safe-link" href="body/index.html"><b>' + t('bodyTitle') + '</b><span class="muted">' + t('bodySub') + '</span></a>';
  }
  function vSafety() {
    return header(st.safetyBack || 'home') + '<main class="narrow"><h1>' + t('staySafe') + '</h1><p class="sub">' + t('staySafeLead') + '</p>' +
      safeLinks() + '<p class="safe-call">' + t('staySafeCall') + ' <a href="tel:1387">1387</a> ' + t('or') + ' <a href="tel:1300">1300</a></p></main>';
  }

  function vSubject() {
    var p = S.current();
    var subj = D.SUBJECTS.filter(function (s) { return s.id === st.subject; })[0];
    var h = header('home') + '<main><h1 class="' + subj.id + '-text">' + L(subj.name) + '</h1>';
    Q.ACTIVITIES.filter(function (a) { return a.subject === subj.id; }).forEach(function (a) {
      var rec = Q.recommendedLevel(a, p.grade);
      h += '<section class="activity ' + subj.id + '"><h2><span class="icon">' + icon(a.icon) + '</span> ' + L(a.name) + '</h2><div class="levels">';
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
    if (q.showKind === 'symbol') {
      return '<div class="show symbol">' + sym(q.show) + (q.caption ? '<span class="caption" lang="en">' + esc(q.caption) + '</span>' : '') + '</div>';
    }
    if (q.showKind === 'count') {
      return '<div class="show count" role="img" aria-label="' + esc(L(q.prompt)) + '">' + new Array(q.count + 1).join(sym(q.show)) + '</div>';
    }
    return '<div class="show ' + q.showKind + '">' + esc(q.show) + '</div>';
  }

  function vGame() {
    var q = st.round[st.qi], n = st.round.length, last = st.qi === n - 1;
    var h = '<header class="bar"><button class="btn ghost" data-a="subject" data-id="' + st.act.subject + '">' + sym('close') + ' ' + t('quit') + '</button>' +
      '<span class="spacer"></span><span class="muted">' + t('question', { i: st.qi + 1, n: n }) + ' · ' + starCount(st.score) + '</span></header>' +
      '<div class="progress"><i style="width:' + (100 * (st.qi + (st.answered ? 1 : 0)) / n) + '%"></i></div>' +
      '<main class="narrow game ' + st.act.subject + '"><p class="prompt">' + esc(L(q.prompt)) + '</p>' + showHtml(q);
    // A sentence whose spoken form gives the answer away can only be heard after answering.
    if (hasVoice(q.say) && (q.sayWhen === 'ask' || st.answered)) {
      h += '<p class="center"><button class="btn ghost" data-a="say">' + sym('speaker') + ' ' + t('listen') + '</button></p>';
    }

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
          (q.choiceLang ? ' lang="' + q.choiceLang + '"' : '') + '>' +
          (q.choiceKind === 'symbol' ? sym(c, '', t('picture', { n: j + 1 })) : esc(c)) + '</button>';
      });
      h += '</div>';
    }

    h += '<div class="feedback" role="status" aria-live="polite">';
    if (st.answered) {
      var right = q.kind === 'spell' ? q.word : q.choices[q.answer];
      h += st.ok ? '<p class="ok">' + t('right') + '</p>'
        : '<p class="no">' + t('wrong') + ' <b>' + (q.choiceKind === 'symbol' ? sym(right, 'inline-pic') : esc(right)) + '</b></p>';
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
    h += '<button class="btn big' + (r.stars < 2 ? ' primary' : '') + '" data-a="play" data-id="' + a.id + '" data-level="' + st.level + '">' + sym('replay') + ' ' + t('again') + '</button>' +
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
    var safety = '<h2>' + t('staySafe') + '</h2><p class="sub">' + t('tSafeNote') + '</p>' + safeLinks();
    if (!S.data.pupils.length) return h + '<p>' + t('tNone') + '</p>' + safety + '</main>';
    h += '<div class="table-wrap"><table><thead><tr><th>' + t('name') + '</th><th>' + t('grade') + '</th><th>' + t('tStars') + '</th>';
    D.SUBJECTS.forEach(function (s) { h += '<th>' + L(s.name) + '</th>'; });
    h += '<th>' + t('tRounds') + '</th><th>' + t('tLast') + '</th><th></th></tr></thead><tbody>';
    S.data.pupils.forEach(function (p) {
      var tot = S.totals(p);
      h += '<tr><td>' + avatar(p.avatar) + ' ' + esc(pupilName(p)) + '</td><td>' + gradeLabel(p.grade) + '</td><td>' + starCount(tot.stars) + '</td>';
      D.SUBJECTS.forEach(function (s) { h += '<td>' + (tot.bySubject[s.id] || 0) + '</td>'; });
      h += '<td>' + tot.plays + '</td><td>' + dateStr(tot.last) + '</td>' +
        '<td><button class="btn small danger" data-a="del" data-id="' + p.id + '">' + t('tDelete') + '</button></td></tr>';
    });
    return h + '</tbody></table></div><p><button class="btn primary" data-a="csv">' + sym('download') + ' ' + t('tExport') + '</button></p>' + safety + '</main>';
  }

  /** One row per pupil per level played, for the teacher's spreadsheet. */
  function buildCsv() {
    var rows = [['name', 'grade', 'subject', 'activity', 'level', 'best_score', 'out_of', 'stars', 'rounds', 'last_played']];
    S.data.pupils.forEach(function (p) {
      Object.keys(p.results).sort().forEach(function (key) {
        var parts = key.split(':'), a = Q.byId[parts[0]], r = p.results[key];
        if (!a) return;
        rows.push([pupilName(p), p.grade, a.subject, L(a.name), parts[1], r.best, Q.ROUND_SIZE, r.stars, r.plays,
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

  // ---------- dance ----------
  // A dance is for the whole class on one screen, so it needs no pupil and earns no stars.
  var dancing = null;
  function stopDance() { if (dancing) { dancing.stop(); dancing = null; } }
  function danceCard(from) {
    return '<button class="card dance" data-a="dance" data-from="' + from + '"><span class="icon">' + sym('music') + '</span>' +
      '<span><b>' + t('dance') + '</b><span class="muted">' + t('danceCard') + '</span></span></button>';
  }
  function danceSettings() {
    if (!S.data.dance) { var p = S.current(); S.data.dance = DN.defaults(p ? p.grade : 2); }
    return S.data.dance;
  }
  function pills(label, key, list, text) {
    var cur = danceSettings()[key];
    return '<div class="field"><span>' + label + '</span><div class="row">' + list.map(function (o) {
      var v = o.id === undefined ? o : o.id;
      return '<button class="btn pill' + (cur === v ? ' on' : '') + '" data-a="dSet" data-k="' + key + '" data-v="' + v + '" aria-pressed="' + (cur === v) + '">' + text(o) + '</button>';
    }).join('') + '</div></div>';
  }
  function vDance() {
    var d = danceSettings();
    var h = header(st.danceBack || 'profiles') + '<main><h1 class="dance-text">' + sym('music') + ' ' + t('dance') + '</h1><p class="sub">' + t('danceSub') + '</p>' +
      '<div class="field"><span>' + t('dMode') + '</span><div class="grid modes">';
    DN.MODES.forEach(function (m) {
      h += '<button class="card mode' + (d.mode === m.id ? ' on' : '') + '" data-a="dSet" data-k="mode" data-v="' + m.id + '" aria-pressed="' + (d.mode === m.id) + '">' +
        '<span class="icon">' + icon(m.icon) + '</span><b>' + L(m.name) + '</b><span class="muted">' + L(m.about) + '</span></button>';
    });
    h += '</div></div>';
    if (d.mode === 'count') {
      h += pills(t('dLevel'), 'level', DN.COUNT_LEVELS, function (l) { return L(l.name) + ' <span class="muted">' + levelGrades(l) + '</span>'; }) +
        pills(t('dCountLang'), 'countLang', DN.COUNT_LANGS, function (l) { return L(l.name); });
    }
    h += pills(t('dSong'), 'song', DN.SONGS, function (s) { return L(s.name); }) +
      pills(t('dSpeed'), 'speed', DN.SPEEDS, function (s) { return L(s.name); }) +
      pills(t('dLength'), 'minutes', DN.MINUTES, function (n) { return t('dMin', { n: n }); });
    if (!S.data.sound) h += '<p class="error">' + t('dSoundOff') + ' <button class="btn small" data-a="sound">' + sym('speaker') + ' ' + t('dSoundOn') + '</button></p>';
    return h + '<p class="center"><button class="btn primary big start" data-a="dStart">' + sym('play') + ' ' + t('dStart') + '</button></p></main>';
  }
  function vDancing() { return '<div id="stage"></div>'; }
  function vDanced() {
    return header(st.danceBack || 'profiles') + '<main class="narrow center"><div class="bigstars">' + sym('star') + sym('star') + sym('star') + '</div>' +
      '<h1>' + t('dDone') + '</h1><p class="sub">' + t('dDoneSub') + '</p><div class="stack">' +
      '<button class="btn primary big" data-a="dStart">' + sym('replay') + ' ' + t('dAgain') + '</button>' +
      '<button class="btn big" data-a="go" data-to="dance">' + t('dChange') + '</button></div></main>';
  }

  var views = { profiles: vProfiles, add: vAdd, home: vHome, subject: vSubject, game: vGame, result: vResult, teacher: vTeacher,
    dance: vDance, dancing: vDancing, danced: vDanced, safety: vSafety };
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
    var q = st.round[st.qi], qi = st.qi;
    function advance(ms) {
      if (!ok) return;
      clearTimeout(st.timer);
      st.timer = setTimeout(function () { if (st.screen === 'game' && st.qi === qi) actions.next(); }, ms);
    }
    if (S.data.sound && isEnglish(q) && q.sayWhen === 'answer' && clipFor(q.say)) {
      // Let the chime finish, say the full English sentence, then move on.
      advance(8000); // safety net if the clip never reports that it ended
      setTimeout(function () {
        if (st.screen === 'game' && st.qi === qi && st.answered) speak(q.say, function () { advance(700); });
      }, 450);
      return;
    }
    advance(1100);
  }

  var actions = {
    go: function (d) {
      if (d.to === 'add') st.form = { name: '', grade: 1, avatar: AVATARS[0], error: false };
      go(d.to);
    },
    lang: function () { keepName(); S.data.lang = S.data.lang === 'th' ? 'en' : 'th'; S.save(); render(); },
    sound: function () { keepName(); S.data.sound = !S.data.sound; S.save(); render(); },
    pick: function (d) { S.data.current = d.id; S.save(); go('home'); },
    safety: function (d) { st.safetyBack = d.from; go('safety'); },
    setGrade: function (d) {
      S.current().grade = +d.g; S.save(); render();
      var on = root.querySelector('.grade-row .on'); if (on) on.focus();
    },
    install: function () { TS_INSTALL.install(); },
    installHide: function () { S.data.installHidden = true; S.save(); render(); },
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
    dance: function (d) { st.danceBack = d.from; go('dance'); },
    dSet: function (d) {
      danceSettings()[d.k] = d.k === 'minutes' ? +d.v : d.v;
      S.save(); render();
      var on = root.querySelector('[data-k="' + d.k + '"].on'); if (on) on.focus();
    },
    dStart: function () {
      go('dancing'); // the stage must start inside this tap, or phones will not let it play sound
      dancing = STAGE.start(document.getElementById('stage'), DN.plan(danceSettings()), {
        sound: !!S.data.sound,
        text: { quit: t('quit'), pause: t('dPause'), resume: t('dResume'), next: t('dNext'), full: t('dFull') },
        onDone: function () { dancing = null; go('danced'); },
        onQuit: function () { dancing = null; go('dance'); }
      });
    },
    play: function (d) {
      st.act = Q.byId[d.id]; st.level = +d.level;
      st.round = Q.makeRound(d.id, st.level);
      st.qi = 0; st.score = 0; st.answered = false; st.picked = [];
      go('game');
      presentQuestion();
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
        presentQuestion();
        return;
      }
      st.result = S.record(S.current(), st.act.id, st.level, st.score, st.round.length);
      go('result');
    },
    del: function (d) {
      var p = S.data.pupils.filter(function (x) { return x.id === d.id; })[0];
      if (p && window.confirm(t('tConfirm', { name: pupilName(p) }))) { S.removePupil(p.id); render(); }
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
    // Also fetch the quest game now, so one visit makes both work offline.
    navigator.serviceWorker.register('quest/sw.js', { scope: 'quest/' }).catch(function () { /* optional */ });
  }
  if (window.TS_INSTALL) TS_INSTALL.onChange(function () { if (st.screen === 'home' || st.screen === 'profiles') render(); });

  // Open and play: a first-time pupil needs no name or sign-up. A device shared by several pupils asks who is learning.
  if (!S.data.pupils.length) S.addPupil('', 1, AVATARS[0]);
  if (S.data.pupils.length === 1) { S.data.current = S.data.pupils[0].id; st.screen = 'home'; }
  else st.screen = 'profiles';
  render();
})();
