/* Question generators. Works in the browser (window.TS_QUESTIONS) and in Node (tests). */
(function (root) {
  'use strict';
  var D = root.TS_DATA || require('./data.js');

  var ROUND_SIZE = 10;
  var THAI_DIGITS = '๐๑๒๓๔๕๖๗๘๙';

  // ---------- helpers ----------
  function randInt(a, b, rng) { return a + Math.floor(rng() * (b - a + 1)); }
  function pick(arr, rng) { return arr[Math.floor(rng() * arr.length)]; }
  function shuffle(arr, rng) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var x = a[i]; a[i] = a[j]; a[j] = x;
    }
    return a;
  }
  function range(a, b) { var r = []; for (var i = a; i <= b; i++) r.push(i); return r; }
  function toThaiNum(n) {
    return String(n).replace(/\d/g, function (d) { return THAI_DIGITS[d]; });
  }
  function stars(score, total) {
    var p = total ? score / total : 0;
    return p >= 0.9 ? 3 : p >= 0.7 ? 2 : p >= 0.5 ? 1 : 0;
  }

  var ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
    'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function numWord(n) {
    if (n < 20) return ONES[n];
    if (n === 100) return 'one hundred';
    return TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '');
  }

  /** Build a multiple-choice question; choices are shuffled unless opts.fixed. */
  function choice(prompt, show, correct, wrong, rng, opts) {
    opts = opts || {};
    var seen = {};
    seen[correct] = true;
    var others = [];
    wrong.forEach(function (w) {
      w = String(w);
      if (!seen[w]) { seen[w] = true; others.push(w); }
    });
    var choices = opts.fixed ? opts.fixed.slice() : shuffle([String(correct)].concat(others.slice(0, 3)), rng);
    return {
      kind: 'choice', prompt: prompt, show: show, showKind: opts.showKind || 'text',
      choices: choices, answer: choices.indexOf(String(correct)),
      say: opts.say || null, sayWhen: opts.sayWhen || 'ask', caption: opts.caption || null, count: opts.count || null,
      choiceKind: opts.choiceKind || null, choiceLang: opts.choiceLang || null,
      key: opts.key || (prompt.en + '|' + show)
    };
  }

  /** Three wrong numbers near the right one (never negative, never equal). */
  function nearNumbers(ans, rng, max) {
    var deltas = shuffle([-1, 1, -2, 2, -3, 3, -10, 10, -5, 5], rng);
    var out = [];
    for (var i = 0; i < deltas.length && out.length < 3; i++) {
      var v = ans + deltas[i];
      if (v >= 0 && (max === undefined || v <= max) && out.indexOf(v) < 0) out.push(v);
    }
    return out;
  }

  function others(pool, item, n, rng, same) {
    return shuffle(pool.filter(function (x) { return !same(x, item); }), rng).slice(0, n);
  }

  /** Call gen() until we have n questions with different keys. */
  function repeat(gen) {
    return function (level, rng, n) {
      var out = [], keys = {}, tries = 0;
      while (out.length < n && tries < n * 30) {
        tries++;
        var q = gen(level, rng);
        if (keys[q.key] && tries < n * 20) continue;
        keys[q.key] = true;
        out.push(q);
      }
      return out;
    };
  }

  /** Take n different items from a pool (repeating only if the pool is small). */
  function fromPool(poolFor, make) {
    return function (level, rng, n) {
      var pool = poolFor(level), items = [];
      while (items.length < n) items = items.concat(shuffle(pool, rng));
      return items.slice(0, n).map(function (it) { return make(it, level, rng, pool); });
    };
  }

  var P = function (th, en) { return { th: th, en: en }; };

  // ---------- Thai ----------
  var consonantObjs = D.CONSONANTS.map(function (c) { return { ch: c[0], word: c[1], label: c[0] + ' ' + c[1] }; });
  function wordsFor(level) {
    return level >= 3 ? D.WORDS : D.WORDS.filter(function (w) { return w.g === level; });
  }

  var thLetters = fromPool(
    function (level) { return consonantObjs.slice(0, [15, 30, 44][level - 1]); },
    function (c, level, rng, pool) {
      var wrong = others(pool, c, 3, rng, function (a, b) { return a.ch === b.ch; });
      var say = { text: D.CONSONANT_SOUNDS[c.ch] + ' ' + c.word, lang: 'th-TH' };
      if (rng() < 0.5) {
        return choice(P('ตัวอักษรนี้คือตัวอะไร', 'Which letter is this?'), c.ch, c.label,
          wrong.map(function (w) { return w.label; }), rng, { say: say });
      }
      return choice(P('ตัวไหนคือ “' + c.label + '”', 'Which one is “' + c.label + '”?'), c.word, c.ch,
        wrong.map(function (w) { return w.ch; }), rng, { say: say, key: 'rev|' + c.ch });
    });

  var thWords = fromPool(wordsFor, function (w, level, rng, pool) {
    var wrong = others(pool, w, 3, rng, function (a, b) { return a.th === b.th; });
    var say = { text: w.th, lang: 'th-TH' };
    if (level >= 3 && rng() < 0.5) {
      return choice(P('ภาพไหนคือคำนี้', 'Which picture matches this word?'), w.th, w.id,
        wrong.map(function (x) { return x.id; }), rng, { say: say, choiceKind: 'symbol', key: 'rev|' + w.th });
    }
    return choice(P('ภาพนี้คือคำว่าอะไร', 'Which word matches the picture?'), w.id, w.th,
      wrong.map(function (x) { return x.th; }), rng, { showKind: 'symbol', say: say });
  });

  var thNumerals = repeat(function (level, rng) {
    var n = randInt(0, [10, 100, 10000][level - 1], rng);
    var wrong = nearNumbers(n, rng);
    if (rng() < 0.5) {
      return choice(P('เลขไทยนี้คือเลขอะไร', 'What number is this Thai numeral?'), toThaiNum(n), n, wrong, rng);
    }
    return choice(P('เลขนี้เขียนเป็นเลขไทยอย่างไร', 'How is this written in Thai numerals?'), String(n),
      toThaiNum(n), wrong.map(toThaiNum), rng);
  });

  var thSpelling = fromPool(
    function (level) { return level === 1 ? D.SPELLING.slice(0, 14) : D.SPELLING; },
    function (pair, level, rng) {
      return choice(P('คำไหนเขียนถูกต้อง', 'Which word is spelled correctly?'), '', pair[0], [pair[1]], rng,
        { key: pair[0], say: { text: pair[0], lang: 'th-TH' } });
    });

  var thSentences = fromPool(
    function () { return D.TH_SENTENCES; },
    function (s, level, rng) {
      return choice(P('เติมคำในช่องว่าง', 'Fill in the blank.'), s[0], s[1], s.slice(2), rng,
        { showKind: 'sentence', say: { text: s[0].replace('___', s[1]), lang: 'th-TH' } });
    });

  // ---------- Maths ----------
  var COUNT_PICTURES = ['apple', 'fish', 'star', 'flower', 'hen', 'ball'];
  var mathQ = function (th, en, show, ans, rng, opts) { return choice(P(th, en), show, ans, nearNumbers(ans, rng), rng, opts); };

  var mCount = repeat(function (level, rng) {
    var n = randInt(1, level === 1 ? 10 : 20, rng);
    return mathQ('นับดูว่ามีกี่อัน', 'How many are there?', pick(COUNT_PICTURES, rng), n, rng,
      { showKind: 'count', count: n, key: 'count|' + n });
  });

  var ADD_MAX = [10, 20, 100, 1000];
  var mAdd = repeat(function (level, rng) {
    var max = ADD_MAX[level - 1], a = randInt(1, max - 1, rng), b = randInt(1, max - a, rng);
    return mathQ('บวกกันได้เท่าไร', 'What is the sum?', a + ' + ' + b, a + b, rng);
  });
  var mSub = repeat(function (level, rng) {
    var max = ADD_MAX[level - 1], a = randInt(2, max, rng), b = randInt(1, a, rng);
    return mathQ('ลบกันเหลือเท่าไร', 'What is the difference?', a + ' − ' + b, a - b, rng);
  });

  var MUL_TABLES = [[2, 5, 10], [2, 3, 4, 5], range(2, 9), range(2, 12)];
  var mMul = repeat(function (level, rng) {
    var a = pick(MUL_TABLES[level - 1], rng), b = randInt(1, level === 4 ? 12 : 10, rng);
    return mathQ('คูณกันได้เท่าไร', 'What is the product?', a + ' × ' + b, a * b, rng);
  });
  var DIV_TABLES = [[2, 5, 10], range(2, 9), range(2, 12)];
  var mDiv = repeat(function (level, rng) {
    var d = pick(DIV_TABLES[level - 1], rng), q = randInt(1, level === 3 ? 12 : 10, rng);
    return mathQ('หารกันได้เท่าไร', 'What is the quotient?', (d * q) + ' ÷ ' + d, q, rng);
  });

  var mCompare = repeat(function (level, rng) {
    var a, b, sa, sb, cmp;
    if (level <= 2) {
      var max = level === 1 ? 20 : 1000;
      a = randInt(0, max, rng); b = rng() < 0.15 ? a : randInt(0, max, rng);
      sa = String(a); sb = String(b); cmp = a - b;
    } else if (level === 3) {
      a = randInt(1, 99, rng); b = rng() < 0.15 ? a : randInt(1, 99, rng);
      sa = (a / 10).toFixed(1); sb = (b / 10).toFixed(1); cmp = a - b;
    } else {
      var d1 = randInt(2, 10, rng), n1 = randInt(1, d1 - 1, rng), d2, n2;
      if (rng() < 0.15 && d1 <= 5) { d2 = d1 * 2; n2 = n1 * 2; }
      else { d2 = randInt(2, 10, rng); n2 = randInt(1, d2 - 1, rng); }
      sa = n1 + '/' + d1; sb = n2 + '/' + d2; cmp = n1 * d2 - n2 * d1;
    }
    var ans = cmp > 0 ? '>' : cmp < 0 ? '<' : '=';
    return choice(P('เลือกเครื่องหมายที่ถูกต้อง', 'Choose the correct sign.'), sa + '  ▢  ' + sb, ans, [], rng,
      { fixed: ['>', '<', '='] });
  });

  var ITEMS = [
    P('ขนม', 'a snack'), P('ดินสอ', 'a pencil'), P('ยางลบ', 'an eraser'),
    P('สมุด', 'a notebook'), P('นม', 'a carton of milk'), P('ไม้บรรทัด', 'a ruler')
  ];
  var mMoney = repeat(function (level, rng) {
    var it = pick(ITEMS, rng), p, pay, n;
    if (level === 1) {
      pay = pick([10, 20], rng); p = randInt(1, pay - 1, rng);
      return mathQ('ซื้อ' + it.th + 'ราคา ' + p + ' บาท จ่ายเงิน ' + pay + ' บาท ได้เงินทอนกี่บาท',
        'You buy ' + it.en + ' for ' + p + ' baht and pay ' + pay + ' baht. How much change do you get?',
        pay + ' − ' + p, pay - p, rng, { showKind: 'hint' });
    }
    if (level === 2) {
      var it2 = pick(ITEMS.filter(function (x) { return x !== it; }), rng);
      p = randInt(3, 45, rng); n = randInt(3, 45, rng);
      if (rng() < 0.5) {
        return mathQ(it.th + 'ราคา ' + p + ' บาท ' + it2.th + 'ราคา ' + n + ' บาท รวมเป็นเงินกี่บาท',
          cap(it.en) + ' costs ' + p + ' baht and ' + it2.en + ' costs ' + n + ' baht. How much altogether?',
          p + ' + ' + n, p + n, rng, { showKind: 'hint' });
      }
      pay = pick([50, 100], rng); p = randInt(5, pay - 5, rng);
      return mathQ('ซื้อ' + it.th + 'ราคา ' + p + ' บาท จ่ายเงิน ' + pay + ' บาท ได้เงินทอนกี่บาท',
        'You buy ' + it.en + ' for ' + p + ' baht and pay ' + pay + ' baht. How much change do you get?',
        pay + ' − ' + p, pay - p, rng, { showKind: 'hint' });
    }
    n = randInt(2, 9, rng); p = randInt(3, 12, rng);
    return mathQ('ซื้อ' + it.th + ' ' + n + ' ชิ้น ชิ้นละ ' + p + ' บาท ต้องจ่ายเงินกี่บาท',
      'You buy ' + n + ' items at ' + p + ' baht each. How much do you pay?',
      n + ' × ' + p, n * p, rng, { showKind: 'hint' });
  });
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  // ---------- English ----------
  var ALPHA = 'abcdefghijklmnopqrstuvwxyz'.split('');
  var enAbc = repeat(function (level, rng) {
    if (level === 1) {
      var l = pick(ALPHA, rng), up = rng() < 0.5;
      var wrong = shuffle(ALPHA.filter(function (x) { return x !== l; }), rng).slice(0, 3);
      var f = up ? function (x) { return x; } : function (x) { return x.toUpperCase(); };
      return choice(P(up ? 'เลือกตัวพิมพ์เล็กของตัวนี้' : 'เลือกตัวพิมพ์ใหญ่ของตัวนี้',
        up ? 'Choose the small letter.' : 'Choose the capital letter.'),
        up ? l.toUpperCase() : l, f(l), wrong.map(f), rng, { say: { text: l.toUpperCase(), lang: 'en-US' } });
    }
    var w = pick(D.WORDS, rng), first = w.en[0];
    var wr = shuffle(ALPHA.filter(function (x) { return x !== first; }), rng).slice(0, 3);
    return choice(P('คำนี้ขึ้นต้นด้วยตัวอะไร', 'Which letter does this word start with?'),
      w.id, first, wr, rng,
      { showKind: 'symbol', caption: '_' + w.en.slice(1), say: { text: w.en, lang: 'en-US' }, key: 'first|' + w.en });
  });

  var enVocab = fromPool(
    function (level) { return level === 1 ? wordsFor(1) : level === 2 ? wordsFor(2).concat(D.COLORS) : D.WORDS.concat(D.COLORS); },
    function (w, level, rng, pool) {
      var wrong = others(pool, w, 3, rng, function (a, b) { return a.en === b.en || a.th === b.th; });
      var say = { text: w.en, lang: 'en-US' };
      if (level === 3) {
        return choice(P('คำนี้แปลว่าอะไร', 'What does this word mean in Thai?'), w.en, w.th,
          wrong.map(function (x) { return x.th; }), rng, { say: say });
      }
      return choice(P('ภาพนี้ภาษาอังกฤษเรียกว่าอะไร', 'What is this in English?'), w.id || w.color, w.en,
        wrong.map(function (x) { return x.en; }), rng,
        { showKind: w.color ? 'color' : 'symbol', say: say, choiceLang: 'en', key: 'vocab|' + w.en });
    });

  var enNumbers = repeat(function (level, rng) {
    var n = level === 1 ? randInt(1, 10, rng) : level === 2 ? randInt(11, 20, rng) : randInt(21, 100, rng);
    var wrong = nearNumbers(n, rng, 100);
    var say = { text: numWord(n), lang: 'en-US' };
    if (rng() < 0.5) {
      return choice(P('เลขนี้ภาษาอังกฤษเขียนอย่างไร', 'How do you write this number in English?'), String(n),
        numWord(n), wrong.map(numWord), rng, { say: say, choiceLang: 'en' });
    }
    return choice(P('คำนี้คือเลขอะไร', 'Which number is this?'), numWord(n), n, wrong, rng, { say: say });
  });

  var enSpell = fromPool(
    function (level) {
      return D.WORDS.filter(function (w) {
        var n = w.en.length;
        return level === 1 ? n === 3 : level === 2 ? (n === 4 || n === 5) : n >= 6;
      });
    },
    function (w, level, rng) {
      var letters = w.en.split(''), mixed = letters;
      for (var i = 0; i < 10 && mixed.join('') === w.en; i++) mixed = shuffle(letters, rng);
      return {
        kind: 'spell', prompt: P('เรียงตัวอักษรให้เป็นคำ', 'Put the letters in order to spell the word.'),
        show: w.id, showKind: 'symbol', hint: w.th, word: w.en, letters: mixed,
        say: { text: w.en, lang: 'en-US' }, sayWhen: 'ask', key: 'spell|' + w.en
      };
    });

  var enGrammar = fromPool(
    function (level) { return level === 1 ? D.EN_SENTENCES.slice(0, 10) : D.EN_SENTENCES; },
    function (s, level, rng) {
      return choice(P('เติมคำในช่องว่าง', 'Fill in the blank.'), s[0], s[1], s.slice(2), rng,
        { showKind: 'sentence', choiceLang: 'en', sayWhen: 'answer', say: { text: s[0].replace('___', s[1]), lang: 'en-US' } });
    });

  // ---------- catalogue ----------
  // Each level lists the grades (ป.) it suits: g = [from, to].
  function lv(from, to, th, en) { return { g: [from, to], name: P(th, en) }; }
  var ACTIVITIES = [
    { id: 'th-letters', subject: 'thai', icon: 'ก', name: P('พยัญชนะไทย', 'Thai letters'), round: thLetters,
      levels: [lv(1, 1, 'ก – ฏ', 'ก – ฏ'), lv(1, 1, 'ก – พ', 'ก – พ'), lv(1, 2, 'ก – ฮ', 'ก – ฮ')] },
    { id: 'th-words', subject: 'thai', icon: '@book', name: P('อ่านคำ', 'Read words'), round: thWords,
      levels: [lv(1, 1, 'คำง่าย', 'Easy words'), lv(1, 2, 'คำยากขึ้น', 'Harder words'), lv(2, 3, 'คำกับภาพ', 'Words and pictures')] },
    { id: 'th-numerals', subject: 'thai', icon: '๑', name: P('เลขไทย', 'Thai numerals'), round: thNumerals,
      levels: [lv(1, 1, '๐ – ๑๐', '0 – 10'), lv(2, 2, 'ถึง ๑๐๐', 'Up to 100'), lv(3, 4, 'ถึง ๑๐,๐๐๐', 'Up to 10,000')] },
    { id: 'th-sentences', subject: 'thai', icon: '@pencil', name: P('เติมคำในประโยค', 'Complete the sentence'), round: thSentences,
      levels: [lv(2, 4, 'ประโยคสั้น', 'Short sentences')] },
    { id: 'th-spelling', subject: 'thai', icon: '@check', name: P('คำที่เขียนถูก', 'Correct spelling'), round: thSpelling,
      levels: [lv(3, 4, 'คำที่ใช้บ่อย', 'Common words'), lv(5, 6, 'คำที่มักเขียนผิด', 'Tricky words')] },

    { id: 'm-count', subject: 'math', icon: '123', name: P('นับจำนวน', 'Counting'), round: mCount,
      levels: [lv(1, 1, '1 – 10', '1 – 10'), lv(1, 1, '1 – 20', '1 – 20')] },
    { id: 'm-add', subject: 'math', icon: '+', name: P('การบวก', 'Addition'), round: mAdd,
      levels: [lv(1, 1, 'ไม่เกิน 10', 'Up to 10'), lv(1, 2, 'ไม่เกิน 20', 'Up to 20'), lv(2, 3, 'ไม่เกิน 100', 'Up to 100'), lv(3, 4, 'ไม่เกิน 1,000', 'Up to 1,000')] },
    { id: 'm-sub', subject: 'math', icon: '−', name: P('การลบ', 'Subtraction'), round: mSub,
      levels: [lv(1, 1, 'ไม่เกิน 10', 'Up to 10'), lv(1, 2, 'ไม่เกิน 20', 'Up to 20'), lv(2, 3, 'ไม่เกิน 100', 'Up to 100'), lv(3, 4, 'ไม่เกิน 1,000', 'Up to 1,000')] },
    { id: 'm-mul', subject: 'math', icon: '×', name: P('สูตรคูณ', 'Times tables'), round: mMul,
      levels: [lv(2, 2, 'แม่ 2, 5, 10', 'Tables 2, 5, 10'), lv(2, 3, 'แม่ 2 – 5', 'Tables 2 – 5'), lv(3, 4, 'แม่ 2 – 9', 'Tables 2 – 9'), lv(4, 6, 'แม่ 2 – 12', 'Tables 2 – 12')] },
    { id: 'm-div', subject: 'math', icon: '÷', name: P('การหาร', 'Division'), round: mDiv,
      levels: [lv(3, 3, 'หารด้วย 2, 5, 10', 'By 2, 5, 10'), lv(3, 4, 'หารด้วย 2 – 9', 'By 2 – 9'), lv(4, 6, 'หารด้วย 2 – 12', 'By 2 – 12')] },
    { id: 'm-compare', subject: 'math', icon: '<>', name: P('มากกว่า น้อยกว่า', 'Greater or less'), round: mCompare,
      levels: [lv(1, 1, 'ไม่เกิน 20', 'Up to 20'), lv(2, 3, 'ไม่เกิน 1,000', 'Up to 1,000'), lv(4, 5, 'ทศนิยม', 'Decimals'), lv(5, 6, 'เศษส่วน', 'Fractions')] },
    { id: 'm-money', subject: 'math', icon: '@coin', name: P('เงินบาท', 'Money (baht)'), round: mMoney,
      levels: [lv(1, 2, 'เงินทอน', 'Change'), lv(2, 3, 'ซื้อของสองอย่าง', 'Two items'), lv(3, 6, 'ซื้อหลายชิ้น', 'Many items')] },

    { id: 'en-abc', subject: 'english', icon: 'Abc', name: P('ตัวอักษร A–Z', 'Letters A–Z'), round: enAbc,
      levels: [lv(1, 1, 'ตัวใหญ่ ตัวเล็ก', 'Capital and small'), lv(1, 2, 'ตัวอักษรแรกของคำ', 'First letter')] },
    { id: 'en-vocab', subject: 'english', icon: '@elephant', name: P('คำศัพท์', 'Vocabulary'), round: enVocab,
      levels: [lv(1, 2, 'คำง่าย', 'Easy words'), lv(2, 3, 'คำยากขึ้นและสี', 'Harder words and colours'), lv(3, 4, 'แปลความหมาย', 'Meanings')] },
    { id: 'en-numbers', subject: 'english', icon: '10', name: P('ตัวเลข', 'Numbers'), round: enNumbers,
      levels: [lv(1, 2, '1 – 10', '1 – 10'), lv(2, 3, '11 – 20', '11 – 20'), lv(3, 4, '21 – 100', '21 – 100')] },
    { id: 'en-spell', subject: 'english', icon: 'c·a·t', name: P('สะกดคำ', 'Spelling'), round: enSpell,
      levels: [lv(2, 3, 'คำ 3 ตัวอักษร', '3-letter words'), lv(3, 4, 'คำ 4–5 ตัวอักษร', '4–5 letter words'), lv(5, 6, 'คำยาว', 'Long words')] },
    { id: 'en-grammar', subject: 'english', icon: '@bubble', name: P('ประโยค', 'Sentences'), round: enGrammar,
      levels: [lv(4, 5, 'ประโยคง่าย', 'Easy sentences'), lv(5, 6, 'ประโยคยากขึ้น', 'Harder sentences')] }
  ];

  var byId = {};
  ACTIVITIES.forEach(function (a) { byId[a.id] = a; });

  function makeRound(id, level, rng, n) {
    var act = byId[id];
    if (!act || level < 1 || level > act.levels.length) throw new Error('Unknown activity/level: ' + id + ' ' + level);
    return act.round(level, rng || Math.random, n || ROUND_SIZE);
  }

  /** The level of an activity that best suits a grade (1-6). */
  function recommendedLevel(act, grade) {
    var best = 1, bestDist = Infinity;
    act.levels.forEach(function (l, i) {
      var dist = grade < l.g[0] ? l.g[0] - grade : grade > l.g[1] ? grade - l.g[1] : 0;
      if (dist < bestDist || (dist === bestDist && dist > 0 && grade > l.g[1])) { bestDist = dist; best = i + 1; }
    });
    return best;
  }

  /** Everything the app can say aloud: [{ lang, text, tts }]. tts is what the voice is given when it differs. */
  function allSpeech() {
    var out = [], seen = {};
    function add(lang, text, tts) {
      if (seen[lang + '|' + text]) return;
      seen[lang + '|' + text] = true;
      out.push({ lang: lang, text: text, tts: tts || text });
    }
    D.CONSONANTS.forEach(function (c) { add('th', D.CONSONANT_SOUNDS[c[0]] + ' ' + c[1]); });
    D.WORDS.forEach(function (w) { add('th', w.th); add('en', w.en); });
    D.COLORS.forEach(function (c) { add('en', c.en); });
    D.SPELLING.forEach(function (p) { add('th', p[0]); });
    D.TH_SENTENCES.forEach(function (s) { add('th', s[0].replace('___', s[1])); });
    D.EN_SENTENCES.forEach(function (s) { add('en', s[0].replace('___', s[1])); });
    ALPHA.forEach(function (l) { add('en', l.toUpperCase(), l.toUpperCase() + '.'); });
    for (var n = 1; n <= 100; n++) add('en', numWord(n));
    return out;
  }

  var api = {
    ACTIVITIES: ACTIVITIES, byId: byId, ROUND_SIZE: ROUND_SIZE, makeRound: makeRound,
    recommendedLevel: recommendedLevel, allSpeech: allSpeech, stars: stars, toThaiNum: toThaiNum, numWord: numWord
  };
  root.TS_QUESTIONS = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof self !== 'undefined' ? self : globalThis);
