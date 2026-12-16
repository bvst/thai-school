const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const W = require('../quest/js/world.js');
const Q = require('../quest/js/quests.js');
const AUDIO = require('../quest/js/audio.js');

function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const known = id => W.npcs.some(n => n.id === id) || W.points.some(p => p.id === id);

test('every villager and object can be reached from the start', () => {
  for (const t of W.npcs.concat(W.points, [W.TOURIST_AT_TEMPLE])) {
    assert.ok(W.pathBeside(W.START.x, W.START.y, t.x, t.y), `reachable: ${t.id || 'tourist at temple'}`);
  }
  assert.ok(W.walkable(W.START.x, W.START.y));
});

test('there are 12 lantern quests and each villager gives one', () => {
  assert.strictEqual(Q.LANTERNS, 12);
  for (const n of W.npcs) assert.ok(Q.QUESTS.some(q => q.giver === n.id && q.lantern), `quest from ${n.id}`);
});

for (const quest of Q.QUESTS) {
  for (const level of [1, 2]) {
    test(`${quest.id} level ${level} builds valid steps`, () => {
      for (let seed = 1; seed <= 60; seed++) {
        const steps = quest.build(level, seeded(seed), seed % 2 ? 'girl' : 'boy');
        assert.ok(steps.length >= 2);
        const asked = new Set();
        for (const st of steps) {
          if (st.t === 'say') {
            assert.ok(st.text.th && st.text.en);
            assert.ok(st.who === null || st.who === 'thui' || known(st.who), `speaker ${st.who}`);
          }
          if (st.t === 'go') { assert.ok(known(st.to), `target ${st.to}`); assert.ok(st.hint.th && st.hint.en); }
          if (st.t === 'collect') st.ids.forEach(id => assert.ok(known(id), `target ${id}`));
          if (st.say) assert.ok(AUDIO[st.say], `voice clip: ${st.say}`);
          if (st.t !== 'ask') continue;
          const q = st.question;
          assert.ok(q.q.th && q.q.en, 'question in both languages');
          assert.ok(q.choices.length >= 3 && q.choices.length <= 4, `3 or 4 choices: ${q.q.en}`);
          assert.strictEqual(new Set(q.choices.map(c => c.th)).size, q.choices.length, `different Thai choices: ${q.q.en}`);
          assert.strictEqual(new Set(q.choices.map(c => c.en)).size, q.choices.length, `different English choices: ${q.q.en}`);
          assert.ok(q.answer >= 0 && q.answer < q.choices.length);
          assert.ok(!asked.has(q.q.th), `question not repeated in one quest: ${q.q.en}`);
          asked.add(q.q.th);
          if (q.expr) {
            const want = Function('"use strict";return (' + q.expr + ')')();
            assert.ok(Math.abs(want - q.value) < 1e-9, `${q.expr} = ${q.value}`);
            if (!q.q.en.includes('18:00')) assert.strictEqual(parseFloat(q.choices[q.answer].th), q.value, q.q.en);
            assert.ok(q.value > 0, `positive answer: ${q.q.en}`);
          }
          if (q.english) {
            assert.ok(AUDIO[q.say], `voice clip: ${q.say}`);
            assert.ok(AUDIO[q.sayRight], `voice clip: ${q.sayRight}`);
            assert.ok(q.gloss);
          }
        }
        if (quest.lantern) assert.ok(steps.filter(s => s.t === 'ask').length >= 4, 'at least 4 questions');
      }
    });
  }
}

test('time question: the answer is the time left until 18:00', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const q = Q.byId.stage.build(1, seeded(seed)).filter(s => s.t === 'ask').map(s => s.question).find(x => x.q.en.includes('18:00'));
    const m = q.choices[q.answer].en.match(/(\d+) hours?(?: (\d+) minutes)?/);
    assert.strictEqual(+m[1] * 60 + (+m[2] || 0), q.value, q.q.en);
  }
});

test('every recorded line is on disk', () => {
  for (const line of Q.allSpeech()) assert.ok(fs.statSync(path.join(__dirname, '..', 'quest', AUDIO[line])).size > 1000, line);
});

test('the music is well formed and the game calls only sounds that exist', () => {
  const SND = require('../quest/js/sound.js');
  for (const [id, t] of Object.entries(SND.TUNES)) {
    assert.strictEqual(t.mel.length, t.chords.length, `${id}: one chord for every bar`);
    assert.ok(t.mel.length % 8 === 0 && t.bpm >= 70 && t.bpm <= 130);
    for (const c of t.chords) assert.ok(SND.CHORDS[c], `${id}: chord ${c}`);
    assert.match(t.arp, /^[0-3.]{8}$/);
    for (const line of ['kick', 'ching', 'shaker', 'block']) if (t[line]) assert.match(t[line], /^[x.]{8}$/);
    for (const b of t.busy) assert.ok(t[b], `${id}: ${b} exists`);
    t.mel.forEach((bar, i) => {
      assert.match(bar, /^[0-9.-]{8}$/);
      for (const n of SND.barNotes(t, i)) {
        assert.ok(n.midi >= 60 && n.midi <= 88, `${id}: a note a small speaker can play`);
        assert.ok(n.step + n.steps <= 8, 'a note ends inside its bar');
      }
    });
    if (id === 'village') assert.ok(t.mel.includes('........'), 'the village tune has bars of rest');
  }
  const game = fs.readFileSync(path.join(__dirname, '..', 'quest', 'js', 'game.js'), 'utf8');
  const used = [...game.matchAll(/beep\('([a-z]+)'\)/g)].map(m => m[1]);
  assert.ok(used.length >= 12);
  for (const name of used) assert.ok(SND.FX.includes(name), `sound effect ${name}`);
  const html = fs.readFileSync(path.join(__dirname, '..', 'quest', 'index.html'), 'utf8'), sw = fs.readFileSync(path.join(__dirname, '..', 'quest', 'sw.js'), 'utf8');
  for (const m of html.matchAll(/<script src="([^"]+)"/g)) assert.ok(sw.includes(`'${m[1]}'`), `${m[1]} is cached for offline play`);
});

test('nothing you can use stands directly above a villager', () => {
  // A tap on the tile above a villager selects the villager (their head is drawn there),
  // so a jar, well or other point in that spot could never be tapped.
  for (const n of W.npcs.concat([W.TOURIST_AT_TEMPLE])) {
    for (const p of W.points) assert.ok(!(p.x === n.x && p.y === n.y - 1), `${p.id} is hidden behind ${n.id || 'the visitor at the temple'}`);
    for (const m of W.npcs) assert.ok(!(m !== n && m.x === n.x && m.y === n.y - 1), `${m.id} is hidden behind ${n.id}`);
  }
});
