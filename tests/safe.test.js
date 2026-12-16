const test = require('node:test');
const assert = require('node:assert');
const C = require('../safe/js/content.js');

const both = (t, what) => { assert.ok(t && t.th && t.th.trim(), `Thai text: ${what}`); assert.ok(t.en && t.en.trim(), `English text: ${what}`); };

test('five chapters, each with a title and steps in both languages', () => {
  assert.strictEqual(C.CHAPTERS.length, 5);
  assert.strictEqual(new Set(C.CHAPTERS.map(c => c.id)).size, 5);
  for (const ch of C.CHAPTERS) {
    both(ch.title, ch.id);
    assert.ok(ch.steps.length >= 5, `${ch.id} has enough steps`);
    for (const st of ch.steps) {
      both(st.text, `${ch.id} step`);
      for (const p of st.cast || []) {
        assert.ok(C.CAST[p.id], `known character ${p.id}`);
        assert.ok([null, 'sad', 'scared', 'angry'].includes(p.mood), `known mood ${p.mood}`);
      }
      assert.ok(['home', 'night', 'school', 'village'].includes(st.bg), `known background ${st.bg}`);
    }
  }
});

test('every choice has a safe option, and every option explains itself kindly', () => {
  for (const ch of C.CHAPTERS) {
    for (const st of ch.steps.filter(s => s.t === 'choice')) {
      assert.ok(st.options.some(o => o.kind === 'good'), `a safe option exists: ${st.text.en}`);
      assert.ok(st.options.length >= 2 && st.options.length <= 4);
      for (const o of st.options) {
        assert.ok(['good', 'think'].includes(o.kind));
        both(o.text, 'option'); both(o.reply, `reply to: ${o.text.en}`);
        // A child who picks a less safe option is never told they are wrong, bad or stupid.
        if (o.kind !== 'think') continue;
        assert.ok(!/\b(wrong answer|incorrect|bad child|stupid|naughty)\b/i.test(o.reply.en), o.reply.en);
        assert.ok(!/ตอบผิด|เด็กไม่ดี|โง่|ดื้อ/.test(o.reply.th), o.reply.th);
      }
    }
  }
});

test('helplines are the checked Thai numbers and the game teaches the same ones', () => {
  assert.deepStrictEqual(C.HELP.map(h => h.number), ['1387', '1300', '191', '1669']);
  for (const h of C.HELP) { both(h.name, h.number); both(h.what, h.number); assert.ok(h.name.th.includes(h.number)); }
  const steps = C.CHAPTERS.flatMap(c => c.steps);
  const dial = steps.find(s => s.t === 'dial');
  assert.ok(C.HELP.some(h => h.number === dial.number));
  for (const st of steps.filter(s => s.t === 'choice')) {
    for (const o of st.options) if (/^\d+$/.test(o.text.th)) assert.ok(C.HELP.some(h => h.number === o.text.th), `known number ${o.text.th}`);
  }
  const all = JSON.stringify(C);
  for (const n of all.match(/\b1\d{2,3}\b/g) || []) assert.ok(['1387', '1300', '191', '1669'].includes(n), `only checked numbers appear: ${n}`);
});

test('the special steps are complete', () => {
  const steps = C.CHAPTERS.flatMap(c => c.steps);
  const hand = steps.find(s => s.t === 'hand');
  assert.ok(hand.people.length >= 6); hand.people.forEach(id => assert.ok(C.CAST[id], id)); both(hand.reply, 'hand');
  const feel = steps.find(s => s.t === 'feelings');
  assert.ok(feel.feelings.length >= 6); feel.feelings.forEach(f => both(f, 'feeling')); both(feel.reply, 'feelings');
  const br = steps.find(s => s.t === 'breathe');
  both(br.inText, 'in'); both(br.outText, 'out'); both(br.reply, 'breathe');
  for (const k of Object.keys(C.UI)) (Array.isArray(C.UI[k]) ? C.UI[k] : [C.UI[k]]).forEach(t => both(t, `UI ${k}`));
});
