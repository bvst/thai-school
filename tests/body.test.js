const test = require('node:test');
const assert = require('node:assert');
const C = require('../body/js/content.js');

const both = (t, what) => { assert.ok(t && t.th && t.th.trim(), `Thai text: ${what}`); assert.ok(t.en && t.en.trim(), `English text: ${what}`); };
const steps = C.CHAPTERS.flatMap(c => c.steps);

test('five chapters with complete steps in both languages', () => {
  assert.strictEqual(C.CHAPTERS.length, 5);
  assert.strictEqual(new Set(C.CHAPTERS.map(c => c.id)).size, 5);
  for (const ch of C.CHAPTERS) {
    both(ch.title, ch.id);
    assert.ok(ch.steps.length >= 5, `${ch.id} has enough steps`);
    for (const st of ch.steps) {
      both(st.text, `${ch.id} step`);
      for (const p of st.cast || []) assert.ok(C.CAST[p.id], `known character ${p.id}`);
      assert.ok(['home', 'night', 'school', 'village'].includes(st.bg), `known background ${st.bg}`);
    }
  }
});

test('every choice has a safe option and kind explanations', () => {
  for (const st of steps.filter(s => s.t === 'choice')) {
    assert.ok(st.options.some(o => o.kind === 'good'), `a safe option exists: ${st.text.en}`);
    for (const o of st.options) {
      both(o.text, 'option'); both(o.reply, `reply to: ${o.text.en}`);
      if (o.kind !== 'think') continue;
      assert.ok(!/\b(wrong answer|incorrect|bad child|stupid|naughty|your fault\b(?! at all))/i.test(o.reply.en.replace(/not (the child's|Ton's|Fah's|your) fault/gi, '')), o.reply.en);
      assert.ok(!/ตอบผิด|เด็กไม่ดี|โง่|ดื้อ/.test(o.reply.th), o.reply.th);
    }
  }
});

test('no step draws a child together with the person who is a risk', () => {
  // Risky people (a neighbour, "an adult", an older child, someone online) are described in words only.
  const trusted = ['kru', 'grandma', 'nurse', 'mum', 'aunt', 'volunteer', 'monk', 'headman', 'police', 'ton', 'fah'];
  for (const st of steps) for (const p of st.cast || []) assert.ok(trusted.includes(p.id), `${p.id} in: ${st.text.en}`);
  const risky = steps.filter(s => /neighbour invites|adult asks to touch|older child shows|adult gives Ton money|online game/.test(s.text.en));
  assert.ok(risky.length >= 5);
  for (const st of risky) assert.strictEqual(st.cast.length, 1, `child shown alone: ${st.text.en}`);
});

test('the private-parts step and the special steps are complete', () => {
  const pick = steps.find(s => s.t === 'pick');
  assert.deepStrictEqual(pick.items.filter(i => i.right).map(i => i.text.en).sort(), ['Between the legs', 'Bottom', 'Chest', 'Mouth']);
  pick.items.forEach(i => both(i.text, 'body part')); both(pick.reply, 'pick'); both(pick.other, 'pick other');
  const hand = steps.find(s => s.t === 'hand');
  hand.people.forEach(id => assert.ok(C.CAST[id], id)); both(hand.reply, 'hand');
  assert.strictEqual(steps.find(s => s.t === 'dial').number, '1387');
  for (const k of Object.keys(C.UI)) (Array.isArray(C.UI[k]) ? C.UI[k] : [C.UI[k]]).forEach(t => both(t, `UI ${k}`));
  assert.strictEqual(C.UI.title.en, 'My Body Is Mine');
});

test('only the checked helpline numbers appear', () => {
  assert.deepStrictEqual(C.HELP.map(h => h.number), ['1387', '1300', '191', '1669']);
  for (const n of JSON.stringify({ c: C.CHAPTERS, u: C.UI }).match(/\b1\d{2,3}\b/g) || []) assert.ok(['1387', '1300', '191', '1669'].includes(n), n);
});

test('key protective messages are present', () => {
  const all = steps.map(s => s.text.en + ' ' + (s.options || []).map(o => o.reply.en).join(' ') + ' ' + (s.reply ? s.reply.en : '')).join(' ');
  for (const phrase of ['belongs to you', 'never has to be a secret', 'someone the child knows', 'never the child\'s fault', 'freezes', 'never too late', 'keep telling', 'girls and for boys'])
    assert.ok(all.toLowerCase().includes(phrase), `message present: ${phrase}`);
});
