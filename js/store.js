/* Pupil profiles and results, kept in localStorage on this device. */
(function (root) {
  'use strict';
  var KEY = 'rianSanuk.v1';
  var Q = root.TS_QUESTIONS;

  // Pupils saved before the app had its own pictures chose an emoji; map it to the matching picture.
  var OLD_AVATARS = { '🐱': 'cat', '🐶': 'dog', '🐵': 'monkey', '🐘': 'elephant', '🐯': 'tiger', '🐰': 'rabbit',
    '🐸': 'frog', '🐼': 'bear', '🐷': 'pig', '🐔': 'hen', '🐢': 'turtle', '🐝': 'bee' };

  function load() {
    try {
      var d = JSON.parse(localStorage.getItem(KEY));
      if (d && Array.isArray(d.pupils)) {
        d.pupils.forEach(function (p) { p.avatar = OLD_AVATARS[p.avatar] || p.avatar; });
        return d;
      }
    } catch (e) { /* no storage or bad data: start fresh */ }
    return { lang: 'th', sound: true, pupils: [], current: null };
  }

  var store = {
    data: load(),
    save: function () {
      try { localStorage.setItem(KEY, JSON.stringify(store.data)); } catch (e) { /* storage full or blocked */ }
    },
    current: function () {
      var id = store.data.current;
      return store.data.pupils.filter(function (p) { return p.id === id; })[0] || null;
    },
    addPupil: function (name, grade, avatar) {
      var p = { id: 'p' + Date.now() + Math.floor(Math.random() * 1000), name: name, grade: grade, avatar: avatar, results: {} };
      store.data.pupils.push(p);
      store.data.current = p.id;
      store.save();
      return p;
    },
    removePupil: function (id) {
      store.data.pupils = store.data.pupils.filter(function (p) { return p.id !== id; });
      if (store.data.current === id) store.data.current = null;
      store.save();
    },
    /** Save one finished round; returns { stars, newBest }. */
    record: function (pupil, actId, level, score, total) {
      var key = actId + ':' + level;
      var r = pupil.results[key] || { best: 0, stars: 0, plays: 0, last: 0 };
      var newBest = score > r.best;
      r.best = Math.max(r.best, score);
      r.stars = Math.max(r.stars, Q.stars(score, total));
      r.plays++;
      r.last = Date.now();
      pupil.results[key] = r;
      store.save();
      return { stars: Q.stars(score, total), newBest: newBest && r.plays > 1 };
    },
    result: function (pupil, actId, level) { return pupil.results[actId + ':' + level] || null; },
    /** Totals for a pupil: stars (all and per subject), rounds played, last played time. */
    totals: function (pupil) {
      var t = { stars: 0, plays: 0, last: 0, bySubject: {} };
      Object.keys(pupil.results).forEach(function (key) {
        var r = pupil.results[key], act = Q.byId[key.split(':')[0]];
        if (!act) return;
        t.stars += r.stars; t.plays += r.plays; t.last = Math.max(t.last, r.last);
        t.bySubject[act.subject] = (t.bySubject[act.subject] || 0) + r.stars;
      });
      return t;
    },
    maxStars: function () {
      return Q.ACTIVITIES.reduce(function (n, a) { return n + a.levels.length * 3; }, 0);
    }
  };
  root.TS_STORE = store;
})(typeof self !== 'undefined' ? self : globalThis);
