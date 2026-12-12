/* Dance: the moves, the words for them, the songs, and the plan of a whole dance.
   Nothing here touches the screen or the speakers, so it also runs in Node for the tests. */
(function (root) {
  'use strict';
  var Q = root.TS_QUESTIONS || (typeof require === 'function' ? require('./questions.js') : null);

  function P(th, en) { return { th: th, en: en }; }

  // ---------- words ----------
  // rep: beats one repetition takes. count: can be counted ("Jump 5 times").
  var MOVES = [
    { id: 'clap', en: 'Clap your hands', th: 'ตบมือ', rep: 1, count: true },
    { id: 'jump', en: 'Jump', th: 'กระโดด', rep: 2, count: true },
    { id: 'turn', en: 'Turn around', th: 'หมุนตัว', rep: 4, count: true },
    { id: 'handsup', en: 'Hands up', th: 'ยกมือขึ้น', rep: 2 },
    { id: 'stomp', en: 'Stomp your feet', th: 'กระทืบเท้า', rep: 1, count: true },
    { id: 'wave', en: 'Wave your hands', th: 'โบกมือ', rep: 2 },
    { id: 'shake', en: 'Shake your hips', th: 'ส่ายสะโพก', rep: 1 },
    { id: 'march', en: 'March', th: 'เดินย่ำเท้า', rep: 2 },
    { id: 'toes', en: 'Touch your toes', th: 'แตะปลายเท้า', rep: 4, count: true },
    { id: 'knees', en: 'Bend your knees', th: 'ย่อเข่า', rep: 2, count: true },
    { id: 'side', en: 'Step side to side', th: 'ก้าวซ้าย ก้าวขวา', rep: 4 },
    { id: 'bird', en: 'Fly like a bird', th: 'บินเหมือนนก', rep: 1 },
    { id: 'thai', en: 'Thai dance', th: 'รำวง', rep: 4 }
  ];
  // What the class holds when the music stops.
  var POSES = [
    { id: 'still', en: 'Freeze', th: 'หยุด' },
    { id: 'nose', en: 'Touch your nose', th: 'แตะจมูก' },
    { id: 'oneleg', en: 'Stand on one leg', th: 'ยืนขาเดียว' },
    { id: 'head', en: 'Hands on your head', th: 'เอามือวางบนหัว' },
    { id: 'hips', en: 'Hands on your hips', th: 'มือเท้าเอว' }
  ];
  var LINES = {
    ready: { en: 'Get ready', th: 'เตรียมตัว' },
    freeze: { en: 'Freeze', th: 'หยุด' },
    dance: { en: 'Dance', th: 'เต้นเลย' },
    done: { en: 'Well done', th: 'เก่งมาก' }
  };
  var byId = {};
  MOVES.concat(POSES).forEach(function (m) { byId[m.id] = m; });

  var TH_DIGITS = ['', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า'];
  /** A number from 1 to 100 as a Thai word. */
  function thNumWord(n) {
    if (n === 100) return 'หนึ่งร้อย';
    if (n < 10) return TH_DIGITS[n];
    var tens = Math.floor(n / 10), ones = n % 10;
    return (tens === 1 ? '' : tens === 2 ? 'ยี่' : TH_DIGITS[tens]) + 'สิบ' + (ones === 1 ? 'เอ็ด' : TH_DIGITS[ones]);
  }
  function numWord(n, lang) { return lang === 'th' ? thNumWord(n) : Q.numWord(n); }
  function tableLine(k, lang) { return lang === 'th' ? 'สูตรคูณแม่' + thNumWord(k) : 'The ' + Q.numWord(k) + ' times table'; }

  // ---------- settings ----------
  var MODES = [
    { id: 'follow', icon: '@dancer', name: P('เต้นตามพี่', 'Follow the dancer'), about: P('ดูท่า ฟังคำ แล้วเต้นตาม', 'Watch, listen and copy each move') },
    { id: 'freeze', icon: '@snow', name: P('เพลงหยุด ต้องนิ่ง', 'Freeze dance'), about: P('เพลงหยุดเมื่อไร ทุกคนต้องหยุดนิ่ง', 'When the music stops, everybody freezes') },
    { id: 'count', icon: '123', name: P('นับไป เต้นไป', 'Count and dance'), about: P('นับเลขหรือท่องสูตรคูณไปพร้อมกับท่าเต้น', 'Count or say a times table with every move') }
  ];
  var SPEEDS = [
    { id: 'slow', f: 0.85, name: P('ช้า', 'Slow') },
    { id: 'normal', f: 1, name: P('ปกติ', 'Normal') },
    { id: 'fast', f: 1.15, name: P('เร็ว', 'Fast') }
  ];
  var MINUTES = [1, 2, 3];
  // lo/hi: how many times (counting) or which tables. g: grades it suits.
  var COUNT_LEVELS = [
    { id: 'to5', lo: 2, hi: 5, g: [1, 1], name: P('นับ 1–5', 'Count 1–5') },
    { id: 'to10', lo: 5, hi: 10, g: [1, 2], name: P('นับ 1–10', 'Count 1–10') },
    { id: 'tables-lo', table: true, lo: 2, hi: 5, g: [2, 3], name: P('สูตรคูณ แม่ 2–5', 'Times tables 2–5') },
    { id: 'tables-hi', table: true, lo: 6, hi: 10, g: [4, 6], name: P('สูตรคูณ แม่ 6–10', 'Times tables 6–10') }
  ];
  var COUNT_LANGS = [{ id: 'en', name: P('อังกฤษ', 'English') }, { id: 'th', name: P('ไทย', 'Thai') }];

  // ---------- songs ----------
  // Our own tunes, played by the device itself (js/dance-stage.js), so there are no music files.
  // A bar has 16 steps. Drums: x = hit. Melody: 8 notes per bar, a digit picks a note of the scale, - is a rest.
  var MAJOR = [0, 2, 4, 7, 9];
  var SONGS = [
    { id: 'elephant', name: P('ช้างเดิน', 'Elephant Walk'), bpm: 96, root: 60, scale: MAJOR, lead: 'marimba',
      kick: 'x.......x.....x.', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', clap: '',
      bass: [0, 0, 5, 7], bassPat: 'x.....x.x.....x.',
      mel: ['0-1-2-3-', '4-3-2---', '0-1-2-4-', '3-2-0---', '5-5-4-3-', '4-4-3-2-', '3-3-2-1-', '0---5---'] },
    { id: 'fair', name: P('งานวัด', 'Temple Fair'), bpm: 112, root: 62, scale: MAJOR, lead: 'marimba',
      kick: 'x..x..x.x..x..x.', snare: '....x.......x.x.', hat: 'x...x...x...x...', clap: '..x...x...x...x.',
      bass: [0, -3, 5, 7], bassPat: 'x..x..x.x..x..x.',
      mel: ['35435432', '1-23-5--', '35435432', '1-21-0--', '5-65-3-5', '6-87-5--', '5-65-3-2', '1-21-0--'] },
    { id: 'frog', name: P('กบกระโดด', 'Frog Hop'), bpm: 126, root: 55, scale: MAJOR, lead: 'square',
      kick: 'x...x...x...x...', snare: '', hat: '..x...x...x...x.', clap: '....x.......x...',
      bass: [0, 5, 7, 0], bassPat: 'x.x.x.x.x.x.x.x.',
      mel: ['0-3-0-3-', '4-5-4-3-', '2-3-2-1-', '0-1-0---', '5-5-4-5-', '7-5-4-3-', '5-5-4-5-', '3-1-0---'] }
  ];
  var songById = {};
  SONGS.forEach(function (s) { songById[s.id] = s; });
  /** The pitch (MIDI note number) of melody digit d in a song. */
  function melNote(song, d) { return song.root + 12 * Math.floor(d / song.scale.length) + song.scale[d % song.scale.length]; }

  // ---------- the plan of one dance ----------
  function pick(arr, rng) { return arr[Math.floor(rng() * arr.length)]; }
  function shuffled(arr, rng) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function find(list, id) { return list.filter(function (x) { return x.id === id; })[0] || list[0]; }
  function defaults(grade) {
    var lvl = COUNT_LEVELS.filter(function (l) { return grade >= l.g[0] && grade <= l.g[1]; }).pop();
    return { mode: 'follow', song: SONGS[0].id, speed: 'normal', minutes: 2, level: lvl ? lvl.id : 'to10', countLang: 'en' };
  }

  /**
   * Plan a dance. Returns { bpm, song, beats, segs, cues }.
   * A seg is a stretch of beats: { kind, start, beats, music, move | pose, en, th, counts }.
   * A cue is something said at a beat: { beat, say: [{ lang, text }], rate } (rate: how fast the clip is played).
   */
  function plan(opts, rng) {
    rng = rng || Math.random;
    var song = find(SONGS, opts.song), speed = find(SPEEDS, opts.speed), mode = find(MODES, opts.mode).id;
    var bpm = Math.round(song.bpm * speed.f);
    var target = Math.round((opts.minutes || 2) * bpm / 4) * 4; // beats, in whole bars
    var segs = [], cues = [], at = 0, heard = {};

    function say(beat, lines, rate) { cues.push({ beat: beat, say: lines, rate: rate || 1 }); }
    function both(o, isNew) { return isNew ? [{ lang: 'en', text: o.en }, { lang: 'th', text: o.th }] : [{ lang: 'en', text: o.en }]; }
    function seg(s) { s.start = at; s.music = s.music !== false; segs.push(s); at += s.beats; return s; }
    // Every move comes round before any comes again, and never twice in a row.
    var deck = [], last = null;
    function nextMove(list) {
      if (!deck.length) {
        deck = shuffled(list, rng);
        if (deck.length > 1 && deck[deck.length - 1] === last) deck.unshift(deck.pop());
      }
      last = deck.pop();
      return last;
    }
    function moveSeg(m, beats) {
      return seg({ kind: 'move', beats: beats, move: m.id, en: m.en, th: m.th });
    }

    say(0, both(LINES.ready, true));
    seg({ kind: 'intro', beats: 8, pose: 'ready', en: LINES.ready.en, th: LINES.ready.th });

    if (mode === 'follow') {
      while (at < target) {
        var mv = nextMove(MOVES);
        say(at, both(mv, !heard[mv.id])); // Thai as well the first time a move comes up
        heard[mv.id] = true;
        moveSeg(mv, 8);
      }
    } else if (mode === 'freeze') {
      var hold = Math.max(4, Math.round(4.5 * bpm / 60 / 2) * 2); // about four and a half seconds of silence
      while (at < target) {
        var n = 2 + Math.floor(rng() * 3); // 8, 12 or 16 beats of dancing: nobody can guess the stop
        // The moves change too quickly to be named aloud here; their names are on the screen.
        for (var i = 0; i < n; i++) moveSeg(nextMove(MOVES), 4);
        var pose = heard.still ? pick(POSES, rng) : POSES[0];
        say(at, pose.id === 'still' ? both(pose, !heard.still) : [{ lang: 'en', text: LINES.freeze.en }].concat(both(pose, !heard[pose.id])));
        heard.still = heard[pose.id] = true;
        seg({ kind: 'freeze', beats: hold, music: false, pose: pose.id, en: pose.en, th: pose.th });
        if (at < target) say(at, both(LINES.dance, !heard.dance));
        heard.dance = true;
      }
    } else {
      var lvl = find(COUNT_LEVELS, opts.level), lang = opts.countLang === 'th' ? 'th' : 'en';
      var countable = MOVES.filter(function (m) { return m.count; });
      var lastK = 0;
      while (at < target) {
        var m = nextMove(countable), k;
        do { k = lvl.lo + Math.floor(rng() * (lvl.hi - lvl.lo + 1)); } while (k === lastK && lvl.hi > lvl.lo);
        lastK = k;
        var reps = lvl.table ? 10 : k, repBeats = lvl.table ? 4 : 2;
        if (segs.length > 1 && at + (10 + reps * repBeats) / 2 > target) break; // a whole table would run far past the time asked for
        say(at, lvl.table ? [{ lang: lang, text: m[lang] }, { lang: lang, text: tableLine(k, lang) }]
          : [{ lang: lang, text: m[lang] }, { lang: lang, text: numWord(k, lang) }]);
        seg({ kind: 'announce', beats: bpm > 110 ? 12 : 8, pose: 'ready', move: m.id, table: lvl.table ? k : 0, times: lvl.table ? 0 : k,
          en: lvl.table ? m.en + ' · ' + k + ' times table' : m.en + ' ' + k + ' times',
          th: lvl.table ? m.th + ' · สูตรคูณแม่ ' + k : m.th + ' ' + k + ' ครั้ง' });
        var counts = [];
        for (var r = 1; r <= reps; r++) {
          var value = lvl.table ? k * r : r, beat = at + (r - 1) * repBeats;
          counts.push({ beat: beat, n: value, label: lvl.table ? k + ' × ' + r + ' = ' + value : '' });
          // A number must be over before the next one: at a fast tempo the clip is played a little quicker.
          say(beat, [{ lang: lang, text: numWord(value, lang) }], Math.min(1.5, Math.max(1, (lang === 'th' ? 1.25 : 1) * bpm / 60 / repBeats)));
        }
        seg({ kind: 'count', beats: reps * repBeats, move: m.id, repBeats: repBeats, counts: counts, en: m.en, th: m.th });
      }
    }

    say(at, both(LINES.done, true));
    seg({ kind: 'end', beats: 8, pose: 'cheer', en: LINES.done.en, th: LINES.done.th });
    cues.sort(function (a, b) { return a.beat - b.beat; });
    return { mode: mode, bpm: bpm, song: song, beats: at, segs: segs, cues: cues };
  }

  /** Everything the dance can say aloud: [{ lang, text, tts }], for tools/build-audio.py. */
  function allSpeech() {
    var out = [], seen = {};
    function add(lang, text) {
      if (!seen[lang + '|' + text]) { seen[lang + '|' + text] = true; out.push({ lang: lang, text: text, tts: text }); }
    }
    MOVES.concat(POSES).forEach(function (m) { add('en', m.en); add('th', m.th); });
    Object.keys(LINES).forEach(function (k) { add('en', LINES[k].en); add('th', LINES[k].th); });
    COUNT_LEVELS.forEach(function (l) {
      for (var k = l.lo; k <= l.hi; k++) {
        ['en', 'th'].forEach(function (lang) {
          if (!l.table) { for (var n = 1; n <= k; n++) add(lang, numWord(n, lang)); return; }
          add(lang, tableLine(k, lang));
          for (var r = 1; r <= 10; r++) add(lang, numWord(k * r, lang));
        });
      }
    });
    return out;
  }

  // ---------- the dancer's body ----------
  // Front view, in drawing units: the ground is y = 0 and up is negative.
  // Arm angles are in degrees from hanging straight down: 90 points out to the side, 180 straight up.
  // aL/aR is the upper arm, fL/fR the forearm (measured the same way, not from the upper arm).
  var BODY = { hipY: -39, hipX: 6, shY: -71, shX: 11, arm: 16, leg: 20, foot: 9, head: 14 };
  var REST = { x: 0, y: 0, lean: 0, turn: 0, fold: 0, tilt: 0, aL: 14, fL: 8, aR: 14, fR: 8, lxL: 0, lyL: 0, lxR: 0, lyR: 0, hL: null, hR: null };
  var PI = Math.PI;
  function frac(v) { return v - Math.floor(v); }
  function sin1(v) { return Math.sin(2 * PI * v); }           // one full wave per unit
  function hop(v) { return Math.abs(Math.sin(PI * v)); }     // up and back down once per unit
  function bump(v) { v = frac(v); return v < 0.5 ? Math.sin(PI * v * 2) : 0; } // up and down in the first half, then still

  var POSE = {
    ready: function (b) { return { y: -1.5 * hop(b) }; },
    cheer: function (b) { return { y: -7 * hop(b), aL: 160 + 12 * sin1(b), fL: 172, aR: 160 - 12 * sin1(b), fR: 172 }; },
    clap: function (b) {
      var shut = Math.pow(Math.max(0, Math.cos(2 * PI * b)), 0.6); // hands meet on the beat
      return { y: -1.5 * hop(b), aL: 38, aR: 38, fL: 150 + 108 * shut, fR: 150 + 108 * shut };
    },
    jump: function (b) {
      var p = frac(b / 2), up = p > 0.2 && p < 0.8 ? Math.sin(PI * (p - 0.2) / 0.6) : 0;
      var down = p <= 0.2 ? Math.sin(PI * p / 0.2) : p >= 0.8 ? Math.sin(PI * (p - 0.8) / 0.2) : 0;
      return { y: 7 * down - 20 * up, lyL: 20 * up, lyR: 20 * up, lxL: 3 * up, lxR: 3 * up,
        aL: 20 + 135 * up, aR: 20 + 135 * up, fL: 15 + 150 * up, fR: 15 + 150 * up };
    },
    turn: function (b) { return { turn: b / 4, y: -1.5 * hop(b), aL: 78, aR: 78, fL: 88, fR: 88 }; },
    handsup: function (b) {
      var s = sin1(b / 2);
      return { y: -3 * hop(b), aL: 160 + 14 * s, fL: 176 + 8 * s, aR: 160 - 14 * s, fR: 176 - 8 * s };
    },
    stomp: function (b) {
      var k = Math.round(b), d = b - k, up = d < 0 ? Math.sin(2 * PI * (d + 0.5)) : 0; // the foot is down again on the beat
      var left = k % 2 === 0, o = { aL: 48, fL: -48, aR: 48, fR: -48, y: d >= 0 && d < 0.2 ? 2.5 * Math.sin(PI * d / 0.2) : 0 };
      o[left ? 'lyL' : 'lyR'] = 13 * up; o[left ? 'lxL' : 'lxR'] = 2 * up; o.lean = (left ? -3 : 3) * up;
      return o;
    },
    wave: function (b) {
      var s = sin1(b / 2);
      return { x: 3 * s, lean: 7 * s, y: -1.5 * hop(b), aL: 150 - 22 * s, fL: 170 - 34 * s, aR: 150 + 22 * s, fR: 170 + 34 * s };
    },
    shake: function (b) {
      var s = sin1(b / 2), q = sin1(b);
      return { x: 6 * s, lean: -7 * s, y: 2 + 1.5 * hop(b), tilt: 6 * s, aL: 42 + 8 * q, fL: 128 + 14 * q, aR: 42 - 8 * q, fR: 128 - 14 * q };
    },
    march: function (b) {
      var p = frac(b / 2), l = p < 0.5 ? Math.sin(2 * PI * p) : 0, r = p >= 0.5 ? Math.sin(2 * PI * (p - 0.5)) : 0;
      return { lyL: 15 * l, lyR: 15 * r, y: -1 * (l + r), aL: 18 + 26 * r, fL: 60 + 80 * r, aR: 18 + 26 * l, fR: 60 + 80 * l };
    },
    toes: function (b) {
      var d = Math.pow(Math.sin(PI * frac(b / 4)), 2); // down for two beats, up for two
      return { fold: d, y: 2 * d, aL: 14 - 6 * d, fL: 8 - 6 * d, aR: 14 - 6 * d, fR: 8 - 6 * d };
    },
    knees: function (b) {
      var d = Math.pow(Math.sin(PI * frac(b / 2)), 2);
      return { y: 13 * d, lxL: 3 * d, lxR: 3 * d, aL: 30 + 55 * d, fL: 30 + 62 * d, aR: 30 + 55 * d, fR: 30 + 62 * d };
    },
    side: function (b) {
      var s = sin1(b / 4), l = bump(b / 2 + 0.5) , r = bump(b / 2);
      return { x: 13 * s, lean: 4 * s, lyL: 5 * l, lyR: 5 * r, y: -1.5 * hop(b), aL: 40 - 30 * s, fL: 70 - 50 * s, aR: 40 + 30 * s, fR: 70 + 50 * s };
    },
    bird: function (b) {
      var s = sin1(b);
      return { y: -2 - 2 * s, aL: 92 + 42 * s, fL: 98 + 58 * s, aR: 92 + 42 * s, fR: 98 + 58 * s };
    },
    thai: function (b) {
      var s = sin1(b / 4), u = (1 + s) / 2, v = 1 - u; // one arm rises as the other sinks
      return { x: 4 * s, lean: 3 * s, tilt: -7 * s, y: 3 * hop(b),
        aL: 48 + 62 * u, fL: 118 + 92 * u, aR: 48 + 62 * v, fR: 118 + 92 * v };
    },
    // held when the music stops
    still: function () { return { lean: -4, tilt: 6, aL: 125, fL: 160, aR: 62, fR: 20, lxR: 5 }; },
    nose: function () { return { hR: { x: 1, y: BODY.shY - BODY.head + 4 }, aL: 46, fL: -48 }; },
    oneleg: function () { return { lyR: 17, lxR: -7, lean: -2, aL: 88, fL: 92, aR: 88, fR: 92 }; },
    head: function () { return { hL: { x: -8, y: BODY.shY - 2 * BODY.head + 2, out: true }, hR: { x: 8, y: BODY.shY - 2 * BODY.head + 2, out: true } }; },
    hips: function () { return { aL: 52, fL: -52, aR: 52, fR: -52, lxL: 2, lxR: 2 }; }
  };

  /** The pose of a move, b beats after it started. */
  function pose(id, b) {
    var p = (POSE[id] || POSE.ready)(b), out = {}, k;
    for (k in REST) out[k] = REST[k];
    for (k in p) out[k] = p[k];
    return out;
  }
  /** The pose to show at a beat of a planned dance. */
  function poseAt(pl, beat) {
    var s = segAt(pl, beat), b = beat - s.start;
    if (s.kind === 'freeze') return pose(s.pose, 0);
    if (s.kind === 'count') {
      var rep = byId[s.move].rep, local = b % s.repBeats;
      return pose(s.move, Math.min(local, 2) / 2 * rep); // the move is done once, on the number
    }
    return pose(s.move || s.pose, b);
  }
  function segAt(pl, beat) {
    var segs = pl.segs;
    for (var i = segs.length - 1; i > 0; i--) if (beat >= segs[i].start) return segs[i];
    return segs[0];
  }

  // The middle joint of a two-bone limb from a to t; side picks which way it bends.
  function bend(a, t, len, side) {
    var dx = t.x - a.x, dy = t.y - a.y, d = Math.sqrt(dx * dx + dy * dy) || 0.001;
    if (d > 2 * len - 0.01) { t = { x: a.x + dx / d * (2 * len - 0.01), y: a.y + dy / d * (2 * len - 0.01) }; dx = t.x - a.x; dy = t.y - a.y; d = 2 * len - 0.01; }
    var h = Math.sqrt(Math.max(0, len * len - d * d / 4));
    return { mid: { x: a.x + dx / 2 - dy / d * h * side, y: a.y + dy / 2 + dx / d * h * side }, end: t };
  }

  /**
   * Where every joint is for a pose: { hipL, kneeL, footL, shL, elL, haL, ...R, neck, head, tilt, scaleX, back }.
   * Points are in drawing units; scaleX squeezes the figure as it turns, back is true when we see its back.
   */
  function joints(p) {
    var B = BODY, rad = p.lean * PI / 180, cs = Math.cos(rad), sn = Math.sin(rad);
    var hipC = { x: p.x, y: B.hipY + p.y };
    function upper(x, y) { // a point of the upper body, given upright and measured from the hips
      return { x: hipC.x + x * cs - y * sn, y: hipC.y + x * sn + y * cs };
    }
    var torso = (B.hipY - B.shY) * (1 - 0.82 * p.fold); // bending forward brings the shoulders down
    var out = { tilt: p.tilt + p.lean, back: Math.cos(2 * PI * p.turn) < 0, scaleX: Math.cos(2 * PI * p.turn) };
    [['L', -1], ['R', 1]].forEach(function (sd) {
      var S = sd[0], s = sd[1];
      var hip = upper(s * B.hipX, 0);
      var foot = { x: s * (B.hipX + 3) + p.x * 0.35 + s * p['lx' + S], y: -p['ly' + S] };
      var leg = bend(hip, foot, B.leg, -s);
      out['hip' + S] = hip; out['knee' + S] = leg.mid; out['foot' + S] = leg.end;
      var sh = { x: s * B.shX, y: -torso }, el, ha, target = p['h' + S];
      if (target) {
        var arm = bend(sh, { x: target.x, y: target.y - B.hipY }, B.arm, target.out ? -s : s); // out: the elbow points away from the body
        el = arm.mid; ha = arm.end;
      } else {
        var a = p['a' + S] * PI / 180, f = p['f' + S] * PI / 180;
        el = { x: sh.x + s * B.arm * Math.sin(a), y: sh.y + B.arm * Math.cos(a) };
        ha = { x: el.x + s * B.arm * Math.sin(f), y: el.y + B.arm * Math.cos(f) };
      }
      out['sh' + S] = upper(sh.x, sh.y); out['el' + S] = upper(el.x, el.y); out['ha' + S] = upper(ha.x, ha.y);
    });
    out.neck = upper(0, -torso);
    out.head = upper(0, -torso - B.head - 2 + 8 * p.fold);
    return out;
  }

  var api = {
    MOVES: MOVES, POSES: POSES, LINES: LINES, MODES: MODES, SPEEDS: SPEEDS, MINUTES: MINUTES, COUNT_LEVELS: COUNT_LEVELS,
    COUNT_LANGS: COUNT_LANGS, SONGS: SONGS, songById: songById, byId: byId, BODY: BODY,
    plan: plan, defaults: defaults, allSpeech: allSpeech, thNumWord: thNumWord, melNote: melNote,
    pose: pose, poseAt: poseAt, segAt: segAt, joints: joints
  };
  root.TS_DANCE = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof self !== 'undefined' ? self : globalThis);
