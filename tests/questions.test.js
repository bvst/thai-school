const test = require('node:test');
const assert = require('node:assert');
const D = require('../js/data.js');
const Q = require('../js/questions.js');
const Y = require('../js/symbols.js');
const AUDIO = require('../js/audio.js');
const fs = require('fs');
const path = require('path');

// Small seeded generator so failures can be reproduced.
function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function evalShow(show) {
  const m = show.match(/^(\d+) ([+−×÷]) (\d+)$/);
  if (!m) return null;
  const a = +m[1], b = +m[3];
  return { '+': a + b, '−': a - b, '×': a * b, '÷': a / b }[m[2]];
}

for (const act of Q.ACTIVITIES) {
  act.levels.forEach((lvl, i) => {
    const level = i + 1;
    test(`${act.id} level ${level} makes valid rounds`, () => {
      for (let seed = 1; seed <= 40; seed++) {
        const round = Q.makeRound(act.id, level, seeded(seed));
        assert.strictEqual(round.length, Q.ROUND_SIZE);
        for (const q of round) {
          assert.ok(q.prompt.th && q.prompt.en, 'prompt in both languages');
          if (q.showKind === 'symbol' || q.showKind === 'count') assert.ok(Y.has(q.show), `picture exists: ${q.show}`);
          if (q.say) assert.ok(AUDIO[q.say.lang.slice(0, 2) + '|' + q.say.text], `voice clip exists: ${q.say.text}`);
          if (q.kind === 'spell') {
            assert.strictEqual(q.letters.slice().sort().join(''), q.word.split('').sort().join(''));
            assert.notStrictEqual(q.letters.join(''), q.word, 'letters must be mixed up');
            continue;
          }
          assert.ok(q.choices.length >= 2, 'at least two choices');
          assert.strictEqual(new Set(q.choices).size, q.choices.length, `unique choices: ${q.choices}`);
          if (q.choiceKind === 'symbol') q.choices.forEach(c => assert.ok(Y.has(c), `picture exists: ${c}`));
          assert.ok(q.answer >= 0 && q.answer < q.choices.length, 'answer is one of the choices');
          if (act.subject === 'math' && act.id !== 'm-compare' && act.id !== 'm-count') {
            assert.strictEqual(String(evalShow(q.show)), q.choices[q.answer], `${q.show}`);
          }
        }
        if (act.id.startsWith('m-') && act.id !== 'm-compare' && level > 1) {
          assert.strictEqual(new Set(round.map(q => q.key)).size, round.length, 'no repeated questions');
        }
      }
    });
    test(`${act.id} level ${level} has a sensible grade range`, () => {
      assert.ok(lvl.g[0] >= 1 && lvl.g[1] <= 6 && lvl.g[0] <= lvl.g[1]);
    });
  });
}

test('compare questions have the right sign', () => {
  for (let level = 1; level <= 4; level++) {
    for (const q of Q.makeRound('m-compare', level, seeded(level), 200)) {
      const [l, r] = q.show.split('▢').map(s => {
        s = s.trim();
        if (s.includes('/')) { const [n, d] = s.split('/'); return n / d; }
        return parseFloat(s);
      });
      const want = Math.abs(l - r) < 1e-9 ? '=' : l > r ? '>' : '<';
      assert.strictEqual(q.choices[q.answer], want, q.show);
    }
  }
});

test('counting shows the right number of pictures', () => {
  for (const q of Q.makeRound('m-count', 2, seeded(7))) {
    assert.strictEqual(String(q.count), q.choices[q.answer]);
  }
});

test('helpers', () => {
  assert.strictEqual(Q.toThaiNum(1059), '๑๐๕๙');
  assert.strictEqual(Q.numWord(11), 'eleven');
  assert.strictEqual(Q.numWord(40), 'forty');
  assert.strictEqual(Q.numWord(99), 'ninety-nine');
  assert.strictEqual(Q.numWord(100), 'one hundred');
  assert.deepStrictEqual([10, 9, 8, 7, 6, 5, 4].map(s => Q.stars(s, 10)), [3, 3, 2, 2, 1, 1, 0]);
});

test('recommended level follows the grade', () => {
  assert.strictEqual(Q.recommendedLevel(Q.byId['m-add'], 1), 1);
  assert.strictEqual(Q.recommendedLevel(Q.byId['m-add'], 6), 4);
  assert.strictEqual(Q.recommendedLevel(Q.byId['m-mul'], 1), 1);
  assert.strictEqual(Q.recommendedLevel(Q.byId['en-grammar'], 6), 2);
});

test('content has no duplicates', () => {
  assert.strictEqual(D.CONSONANTS.length, 44);
  assert.strictEqual(new Set(D.CONSONANTS.map(c => c[0])).size, 44);
  assert.strictEqual(new Set(D.WORDS.map(w => w.en)).size, D.WORDS.length);
  for (const w of D.WORDS) assert.ok(Y.has(w.id), `picture for ${w.id}`);
  for (const c of D.CONSONANTS) assert.ok(D.CONSONANT_SOUNDS[c[0]], `sound for ${c[0]}`);
  for (const [good, bad] of D.SPELLING) assert.notStrictEqual(good, bad);
  for (const s of D.TH_SENTENCES.concat(D.EN_SENTENCES)) {
    assert.ok(s[0].includes('___'));
    assert.strictEqual(new Set(s.slice(1)).size, s.length - 1);
  }
});

test('every voice clip is listed and on disk, and English is spoken when it should be', () => {
  for (const it of Q.allSpeech()) {
    const file = AUDIO[it.lang + '|' + it.text];
    assert.ok(file, `clip listed: ${it.text}`);
    assert.ok(fs.statSync(path.join(__dirname, '..', file)).size > 1000, `clip on disk: ${file}`);
  }
  // Hearing the finished sentence would give the grammar answer away, so it is said after answering.
  for (const q of Q.makeRound('en-grammar', 2, seeded(3))) assert.strictEqual(q.sayWhen, 'answer');
  for (const id of ['en-abc', 'en-vocab', 'en-numbers', 'en-spell']) {
    for (const q of Q.makeRound(id, 1, seeded(3))) assert.strictEqual(q.sayWhen, 'ask');
  }
});

test('no device emoji are left in the app', () => {
  const emoji = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\uFE0F]/u;
  for (const f of ['js/data.js', 'js/questions.js', 'js/i18n.js', 'js/app.js', 'js/store.js', 'js/dance.js', 'js/dance-stage.js', 'index.html']) {
    const lines = fs.readFileSync(path.join(__dirname, '..', f), 'utf8').split('\n');
    lines.forEach((line, i) => {
      if (f === 'js/store.js' && line.includes("': '")) return; // the table that converts old emoji avatars
      assert.ok(!emoji.test(line), `${f}:${i + 1} ${line.trim()}`);
    });
  }
});

test('both apps ship the same install helper and valid home-screen icons', () => {
  const a = fs.readFileSync(path.join(__dirname, '..', 'js', 'install.js'), 'utf8');
  const b = fs.readFileSync(path.join(__dirname, '..', 'quest', 'js', 'install.js'), 'utf8');
  assert.strictEqual(a, b);
  for (const dir of ['', 'quest']) {
    const m = JSON.parse(fs.readFileSync(path.join(__dirname, '..', dir, 'manifest.webmanifest'), 'utf8'));
    for (const size of ['192x192', '512x512']) assert.ok(m.icons.some(i => i.sizes === size && i.type === 'image/png'), `${dir} ${size}`);
    for (const i of m.icons) assert.ok(fs.statSync(path.join(__dirname, '..', dir, i.src)).size > 300, i.src);
    const sw = fs.readFileSync(path.join(__dirname, '..', dir, 'sw.js'), 'utf8');
    for (const f of ['js/install.js', 'icons/icon-192.png']) assert.ok(sw.includes(`'${f}'`), `${dir}/sw.js caches ${f}`);
  }
});
