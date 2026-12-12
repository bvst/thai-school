/* Music and sound effects for the quest game. Everything is made by the device itself,
   so there are no sound files to download and it all works offline. */
(function (root) {
  'use strict';

  // ---------- the tunes ----------
  // A bar has 8 steps. Melody: a digit picks a note of the scale, - holds the note before it, . is a rest.
  // chords: one per bar, played as a soft plucked pattern with a bass note under it.
  // Drum lines: x = hit. A line named in "busy" only plays while the player is on a quest.
  var CHORDS = { C: [48, 55, 60, 64], Am: [45, 52, 57, 60], F: [41, 48, 53, 57], G: [43, 50, 55, 59], D: [50, 57, 62, 66], Bm: [47, 54, 59, 62], A: [45, 52, 57, 61] };
  var PENTA = [0, 2, 4, 7, 9];
  var REST8 = ['........', '........', '........', '........', '........', '........', '........', '........'];
  var VILLAGE_A = ['5-6-7---', '8-7-5---', '4-5-7-5-', '4-------', '5-4-5-7-', '6-5-6---', '5-------', '........'];
  var VILLAGE_B = ['7-8-9-8-', '7-5-4---', '5-6-7-8-', '6-------', '4-5-7-5-', '4-5-4-3-', '6-5-3-6-', '5-------'];
  var CH_A = ['C', 'C', 'Am', 'Am', 'F', 'G', 'C', 'C'], CH_B = ['Am', 'F', 'C', 'G', 'Am', 'F', 'G', 'C'];
  var FAIR = ['35435432', '1-23-5..', '35435432', '1-21-0..', '5-65-3-5', '6-87-5..', '5-65-3-2', '1-21-0..'];
  var TUNES = {
    // Daytime in the village: a slow flute over a plucked string. The second part has no tune, to rest the ears.
    village: { bpm: 84, root: 60, lead: 'flute',
      mel: VILLAGE_A.concat(REST8, VILLAGE_B, VILLAGE_A), chords: CH_A.concat(CH_A, CH_B, CH_A),
      arp: '02123212', shaker: 'x.x.x.x.', block: '..x...x.', busy: ['shaker', 'block'] },
    // The temple fair at night: quick, with drums and small cymbals.
    fair: { bpm: 116, root: 62, lead: 'marimba',
      mel: FAIR.concat(FAIR), chords: ['D', 'D', 'Bm', 'A', 'D', 'D', 'Bm', 'A', 'D', 'Bm', 'D', 'A', 'D', 'Bm', 'A', 'D'],
      arp: '0.2.1.2.', kick: 'x..x..x.', ching: '..x...x.', shaker: 'xxxxxxxx', busy: [] }
  };
  function melNote(tune, d) { return tune.root + 12 * Math.floor(d / PENTA.length) + PENTA[d % PENTA.length]; }
  /** The notes of one melody bar: [{ step, midi, steps }], a held note running on over its dashes. */
  function barNotes(tune, bar) {
    var s = tune.mel[bar % tune.mel.length], out = [];
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      if (ch >= '0' && ch <= '9') out.push({ step: i, midi: melNote(tune, +ch), steps: 1 });
      else if (ch === '-' && out.length && out[out.length - 1].step + out[out.length - 1].steps === i) out[out.length - 1].steps++;
    }
    return out;
  }

  // ---------- the player ----------
  var ctx = null, master, musicBus, duckBus, fxBus, noise = null;
  var on = { sound: true, music: true };
  var want = null, busy = false;         // the tune asked for, and whether a quest is under way
  var cur = null, bar = 0, step = 0, nextAt = 0, timer = 0;
  var night = false, nextChirp = 0, last = {};

  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function now() { return ctx.currentTime; }
  function env(at, peak, len, bus, attack) {
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(peak, at + (attack || 0.006));
    g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    g.connect(bus);
    return g;
  }
  function tone(bus, at, type, freq, peak, len, slideTo, attack) {
    var o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, at);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, at + len * 0.8);
    o.connect(env(at, peak, len, bus, attack));
    o.start(at); o.stop(at + len + 0.05);
    return o;
  }
  function hiss(bus, at, kind, freq, peak, len, slideTo, attack) {
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
    s.buffer = noise; s.loop = true;
    f.type = kind; f.frequency.setValueAtTime(freq, at);
    if (slideTo) f.frequency.exponentialRampToValueAtTime(slideTo, at + len);
    s.connect(f); f.connect(env(at, peak, len, bus, attack));
    s.start(at, Math.random() * 0.4); s.stop(at + len + 0.05);
  }
  function bar_(bus, at, midi, peak) { // a wooden bar: a round note with a short knock on top
    tone(bus, at, 'sine', hz(midi), peak, 0.45); tone(bus, at, 'sine', hz(midi) * 4, peak * 0.2, 0.09);
  }
  function flute(at, midi, len) {
    var o = tone(musicBus, at, 'sine', hz(midi), 0.2, len + 0.25, 0, 0.07);
    tone(musicBus, at, 'sine', hz(midi) * 2, 0.035, len + 0.15, 0, 0.07);
    hiss(musicBus, at, 'bandpass', hz(midi) * 2, 0.012, Math.min(len, 0.3), 0, 0.03); // a little breath
    try { // a slow waver, as a player's breath gives
      var l = ctx.createOscillator(), d = ctx.createGain();
      l.frequency.value = 5; d.gain.setValueAtTime(0, at); d.gain.linearRampToValueAtTime(hz(midi) * 0.008, at + 0.3);
      l.connect(d); d.connect(o.frequency); l.start(at); l.stop(at + len + 0.3);
    } catch (e) { /* plain note */ }
  }

  function playStep(t, at) {
    var stepDur = 30 / t.bpm, ch = CHORDS[t.chords[bar % t.chords.length]];
    function hit(name) { return t[name] && t[name].charAt(step) === 'x' && (busy || t.busy.indexOf(name) < 0); }
    if (step === 0) tone(musicBus, at, 'sine', hz(ch[0] - 12), 0.3, 1.1);
    if (step === 4) tone(musicBus, at, 'sine', hz(ch[1] - 12), 0.18, 0.7);
    var a = t.arp.charAt(step);
    if (a !== '.') tone(musicBus, at, 'triangle', hz(ch[+a] + 12), 0.075, 0.5);
    barNotes(t, bar).forEach(function (n) {
      if (n.step !== step) return;
      if (t.lead === 'flute') flute(at, n.midi, n.steps * stepDur); else bar_(musicBus, at, n.midi, 0.26);
    });
    if (hit('kick')) tone(musicBus, at, 'sine', 140, 0.6, 0.22, 50);
    if (hit('shaker')) hiss(musicBus, at, 'highpass', 6500, step % 2 ? 0.025 : 0.05, 0.05);
    if (hit('block')) tone(musicBus, at, 'sine', 880, 0.1, 0.06);
    if (hit('ching')) { tone(musicBus, at, 'sine', 2637, 0.07, 0.5); tone(musicBus, at, 'sine', 3520, 0.04, 0.35); }
  }
  function pump() {
    if (!ctx || ctx.state !== 'running') return;
    var t = now();
    if (nextAt < t - 0.2) nextAt = t + 0.05; // we were asleep: start again from here
    while (nextAt < t + 0.35) {
      if (step === 0 && want !== cur) { cur = want; bar = 0; } // a new tune starts on a bar line
      var tune = on.music && cur ? TUNES[cur] : null;
      if (tune) playStep(tune, nextAt);
      nextAt += 30 / (tune ? tune.bpm : 100);
      if (++step === 8) { step = 0; bar++; }
    }
    if (on.sound && t > nextChirp) { nextChirp = t + (night ? 1.1 + Math.random() : 4 + Math.random() * 7); ambient(); }
  }
  // Birds by day, crickets at night.
  function ambient() {
    var t = now() + 0.05, i;
    if (!want) return;
    if (night) { for (i = 0; i < 4; i++) tone(fxBus, t + i * 0.07, 'sine', 4300, 0.012, 0.05); return; }
    var f = 2400 + Math.random() * 1500, n = 2 + Math.floor(Math.random() * 4);
    for (i = 0; i < n; i++) tone(fxBus, t + i * 0.13, 'sine', f, 0.035, 0.09, f * (Math.random() < 0.5 ? 1.35 : 0.75));
  }

  // ---------- sound effects ----------
  var FX = {
    tap: function (t) { tone(fxBus, t, 'sine', 900, 0.08, 0.05, 600); },
    talk: function (t) { tone(fxBus, t, 'sine', 520, 0.1, 0.09, 760); },
    step: function (t) { hiss(fxBus, t, 'lowpass', last.foot ? 700 : 950, 0.32, 0.07); last.foot = !last.foot; },
    bell: function (t) { tone(fxBus, t, 'sine', 640, 0.07, 0.2); tone(fxBus, t, 'sine', 962, 0.04, 0.14); },       // the wooden bell on Thui's neck
    moo: function (t) {
      var o = ctx.createOscillator(), f = ctx.createBiquadFilter();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(125, t); o.frequency.linearRampToValueAtTime(168, t + 0.25); o.frequency.linearRampToValueAtTime(112, t + 0.95);
      f.type = 'lowpass'; f.frequency.setValueAtTime(420, t); f.frequency.linearRampToValueAtTime(900, t + 0.3); f.frequency.linearRampToValueAtTime(380, t + 0.95);
      o.connect(f); f.connect(env(t, 0.3, 1, fxBus, 0.12)); o.start(t); o.stop(t + 1.1);
    },
    right: function (t) { [76, 79, 84].forEach(function (m, i) { bar_(fxBus, t + i * 0.09, m, 0.3); }); },
    wrong: function (t) { tone(fxBus, t, 'triangle', 311, 0.2, 0.2); tone(fxBus, t + 0.17, 'triangle', 233, 0.2, 0.32); },
    quest: function (t) { [67, 72, 76].forEach(function (m, i) { bar_(fxBus, t + i * 0.12, m, 0.26); }); },
    go: function (t) { bar_(fxBus, t, 79, 0.22); bar_(fxBus, t + 0.1, 84, 0.22); },
    get: function (t) { // a quest is finished: a little fanfare, then sparkles for the lantern
      [72, 76, 79, 84, 79, 84, 88].forEach(function (m, i) { bar_(fxBus, t + [0, 0.12, 0.24, 0.36, 0.6, 0.72, 0.84][i], m, 0.3); });
      for (var i = 0; i < 8; i++) tone(fxBus, t + 1 + i * 0.06, 'sine', 1800 + Math.random() * 2200, 0.05, 0.25);
    },
    splash: function (t) { hiss(fxBus, t, 'bandpass', 1500, 0.5, 0.4, 350); hiss(fxBus, t + 0.12, 'highpass', 3000, 0.13, 0.5); },
    flag: function (t) { // a drum roll and four rising notes as the flag goes up
      for (var i = 0; i < 14; i++) hiss(fxBus, t + i * 0.06, 'highpass', 1800, 0.05 + i * 0.006, 0.05);
      [60, 64, 67, 72].forEach(function (m, i) { tone(fxBus, t + 0.9 + i * 0.32, 'triangle', hz(m), 0.2, 0.5); tone(fxBus, t + 0.9 + i * 0.32, 'sine', hz(m) * 2, 0.08, 0.4); });
    },
    gong: function (t) { [98, 147, 196.5, 262, 331].forEach(function (f, i) { tone(fxBus, t, 'sine', f, 0.28 / (i + 1), 3.2 - i * 0.4, f * 0.985); }); hiss(fxBus, t, 'lowpass', 500, 0.12, 0.25); },
    firework: function (t) {
      tone(fxBus, t, 'sine', 500, 0.05, 0.45, 1700);
      hiss(fxBus, t + 0.45, 'lowpass', 900, 0.7, 0.6, 120);
      for (var i = 0; i < 9; i++) hiss(fxBus, t + 0.55 + Math.random() * 0.6, 'highpass', 4000, 0.035, 0.04);
    }
  };
  var GAP = { step: 0.12, firework: 2.5, tap: 0.04, bell: 0.3 }; // the same sound is never piled on itself

  function start() { // must be called from a tap or key press, or the browser stays silent
    try {
      if (!ctx) {
        var AC = root.AudioContext || root.webkitAudioContext;
        if (!AC) return;
        ctx = new AC();
        master = ctx.createGain(); musicBus = ctx.createGain(); duckBus = ctx.createGain(); fxBus = ctx.createGain();
        musicBus.gain.value = 0.55; fxBus.gain.value = 0.9;
        musicBus.connect(duckBus); duckBus.connect(master); fxBus.connect(master);
        try { var comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination); } catch (e) { master.connect(ctx.destination); }
        noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.5), ctx.sampleRate);
        var d = noise.getChannelData(0);
        for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        nextChirp = now() + 2;
        timer = setInterval(pump, 80);
      }
      if (ctx.state === 'suspended' && !(root.document && document.hidden)) ctx.resume();
    } catch (e2) { ctx = null; }
  }

  var api = {
    TUNES: TUNES, CHORDS: CHORDS, FX: Object.keys(FX), barNotes: barNotes,
    start: start,
    /** Turn effects and music on or off. */
    set: function (sound, music) { on.sound = !!sound; on.music = !!music && !!sound; },
    /** Which tune should be playing (null for none), whether a quest is under way, and whether it is night. */
    scene: function (tune, questBusy, isNight) { want = tune; busy = !!questBusy; night = !!isNight; },
    play: function (name) {
      if (!ctx || !on.sound || ctx.state !== 'running' || !FX[name]) return;
      var t = now();
      if (last[name] && t - last[name] < (GAP[name] || 0)) return;
      last[name] = t;
      try { FX[name](t + 0.01); } catch (e) { /* sound is optional */ }
    },
    /** Turn the music down while a voice is speaking. */
    duck: function (down) {
      if (!ctx) return;
      try { duckBus.gain.cancelScheduledValues(now()); duckBus.gain.setTargetAtTime(down ? 0.25 : 1, now(), 0.08); } catch (e) { /* ignore */ }
    },
    /** Silence when the page is hidden, sound again when it is back. */
    pause: function (p) {
      if (!ctx) return;
      try { if (p) ctx.suspend(); else ctx.resume(); } catch (e) { /* ignore */ }
    },
    running: function () { return !!ctx && ctx.state === 'running'; }
  };
  root.QG_SOUND = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof self !== 'undefined' ? self : globalThis);
