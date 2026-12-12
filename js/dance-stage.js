/* The dance stage: draws the dancers, plays the music (made by the device, no music files),
   says the words and keeps everything on the beat. The plan of the dance comes from js/dance.js. */
(function (root) {
  'use strict';
  var DN = root.TS_DANCE, Y = root.TS_SYMBOLS;
  var CLIPS = root.TS_AUDIO || {};
  var K = '#4a3728', SKIN = '#f3c9a0';
  var NS = 'http://www.w3.org/2000/svg';

  // ---------- dancers ----------
  var CAST = [
    { x: -56, y: -8, scale: 0.8, shirt: '#4dabf7', shorts: '#1c4f82', hair: 'short' },
    { x: 56, y: -8, scale: 0.8, shirt: '#69db7c', shorts: '#8a5a33', hair: 'tail' },
    { x: 0, y: 0, scale: 1, shirt: '#ff922b', shorts: '#1864ab', hair: 'buns' } // drawn last: in front
  ];
  var LIMBS = ['legL', 'legR', 'armL', 'armR'];
  var POINTS = ['hipL', 'kneeL', 'footL', 'hipR', 'kneeR', 'footR', 'shL', 'elL', 'haL', 'shR', 'elR', 'haR', 'neck', 'head'];

  function line(cls, color, w) {
    return '<polyline class="' + cls + '" fill="none" stroke="' + color + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function limb(name, color, w) { return line(name + ' rim', K, w + 2.6) + line(name, color, w); }
  function hair(kind, back) {
    var h = '<circle r="14" fill="' + K + '"/>';
    if (kind === 'buns') h += '<circle cx="-13" cy="-9" r="5.5" fill="' + K + '"/><circle cx="13" cy="-9" r="5.5" fill="' + K + '"/>';
    if (kind === 'tail') h += '<path d="M' + (back ? -4 : 9) + ' -10 q14 2 12 20 q-6 -4 -9 -12 z" fill="' + K + '"/>';
    return h;
  }
  function dancerSvg(c) {
    return '<g transform="translate(' + c.x + ' ' + c.y + ') scale(' + c.scale + ')">' +
      '<ellipse class="shade" cy="1.5" rx="20" ry="3.6" fill="#000" opacity=".13"/>' +
      '<g class="fig">' +
      limb('legL', SKIN, 6.2) + limb('legR', SKIN, 6.2) +
      line('shortL', c.shorts, 9.4) + line('shortR', c.shorts, 9.4) +
      '<ellipse class="shoeL" rx="5.6" ry="3.2" fill="#fff" stroke="' + K + '" stroke-width="1.6"/>' +
      '<ellipse class="shoeR" rx="5.6" ry="3.2" fill="#fff" stroke="' + K + '" stroke-width="1.6"/>' +
      '<polygon class="torso rim" fill="' + K + '" stroke="' + K + '" stroke-width="11" stroke-linejoin="round"/>' +
      '<polygon class="torso" fill="' + c.shirt + '" stroke="' + c.shirt + '" stroke-width="8.2" stroke-linejoin="round"/>' +
      '<g class="headg">' + hair(c.hair, false) +
      '<g class="face"><path d="M-12.4 -3 Q-12 12.5 0 12.6 Q12 12.5 12.4 -3 Q5 -7.5 0 -5.5 Q-6 -8 -12.4 -3 Z" fill="' + SKIN + '"/>' +
      '<circle cx="-5" cy="2" r="1.7" fill="' + K + '"/><circle cx="5" cy="2" r="1.7" fill="' + K + '"/>' +
      '<circle cx="-8.4" cy="6" r="2.1" fill="#f7a8a0" opacity=".8"/><circle cx="8.4" cy="6" r="2.1" fill="#f7a8a0" opacity=".8"/>' +
      '<path d="M-4 6.6 Q0 11 4 6.6 Z" fill="#fff" stroke="' + K + '" stroke-width="1.3" stroke-linejoin="round"/></g>' +
      '<g class="backhead" visibility="hidden">' + hair(c.hair, true) + '</g></g>' +
      limb('armL', SKIN, 5) + limb('armR', SKIN, 5) +
      limb('sleeveL', c.shirt, 6.6) + limb('sleeveR', c.shirt, 6.6) +
      '</g></g>';
  }
  function stageSvg() {
    return '<svg class="dancers" viewBox="-92 -132 184 142" preserveAspectRatio="xMidYMax meet" aria-hidden="true">' +
      '<rect x="-2000" y="-9" width="4000" height="19" fill="#4a3728" opacity=".14"/>' +
      CAST.map(dancerSvg).join('') + '</svg>';
  }

  function pts() { // "x,y x,y" for a polyline
    var s = '';
    for (var i = 0; i < arguments.length; i++) s += (i ? ' ' : '') + arguments[i].x.toFixed(1) + ',' + arguments[i].y.toFixed(1);
    return s;
  }
  function mix(a, b, t) { return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }; }
  function all(el, sel) { return Array.prototype.slice.call(el.querySelectorAll(sel)); }

  /** Draws one set of joints (from TS_DANCE.joints) on every dancer. */
  function Dancers(svg) {
    var figs = all(svg, '.fig').map(function (fig) {
      var q = function (sel) { return all(fig, sel); };
      return { fig: fig, shade: fig.parentNode.querySelector('.shade'), legL: q('.legL'), legR: q('.legR'), armL: q('.armL'), armR: q('.armR'),
        shortL: q('.shortL'), shortR: q('.shortR'), sleeveL: q('.sleeveL'), sleeveR: q('.sleeveR'), torso: q('.torso'),
        shoeL: q('.shoeL')[0], shoeR: q('.shoeR')[0], head: q('.headg')[0], face: q('.face')[0], backhead: q('.backhead')[0] };
    });
    function set(list, value) { for (var i = 0; i < list.length; i++) list[i].setAttribute('points', value); }
    return function draw(j) {
      var cx = (j.hipL.x + j.hipR.x) / 2, sx = Math.abs(j.scaleX) < 0.3 ? (j.scaleX < 0 ? -0.3 : 0.3) : j.scaleX; // never thinner than a child seen from the side
      var lift = Math.max(0, -Math.max(j.footL.y, j.footR.y)); // both feet off the ground: the shadow shrinks
      figs.forEach(function (f) {
        f.fig.setAttribute('transform', 'translate(' + cx.toFixed(1) + ' 0) scale(' + sx.toFixed(3) + ' 1) translate(' + (-cx).toFixed(1) + ' 0)');
        ['L', 'R'].forEach(function (S) {
          var hip = j['hip' + S], knee = j['knee' + S], foot = j['foot' + S], sh = j['sh' + S], el = j['el' + S], ha = j['ha' + S];
          set(f['leg' + S], pts(hip, knee, foot));
          set(f['short' + S], pts(hip, mix(hip, knee, 0.5)));
          set(f['arm' + S], pts(sh, el, ha));
          set(f['sleeve' + S], pts(sh, mix(sh, el, 0.45)));
          f['shoe' + S].setAttribute('cx', (foot.x + (S === 'L' ? -1.6 : 1.6)).toFixed(1));
          f['shoe' + S].setAttribute('cy', (foot.y - 1).toFixed(1));
        });
        set(f.torso, pts(j.shL, j.shR, mix(j.hipR, j.hipL, -0.25), mix(j.hipL, j.hipR, -0.25)));
        f.head.setAttribute('transform', 'translate(' + j.head.x.toFixed(1) + ' ' + j.head.y.toFixed(1) + ') rotate(' + j.tilt.toFixed(1) + ')');
        f.face.setAttribute('visibility', j.back ? 'hidden' : 'visible');
        f.backhead.setAttribute('visibility', j.back ? 'visible' : 'hidden');
        f.shade.setAttribute('cx', cx.toFixed(1));
        f.shade.setAttribute('rx', (20 - Math.min(9, lift * 0.5)).toFixed(1));
      });
    };
  }

  // ---------- music ----------
  function hz(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }

  /** Plays a song's drums, bass and tune. on(beat) says whether there is music at that beat. */
  function Music(ctx, song, bpm, totalBeats, on, loud) {
    var stepDur = 60 / bpm / 4, t0 = ctx.currentTime + 0.12, next = 0, timer = 0;
    var master = ctx.createGain(), bus = ctx.createGain();
    master.gain.value = loud ? 0.9 : 0;
    bus.connect(master);
    try { // keeps loud moments from crackling on small speakers
      var comp = ctx.createDynamicsCompressor();
      master.connect(comp); comp.connect(ctx.destination);
    } catch (e) { master.connect(ctx.destination); }
    var noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.5), ctx.sampleRate), data = noise.getChannelData(0);
    for (var i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

    function env(at, peak, len) {
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(peak, at + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, at + len);
      g.connect(bus);
      return g;
    }
    function tone(at, type, freq, peak, len, slideTo) {
      var o = ctx.createOscillator();
      o.type = type;
      o.frequency.setValueAtTime(freq, at);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, at + len * 0.6);
      o.connect(env(at, peak, len));
      o.start(at); o.stop(at + len + 0.05);
    }
    function hiss(at, kind, freq, peak, len) {
      var s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
      s.buffer = noise; f.type = kind; f.frequency.value = freq;
      s.connect(f); f.connect(env(at, peak, len));
      s.start(at); s.stop(at + len + 0.05);
    }
    function lead(at, midi) {
      if (song.lead === 'square') { tone(at, 'square', hz(midi), 0.09, 0.2); tone(at, 'sine', hz(midi), 0.12, 0.24); return; }
      tone(at, 'sine', hz(midi), 0.34, 0.42); tone(at, 'sine', hz(midi) * 4, 0.07, 0.09); // a wooden bar: a round note with a short knock
    }
    function hit(pat, st) { return pat && pat.charAt(st) === 'x'; }
    function step(n, at) {
      var bar = Math.floor(n / 16), st = n % 16;
      if (hit(song.kick, st)) tone(at, 'sine', 150, 0.95, 0.24, 45);
      if (hit(song.snare, st)) { hiss(at, 'highpass', 1400, 0.3, 0.15); tone(at, 'triangle', 190, 0.2, 0.09); }
      if (hit(song.hat, st)) hiss(at, 'highpass', 7000, 0.1, 0.05);
      if (hit(song.clap, st)) hiss(at, 'bandpass', 1500, 0.34, 0.11);
      if (hit(song.bassPat, st)) tone(at, 'triangle', hz(song.root - 24 + song.bass[bar % song.bass.length]), 0.42, 0.26);
      if (bar >= 2 && st % 2 === 0) { // two bars of drums first, then the tune comes in
        var ch = song.mel[(bar - 2) % song.mel.length].charAt(st / 2);
        if (ch >= '0' && ch <= '9') lead(at, DN.melNote(song, +ch));
      }
    }
    function pump() {
      var now = ctx.currentTime;
      while (next < totalBeats * 4 && t0 + next * stepDur < now + 0.25) {
        var at = t0 + next * stepDur;
        if (at > now - 0.03 && on(next / 4)) step(next, at); // a step we are too late for is left out
        next++;
      }
    }
    return {
      /** Seconds until beat 0 when this is called straight after it is made. */
      lead: 0.12,
      start: function () { pump(); timer = setInterval(pump, 40); },
      duck: function (down) {
        try { bus.gain.cancelScheduledValues(ctx.currentTime); bus.gain.setTargetAtTime(down ? 0.3 : 1, ctx.currentTime, 0.06); } catch (e) { /* ignore */ }
      },
      cheer: function () { [0, 4, 7, 12].forEach(function (s, i) { lead(ctx.currentTime + 0.05 + i * 0.07, song.root + 12 + s); }); },
      stop: function () { clearInterval(timer); try { master.gain.setTargetAtTime(0, ctx.currentTime, 0.03); } catch (e) { /* ignore */ } }
    };
  }

  // ---------- voice ----------
  /** Says lines one after another; a new call cuts off the one before. */
  function Voice(enabled, onTalk) {
    var player = null, token = 0, canSpeak = 'speechSynthesis' in root && 'SpeechSynthesisUtterance' in root;
    function src(l) { return CLIPS[l.lang + '|' + l.text]; }
    function hush() {
      token++;
      try { if (player) { player.onended = player.onerror = null; player.pause(); } } catch (e) { /* ignore */ }
      try { if (canSpeak) root.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
    }
    function say(lines, rate) {
      if (!enabled) return;
      hush();
      var mine = token, i = 0;
      onTalk(true);
      (function nextLine() {
        if (mine !== token) return;
        var l = lines[i++];
        if (!l) { onTalk(false); return; }
        var file = src(l), done = false;
        function end() { if (!done) { done = true; nextLine(); } }
        try {
          if (file) {
            player = player || new Audio();
            player.onended = end; player.onerror = end;
            player.src = file;
            try { player.defaultPlaybackRate = player.playbackRate = rate || 1; } catch (e2) { /* plays at normal speed */ }
            var pr = player.play();
            if (pr && pr.catch) pr.catch(end);
          } else if (canSpeak) {
            var u = new SpeechSynthesisUtterance(l.text);
            u.lang = l.lang === 'th' ? 'th-TH' : 'en-US'; u.onend = end; u.onerror = end;
            root.speechSynthesis.speak(u);
          } else end();
        } catch (e) { end(); }
      })();
    }
    return {
      say: say,
      hush: function () { hush(); onTalk(false); },
      /** Fetch the clips ahead of time so each one starts on its beat. */
      warm: function (cues) {
        var seen = {};
        if (!enabled) return;
        cues.forEach(function (c) {
          c.say.forEach(function (l) {
            var f = src(l);
            if (f && !seen[f]) { seen[f] = true; try { var a = new Audio(); a.preload = 'auto'; a.src = f; } catch (e) { /* ignore */ } }
          });
        });
      }
    };
  }

  // ---------- the stage ----------
  /**
   * Runs one planned dance inside el.
   * opts: { sound, text: { quit, pause, resume, next, full }, onDone(), onQuit() }. Returns { stop() }.
   */
  function start(el, plan, opts) {
    var T = opts.text, doc = el.ownerDocument;
    el.innerHTML = '<div class="stage" data-kind="intro">' +
      '<div class="stage-bar">' +
      '<button class="btn" data-s="quit">' + Y.svg('close') + ' ' + T.quit + '</button>' +
      '<div class="stage-progress"><i></i></div>' +
      '<button class="btn" data-s="pause" aria-label="' + T.pause + '">' + Y.svg('pause') + '</button>' +
      (doc.documentElement.requestFullscreen ? '<button class="btn" data-s="full" aria-label="' + T.full + '">' + Y.svg('fullscreen') + '</button>' : '') +
      '</div><div class="stage-body"><div class="stage-floor">' + stageSvg() + '</div>' +
      '<div class="stage-words"><p class="stage-num"></p><p class="stage-en" lang="en"></p><p class="stage-th" lang="th"></p>' +
      '<p class="stage-sum"></p><div class="stage-beats" aria-hidden="true"><i></i><i></i><i></i><i></i></div><p class="stage-next"></p></div></div>' +
      '<div class="stage-paused" hidden><button class="btn primary big" data-s="pause">' + Y.svg('play') + ' ' + T.resume + '</button></div></div>';
    var stage = el.firstChild, q = function (s) { return stage.querySelector(s); };
    var ui = { bar: q('.stage-progress i'), num: q('.stage-num'), en: q('.stage-en'), th: q('.stage-th'), sum: q('.stage-sum'),
      next: q('.stage-next'), paused: q('.stage-paused'), dots: all(stage, '.stage-beats i') };
    var draw = Dancers(q('.dancers'));

    var ctx = null, music = null;
    try {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (AC) { ctx = new AC(); if (ctx.resume) ctx.resume(); music = Music(ctx, plan.song, plan.bpm, plan.beats, function (b) { return DN.segAt(plan, b).music; }, opts.sound); }
    } catch (e) { ctx = music = null; }
    var voice = Voice(opts.sound, function (talking) { if (music) music.duck(talking); });
    voice.warm(plan.cues);

    // The clock is the device's own, so the dance still runs where there is no sound at all.
    var now = function () { return root.performance && performance.now ? performance.now() : Date.now(); };
    var began = now() + (music ? music.lead * 1000 : 0), pausedAt = 0, over = false, raf = 0, lock = null, wentFull = false;
    var cue = 0, shownSeg = null, shownCount = null, shownDot = -1, smooth = null, lastFrame = 0;
    function beatNow() { return (now() - began) / 60000 * plan.bpm; }

    function showSeg(s) {
      shownSeg = s;
      stage.setAttribute('data-kind', s.kind);
      stage.setAttribute('data-tone', String(plan.segs.indexOf(s) % 4));
      ui.en.textContent = s.en + (s.kind === 'freeze' || s.kind === 'end' ? '!' : '');
      ui.th.textContent = s.th + (s.kind === 'freeze' || s.kind === 'end' ? '!' : '');
      ui.num.textContent = ''; ui.sum.textContent = ''; shownCount = null;
      var after = plan.segs[plan.segs.indexOf(s) + 1];
      ui.next.textContent = plan.mode === 'follow' && after && after.kind === 'move' ? T.next + ' ' + after.en + ' · ' + after.th : '';
    }
    function frame() {
      raf = root.requestAnimationFrame(frame);
      if (pausedAt || over) return;
      var beat = beatNow(), t = now(), dt = Math.min(0.1, (t - lastFrame) / 1000 || 0.016);
      lastFrame = t;
      if (beat >= plan.beats) { finish(); return; }
      var b = Math.max(0, beat), s = DN.segAt(plan, b);
      if (s !== shownSeg) showSeg(s);
      // Words are started a moment early: a clip takes a moment to begin.
      while (cue < plan.cues.length && plan.cues[cue].beat <= b + 0.08 * plan.bpm / 60) {
        if (b - plan.cues[cue].beat < 1.5) voice.say(plan.cues[cue].say, plan.cues[cue].rate); // too late to be worth saying otherwise
        cue++;
      }
      if (s.kind === 'count') {
        var c = null;
        for (var i = 0; i < s.counts.length && s.counts[i].beat <= b; i++) c = s.counts[i];
        if (c && c !== shownCount) {
          shownCount = c;
          ui.num.textContent = c.n; ui.sum.textContent = c.label;
          ui.num.classList.remove('pop'); void ui.num.offsetWidth; ui.num.classList.add('pop');
        }
      }
      var dot = s.music ? Math.floor(b) % 4 : -1;
      if (dot !== shownDot) {
        shownDot = dot;
        ui.dots.forEach(function (d, i) { d.className = i === dot ? 'on' : ''; });
      }
      ui.bar.style.width = (100 * b / plan.beats).toFixed(1) + '%';

      // Ease towards the pose, so one move flows into the next instead of snapping.
      var j = DN.joints(DN.poseAt(plan, b)), k = smooth ? 1 - Math.exp(-dt * 26) : 1;
      if (!smooth) smooth = j;
      POINTS.forEach(function (p) { smooth[p] = mix(smooth[p], j[p], k); });
      smooth.tilt += (j.tilt - smooth.tilt) * k; smooth.scaleX = j.scaleX; smooth.back = j.back;
      draw(smooth);
    }

    function setPaused(p) {
      if (over || !!pausedAt === p) return;
      if (p) {
        pausedAt = now(); voice.hush();
        try { if (ctx && ctx.suspend) ctx.suspend(); } catch (e) { /* ignore */ }
      } else {
        began += now() - pausedAt; pausedAt = 0; lastFrame = now();
        try { if (ctx && ctx.resume) ctx.resume(); } catch (e) { /* ignore */ }
      }
      ui.paused.hidden = !p;
      stage.classList.toggle('is-paused', p);
      if (!p) return;
      var btn = ui.paused.querySelector('button'); if (btn) btn.focus();
    }
    function cleanUp() {
      over = true;
      root.cancelAnimationFrame(raf);
      voice.hush();
      if (music) music.stop();
      var c = ctx; ctx = null;
      if (c && c.close) setTimeout(function () { try { c.close(); } catch (e) { /* ignore */ } }, 1500); // let the last notes ring
      try { if (lock) lock.release(); } catch (e) { /* ignore */ }
      try { if (wentFull && doc.fullscreenElement) doc.exitFullscreen(); } catch (e) { /* ignore */ }
      stage.removeEventListener('click', onClick);
      doc.removeEventListener('keydown', onKey);
      doc.removeEventListener('visibilitychange', onHide);
    }
    function finish() {
      if (over) return;
      if (music) music.cheer();
      cleanUp(); opts.onDone();
    }
    function onClick(e) {
      var b = e.target.closest ? e.target.closest('[data-s]') : null;
      if (!b) return;
      if (b.dataset.s === 'quit') { cleanUp(); opts.onQuit(); }
      if (b.dataset.s === 'pause') setPaused(!pausedAt);
      if (b.dataset.s === 'full') {
        try {
          if (doc.fullscreenElement) doc.exitFullscreen();
          else { var pr = doc.documentElement.requestFullscreen(); wentFull = true; if (pr && pr.catch) pr.catch(function () {}); }
        } catch (err) { /* not allowed here */ }
      }
    }
    function onKey(e) {
      if (e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); setPaused(!pausedAt); }
    }
    function onHide() { if (doc.hidden) setPaused(true); }
    stage.addEventListener('click', onClick);
    doc.addEventListener('keydown', onKey);
    doc.addEventListener('visibilitychange', onHide);

    // A dance has no taps for minutes: ask the screen to stay awake where the device allows it.
    try {
      if (root.navigator && navigator.wakeLock) {
        navigator.wakeLock.request('screen').then(function (l) { if (over) l.release(); else lock = l; }, function () {});
      }
    } catch (e) { /* ignore */ }

    if (music) music.start();
    showSeg(plan.segs[0]);
    frame();
    return { stop: function () { if (!over) cleanUp(); } };
  }

  root.TS_STAGE = { start: start, stageSvg: stageSvg, Dancers: Dancers, Music: Music };
})(typeof self !== 'undefined' ? self : globalThis);
