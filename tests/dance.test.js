const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const DN = require('../js/dance.js');
const Y = require('../js/symbols.js');
const AUDIO = require('../js/audio.js');
const I18N = require('../js/i18n.js');

const ROOT = path.join(__dirname, '..');
function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const ids = list => list.map(x => x.id);

// Every combination a teacher can pick on the setup screen.
const SETTINGS = [];
for (const mode of ids(DN.MODES)) for (const song of ids(DN.SONGS)) for (const speed of ids(DN.SPEEDS)) for (const minutes of DN.MINUTES) {
  if (mode !== 'count') { SETTINGS.push({ mode, song, speed, minutes }); continue; }
  for (const level of ids(DN.COUNT_LEVELS)) for (const countLang of ids(DN.COUNT_LANGS)) SETTINGS.push({ mode, song, speed, minutes, level, countLang });
}
const plans = SETTINGS.map((opts, i) => ({ opts, pl: DN.plan(opts, seeded(i + 1)) }));

test('a dance is one unbroken run of beats, about as long as asked for', () => {
  for (const { opts, pl } of plans) {
    let at = 0;
    for (const s of pl.segs) {
      assert.strictEqual(s.start, at, 'no gap between parts');
      assert.ok(s.beats > 0 && s.beats % 2 === 0);
      assert.ok(s.en && s.th, 'words in both languages');
      at += s.beats;
    }
    assert.strictEqual(pl.beats, at);
    assert.strictEqual(pl.segs[0].kind, 'intro');
    assert.strictEqual(pl.segs[pl.segs.length - 1].kind, 'end');
    const seconds = pl.beats / pl.bpm * 60;
    assert.ok(seconds > opts.minutes * 60 - 15 && seconds < opts.minutes * 60 + 30, `${JSON.stringify(opts)} lasts ${seconds.toFixed(0)} s`);
    assert.ok(pl.bpm >= 75 && pl.bpm <= 150, 'a speed children can dance to');
  }
});

test('every word the dance says has a recorded clip', () => {
  for (const it of DN.allSpeech()) {
    const file = AUDIO[it.lang + '|' + it.text];
    assert.ok(file, `clip listed: ${it.text}`);
    assert.ok(fs.statSync(path.join(ROOT, file)).size > 1000, `clip on disk: ${file}`);
  }
  for (const { pl } of plans) {
    let last = 0;
    for (const c of pl.cues) {
      assert.ok(c.beat >= last && c.beat < pl.beats, 'cues are in order and inside the dance');
      last = c.beat;
      for (const l of c.say) assert.ok(AUDIO[l.lang + '|' + l.text], `clip for ${l.text}`);
    }
  }
});

test('follow the dancer: no move twice in a row, and every move comes up', () => {
  for (const { opts, pl } of plans.filter(p => p.opts.mode === 'follow')) {
    const moves = pl.segs.filter(s => s.kind === 'move').map(s => s.move);
    moves.forEach((m, i) => assert.notStrictEqual(m, moves[i - 1]));
    if (moves.length >= DN.MOVES.length) assert.strictEqual(new Set(moves).size, DN.MOVES.length, JSON.stringify(opts));
  }
});

test('freeze dance: the music really stops, for a few seconds, at times nobody can guess', () => {
  const gaps = new Set();
  for (const { pl } of plans.filter(p => p.opts.mode === 'freeze')) {
    const stops = pl.segs.filter(s => s.kind === 'freeze');
    assert.ok(stops.length >= 2);
    let since = 0;
    for (const s of pl.segs) {
      assert.strictEqual(s.music, s.kind !== 'freeze');
      if (s.kind === 'move') since += s.beats;
      if (s.kind !== 'freeze') continue;
      const seconds = s.beats / pl.bpm * 60;
      assert.ok(seconds >= 3.5 && seconds <= 6, `held for ${seconds.toFixed(1)} s`);
      assert.ok(DN.byId[s.pose], 'a known pose');
      gaps.add(since); since = 0;
    }
    assert.strictEqual(stops[0].pose, 'still', 'the first stop is a plain freeze');
  }
  assert.ok(gaps.size >= 3, 'the dancing between stops varies in length');
});

test('count and dance: the numbers are right', () => {
  for (const { opts, pl } of plans.filter(p => p.opts.mode === 'count')) {
    const lvl = DN.COUNT_LEVELS.find(l => l.id === opts.level);
    const parts = pl.segs.filter(s => s.kind === 'count');
    assert.ok(parts.length >= 1);
    for (const s of parts) {
      const before = pl.segs[pl.segs.indexOf(s) - 1];
      assert.strictEqual(before.kind, 'announce');
      assert.strictEqual(before.move, s.move);
      assert.ok(DN.byId[s.move].count, `${s.move} can be counted`);
      const k = lvl.table ? before.table : before.times;
      assert.ok(k >= lvl.lo && k <= lvl.hi);
      assert.strictEqual(s.counts.length, lvl.table ? 10 : k);
      s.counts.forEach((c, i) => {
        assert.strictEqual(c.n, lvl.table ? k * (i + 1) : i + 1);
        assert.strictEqual(c.beat, s.start + i * s.repBeats);
        if (lvl.table) assert.strictEqual(c.label, `${k} × ${i + 1} = ${k * (i + 1)}`);
        // The number is said in the language that was picked, on its beat.
        const word = opts.countLang === 'th' ? DN.thNumWord(c.n) : require('../js/questions.js').numWord(c.n);
        assert.ok(pl.cues.some(q => q.beat === c.beat && q.say[0].lang === opts.countLang && q.say[0].text === word), `${c.n} is said`);
      });
      assert.strictEqual(s.beats, s.counts.length * s.repBeats);
    }
  }
});

test('the dancer keeps its shape in every move', () => {
  const B = DN.BODY, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const all = ids(DN.MOVES).concat(ids(DN.POSES), ['ready', 'cheer']);
  for (const id of all) {
    for (let b = 0; b < 8; b += 0.05) {
      const j = DN.joints(DN.pose(id, b));
      for (const S of ['L', 'R']) {
        for (const k of ['hip', 'knee', 'foot', 'sh', 'el', 'ha']) {
          assert.ok(Number.isFinite(j[k + S].x) && Number.isFinite(j[k + S].y), `${id} ${k}${S} at beat ${b}`);
        }
        assert.ok(Math.abs(dist(j['hip' + S], j['knee' + S]) - B.leg) < 0.1 && Math.abs(dist(j['knee' + S], j['foot' + S]) - B.leg) < 0.1, `${id}: legs do not stretch`);
        assert.ok(Math.abs(dist(j['sh' + S], j['el' + S]) - B.arm) < 0.1 && Math.abs(dist(j['el' + S], j['ha' + S]) - B.arm) < 0.1, `${id}: arms do not stretch`);
        assert.ok(j['foot' + S].y <= 0.01, `${id}: feet stay on or above the ground`);
        assert.ok(j['ha' + S].y > -140 && Math.abs(j['ha' + S].x) < 90, `${id}: hands stay in the picture`);
      }
      assert.ok(Number.isFinite(j.head.x + j.head.y + j.tilt + j.scaleX));
    }
  }
  // Counted moves start and end each count standing the same way, so the counts join up.
  for (const m of DN.MOVES.filter(m => m.count)) {
    const a = DN.joints(DN.pose(m.id, 0)), z = DN.joints(DN.pose(m.id, m.rep));
    assert.ok(dist(a.haL, z.haL) < 0.5 && dist(a.footR, z.footR) < 0.5, `${m.id} loops`);
  }
});

test('songs are well formed', () => {
  for (const s of DN.SONGS) {
    for (const pat of [s.kick, s.snare, s.hat, s.clap, s.bassPat]) assert.ok(pat === '' || /^[x.]{16}$/.test(pat), `${s.id}: ${pat}`);
    assert.ok(s.kick && s.bassPat && s.mel.length % 4 === 0);
    for (const bar of s.mel) {
      assert.match(bar, /^[0-9-]{8}$/);
      for (const ch of bar.replace(/-/g, '')) assert.ok(DN.melNote(s, +ch) >= 55 && DN.melNote(s, +ch) <= 96, 'a note a small speaker can play');
    }
    assert.ok(s.name.th && s.name.en);
  }
});

test('words, pictures and settings', () => {
  assert.deepStrictEqual([1, 10, 11, 20, 21, 35, 40, 96, 100].map(DN.thNumWord),
    ['หนึ่ง', 'สิบ', 'สิบเอ็ด', 'ยี่สิบ', 'ยี่สิบเอ็ด', 'สามสิบห้า', 'สี่สิบ', 'เก้าสิบหก', 'หนึ่งร้อย']);
  const words = DN.MOVES.concat(DN.POSES);
  assert.strictEqual(new Set(ids(words)).size, words.length);
  assert.strictEqual(new Set(words.map(w => w.en)).size, words.length);
  for (const m of DN.MODES) if (m.icon[0] === '@') assert.ok(Y.has(m.icon.slice(1)), `picture ${m.icon}`);
  for (const id of ['music', 'pause', 'play', 'fullscreen', 'close', 'star', 'replay']) assert.ok(Y.has(id), `picture ${id}`);
  assert.strictEqual(DN.defaults(1).level, 'to10');
  assert.strictEqual(DN.defaults(3).level, 'tables-lo');
  assert.strictEqual(DN.defaults(6).level, 'tables-hi');
  assert.deepStrictEqual(Object.keys(I18N.th).sort(), Object.keys(I18N.en).sort(), 'interface text exists in both languages');
});

test('the offline cache holds every script the page loads', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  for (const m of html.matchAll(/<script src="([^"]+)"/g)) assert.ok(sw.includes(`'${m[1]}'`), `${m[1]} is cached`);
});
