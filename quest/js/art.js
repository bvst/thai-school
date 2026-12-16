/* All drawing for the quest game: ground, buildings, trees, people and Thui the buffalo.
   Everything is drawn with canvas shapes, so the game needs no image files. */
(function (root) {
  'use strict';
  var TS = 48; // size of one map tile in world pixels
  var INK = '#3b2a1e';

  function hash(x, y) { var h = (x * 374761393 + y * 668265263) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return (h ^ (h >>> 16)) >>> 0; }
  function ell(c, x, y, rx, ry, fill, stroke) {
    c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.stroke(); }
  }
  function box(c, x, y, w, h, fill, r) {
    c.fillStyle = fill; c.beginPath();
    if (r) { c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); }
    else c.rect(x, y, w, h);
    c.fill();
  }
  function poly(c, pts, fill, stroke, lw) {
    c.beginPath(); c.moveTo(pts[0], pts[1]);
    for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2; c.lineJoin = 'round'; c.stroke(); }
  }
  function line(c, pts, color, lw) {
    c.beginPath(); c.moveTo(pts[0], pts[1]);
    for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.strokeStyle = color; c.lineWidth = lw || 2; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
  }
  function shadow(c, x, y, rx) { ell(c, x, y, rx, rx * 0.35, 'rgba(40,30,10,.2)'); }

  // ---------- ground ----------
  function ground(c, W, tx, ty, t) {
    var x = tx * TS, y = ty * TS, kind = W.tile(tx, ty), h = hash(tx, ty);
    if (kind === W.WATER || kind === W.BRIDGE || kind === W.LOTUS) {
      c.fillStyle = kind === W.LOTUS ? '#4fa3bf' : '#5ab6e6'; c.fillRect(x, y, TS, TS);
      c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 2; c.lineCap = 'round';
      for (var i = 0; i < 2; i++) {
        var wx = x + ((h >> (i * 4)) % 28) + 4 + Math.sin(t * 1.3 + tx + i) * 3, wy = y + 12 + i * 22 + ((h >> 9) % 6);
        c.beginPath(); c.moveTo(wx, wy); c.quadraticCurveTo(wx + 6, wy - 3, wx + 12, wy); c.stroke();
      }
      if (kind === W.LOTUS) {
        ell(c, x + 14 + (h % 9), y + 16 + ((h >> 4) % 8), 9, 6, '#3e9b4f');
        ell(c, x + 34 - ((h >> 7) % 7), y + 34 - ((h >> 3) % 6), 8, 5.5, '#4aaa59');
        if (h % 3 !== 0) lotus(c, x + 30 - ((h >> 5) % 10), y + 20 + ((h >> 8) % 12));
      }
      if (kind === W.BRIDGE) {
        box(c, x, y + 4, TS, TS - 8, '#b9824f');
        c.strokeStyle = '#8a5a33'; c.lineWidth = 2;
        for (var p = 0; p <= TS; p += 12) { c.beginPath(); c.moveTo(x + p, y + 4); c.lineTo(x + p, y + TS - 4); c.stroke(); }
        box(c, x, y + 2, TS, 5, '#8a5a33'); box(c, x, y + TS - 7, TS, 5, '#8a5a33');
      }
      return;
    }
    if (kind === W.RICE) {
      c.fillStyle = '#a9d8c2'; c.fillRect(x, y, TS, TS);
      c.strokeStyle = '#3f9d45'; c.lineWidth = 2; c.lineCap = 'round';
      for (var ry = 0; ry < 3; ry++) for (var rx = 0; rx < 3; rx++) {
        var sx = x + 8 + rx * 16, sy = y + 14 + ry * 16, sway = Math.sin(t * 1.5 + tx + rx) * 1.5;
        c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx - 3 + sway, sy - 9); c.moveTo(sx, sy); c.lineTo(sx + sway, sy - 11); c.moveTo(sx, sy); c.lineTo(sx + 3 + sway, sy - 9); c.stroke();
      }
      c.strokeStyle = '#8fb99f'; c.lineWidth = 2; c.strokeRect(x + 1, y + 1, TS - 2, TS - 2);
      return;
    }
    if (kind === W.PATH || kind === W.YARD) {
      c.fillStyle = kind === W.PATH ? '#e3c48c' : '#eedcb4'; c.fillRect(x, y, TS, TS);
      c.fillStyle = kind === W.PATH ? '#d2b077' : '#e2cc9c';
      ell(c, x + 8 + (h % 30), y + 10 + ((h >> 5) % 28), 3, 2, c.fillStyle);
      ell(c, x + 6 + ((h >> 9) % 34), y + 8 + ((h >> 13) % 32), 2, 1.5, c.fillStyle);
      return;
    }
    c.fillStyle = (tx + ty) % 2 ? '#8ecf68' : '#89ca63'; c.fillRect(x, y, TS, TS);
    if (h % 5 === 0) {
      var gx = x + 10 + (h >> 4) % 28, gy = y + 14 + (h >> 9) % 26;
      line(c, [gx, gy, gx - 3, gy - 6], '#6fb34e', 2); line(c, [gx, gy, gx + 1, gy - 8], '#6fb34e', 2); line(c, [gx, gy, gx + 4, gy - 5], '#6fb34e', 2);
    } else if (h % 17 === 1) {
      var fx = x + 12 + (h >> 4) % 24, fy = y + 12 + (h >> 9) % 24, col = ['#fff', '#ffd43b', '#f783ac'][(h >> 14) % 3];
      for (var a = 0; a < 5; a++) ell(c, fx + Math.cos(a * 1.257) * 3, fy + Math.sin(a * 1.257) * 3, 2, 2, col);
      ell(c, fx, fy, 1.6, 1.6, '#f08c00');
    }
  }
  function lotus(c, x, y) {
    poly(c, [x - 7, y, x - 5, y - 8, x - 1, y - 2], '#f9a8c9'); poly(c, [x + 7, y, x + 5, y - 8, x + 1, y - 2], '#f9a8c9');
    poly(c, [x - 4, y, x, y - 11, x + 4, y], '#f783ac'); ell(c, x, y, 3, 1.5, '#ffd43b');
  }

  // ---------- trees ----------
  function tree(c, tr, t) {
    var x = (tr.x + 0.5) * TS, y = (tr.y + 0.92) * TS, sway = Math.sin(t * 1.2 + tr.x * 2 + tr.y) * 1.2;
    shadow(c, x, y, 17);
    if (tr.kind === 'palm') {
      line(c, [x, y, x + 2, y - 20, x - 1, y - 44], '#8a6a45', 6);
      for (var i = 0; i < 6; i++) {
        var ang = -Math.PI / 2 + (i - 2.5) * 0.62, ex = x - 1 + Math.cos(ang) * 26 + sway, ey = y - 44 + Math.sin(ang) * 14 + 8;
        c.beginPath(); c.moveTo(x - 1, y - 44); c.quadraticCurveTo(x - 1 + Math.cos(ang) * 16, y - 58, ex, ey);
        c.strokeStyle = i % 2 ? '#2f8f46' : '#3aa655'; c.lineWidth = 6; c.lineCap = 'round'; c.stroke();
      }
      ell(c, x - 3, y - 42, 3.5, 3.5, '#6b4a2b'); ell(c, x + 3, y - 41, 3.5, 3.5, '#6b4a2b');
      return;
    }
    if (tr.kind === 'banana') {
      line(c, [x, y, x, y - 22], '#7fae4a', 7);
      [[-20, -34], [-10, -48], [8, -50], [20, -36]].forEach(function (p, i) {
        c.beginPath(); c.moveTo(x, y - 22); c.quadraticCurveTo(x + p[0] * 0.3, y + p[1], x + p[0] + sway, y + p[1] + 10);
        c.quadraticCurveTo(x + p[0] * 0.8, y + p[1] + 16, x, y - 22);
        c.fillStyle = i % 2 ? '#4caf50' : '#66bb5a'; c.fill();
      });
      ell(c, x + 6, y - 22, 4, 6, '#ffd43b');
      return;
    }
    box(c, x - 5, y - 26, 10, 26, '#8a5a33', 3);
    ell(c, x - 13 + sway * 0.5, y - 34, 15, 14, '#2f8f46'); ell(c, x + 13 + sway * 0.5, y - 34, 15, 14, '#2f8f46');
    ell(c, x + sway, y - 46, 19, 17, '#3aa655'); ell(c, x - 6 + sway, y - 51, 7, 5, '#5cc46f');
  }

  // ---------- buildings ----------
  function thaiFlag(c, x, y, w, h) {
    var s = h / 6;
    c.fillStyle = '#da121a'; c.fillRect(x, y, w, h);
    c.fillStyle = '#fff'; c.fillRect(x, y + s, w, s * 4);
    c.fillStyle = '#241d4f'; c.fillRect(x, y + s * 2, w, s * 2);
  }
  function windowBox(c, x, y, w, h) { box(c, x, y, w, h, '#8fd3f4', 2); c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(x, y, w, h); line(c, [x + w / 2, y, x + w / 2, y + h], '#fff', 2); }

  var draw = {
    house: function (c, x, y, w, h) { // Thai wooden house on stilts
      var bx = x + 8, bw = w - 16, by = y + h * 0.42, bh = h * 0.42;
      for (var i = 0; i < 4; i++) box(c, bx + 8 + i * (bw - 22) / 3, by + bh - 4, 6, h - (by - y) - bh + 2, '#6b4a2b');
      box(c, bx, by, bw, bh, '#c18d57');
      c.strokeStyle = '#a5733f'; c.lineWidth = 2;
      for (var p = bx + 12; p < bx + bw; p += 12) { c.beginPath(); c.moveTo(p, by); c.lineTo(p, by + bh); c.stroke(); }
      poly(c, [x - 2, by + 4, x + w / 2, y - 14, x + w + 2, by + 4], '#b5432d', '#8f2f1f', 3);
      line(c, [x + w / 2 - 9, y - 22, x + w / 2 + 4, y - 6], '#8f2f1f', 4); line(c, [x + w / 2 + 9, y - 22, x + w / 2 - 4, y - 6], '#8f2f1f', 4);
      windowBox(c, bx + 14, by + 12, 22, 20); windowBox(c, bx + bw - 36, by + 12, 22, 20);
      box(c, x + w / 2 - 12, by + 10, 24, bh - 10, '#7a4f2a', 2);
      for (i = 0; i < 4; i++) box(c, x + w / 2 - 14 - i, by + bh + i * 6, 28 + i * 2, 5, '#9c7044');
    },
    hut: function (c, x, y, w, h) { // field shelter
      for (var i = 0; i < 2; i++) box(c, x + 12 + i * (w - 30), y + h * 0.45, 6, h * 0.5, '#6b4a2b');
      box(c, x + 6, y + h * 0.62, w - 12, 8, '#b9824f');
      poly(c, [x - 2, y + h * 0.5, x + w / 2, y + 2, x + w + 2, y + h * 0.5], '#d9b35f', '#b98f3a', 3);
      line(c, [x + 18, y + h * 0.42, x + w / 2, y + 12, x + w - 18, y + h * 0.42], '#b98f3a', 2);
    },
    school: function (c, x, y, w, h) {
      box(c, x + 4, y + h * 0.36, w - 8, h * 0.6, '#fff4d6');
      box(c, x + 4, y + h * 0.9, w - 8, h * 0.06, '#d8c49a');
      poly(c, [x - 4, y + h * 0.4, x + 14, y + h * 0.1, x + w - 14, y + h * 0.1, x + w + 4, y + h * 0.4], '#c9402a', '#9c2f1e', 3);
      for (var i = 0; i < 4; i++) { if (i === 1) continue; windowBox(c, x + 20 + i * 54, y + h * 0.52, 34, 28); }
      box(c, x + 70, y + h * 0.5, 40, h * 0.46, '#7a4f2a', 3); ell(c, x + 102, y + h * 0.74, 2.5, 2.5, '#ffd43b');
      box(c, x + w / 2 - 44, y + h * 0.2, 88, 18, '#1f4e9c', 4);
      c.fillStyle = '#fff'; c.font = 'bold 13px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('โรงเรียน', x + w / 2, y + h * 0.2 + 10);
    },
    temple: function (c, x, y, w, h) {
      var cx = x + w / 2;
      box(c, x + 22, y + h * 0.5, w - 44, h * 0.46, '#fffaf0');
      for (var i = 0; i < 3; i++) box(c, x + 14 - i * 5, y + h * 0.96 - 0 + i * 0 - (2 - i) * 7, w - 28 + i * 10, 8, i % 2 ? '#e8dcc0' : '#f5ecd6');
      // three tiers of roof, orange with green edge and gold finials
      [[0.52, 0.2, w * 0.5 + 6], [0.4, 0.1, w * 0.4], [0.28, 0.0, w * 0.29]].forEach(function (r) {
        poly(c, [cx - r[2], y + h * r[0], cx, y + h * r[1] - 8, cx + r[2], y + h * r[0]], '#e8590c', '#2b8a3e', 5);
        line(c, [cx - r[2], y + h * r[0], cx - r[2] - 8, y + h * r[0] - 12], '#f5b301', 4);
        line(c, [cx + r[2], y + h * r[0], cx + r[2] + 8, y + h * r[0] - 12], '#f5b301', 4);
      });
      line(c, [cx, y - 8, cx, y - 26], '#f5b301', 4); ell(c, cx, y - 28, 3.5, 3.5, '#f5b301');
      poly(c, [cx - 46, y + h * 0.52, cx, y + h * 0.26, cx + 46, y + h * 0.52], '#fff3bf', '#f5b301', 3);
      ell(c, cx, y + h * 0.43, 7, 7, '#f5b301');
      [-78, -52, 52, 78].forEach(function (d) { box(c, cx + d - 5, y + h * 0.52, 10, h * 0.42, '#f5ecd6', 2); box(c, cx + d - 7, y + h * 0.52, 14, 6, '#f5b301', 2); });
      box(c, cx - 20, y + h * 0.6, 40, h * 0.36, '#b5432d', 3); line(c, [cx, y + h * 0.6, cx, y + h * 0.96], '#f5b301', 2);
      c.strokeStyle = '#f5b301'; c.lineWidth = 3; c.strokeRect(cx - 20, y + h * 0.6, 40, h * 0.36);
    },
    stage: function (c, x, y, w, h) {
      box(c, x + 4, y + h * 0.5, w - 8, h * 0.4, '#b9824f', 3); box(c, x + 4, y + h * 0.5, w - 8, 9, '#d6a56c', 3);
      for (var i = 0; i < 4; i++) box(c, x + 10 + i * (w - 28) / 3, y + h * 0.86, 8, h * 0.12, '#6b4a2b');
      line(c, [x + 8, y + h * 0.5, x + 8, y + 2], '#6b4a2b', 4); line(c, [x + w - 8, y + h * 0.5, x + w - 8, y + 2], '#6b4a2b', 4);
      c.beginPath(); c.moveTo(x + 8, y + 6); c.quadraticCurveTo(x + w / 2, y + 26, x + w - 8, y + 6); c.strokeStyle = '#6b4a2b'; c.lineWidth = 2; c.stroke();
      var cols = ['#e03131', '#ffd43b', '#2f9e44', '#1971c2', '#f783ac', '#f08c00'];
      for (i = 0; i < 9; i++) {
        var u = (i + 0.5) / 9, fx = x + 8 + u * (w - 16), fy = y + 6 + 20 * (1 - Math.pow(2 * u - 1, 2)) * 0.5 * 2;
        poly(c, [fx - 6, fy, fx + 6, fy, fx, fy + 12], cols[i % cols.length]);
      }
    },
    busstop: function (c, x, y, w, h) {
      box(c, x + 6, y + h * 0.55, w - 12, 8, '#8a5a33', 2); box(c, x + 10, y + h * 0.6, 5, h * 0.36, '#6b4a2b'); box(c, x + w - 15, y + h * 0.6, 5, h * 0.36, '#6b4a2b');
      line(c, [x + w - 6, y + h * 0.95, x + w - 6, y - 16], '#868e96', 4);
      box(c, x + w - 22, y - 30, 32, 24, '#1971c2', 4);
      c.fillStyle = '#fff'; c.font = 'bold 12px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BUS', x + w - 6, y - 17);
    },
    stall: function (c, x, y, w, h) {
      box(c, x + 6, y + h * 0.55, w - 12, h * 0.36, '#c18d57', 3); box(c, x + 6, y + h * 0.55, w - 12, 8, '#dbb07a', 3);
      line(c, [x + 10, y + h * 0.6, x + 10, y + 6], '#6b4a2b', 5); line(c, [x + w - 10, y + h * 0.6, x + w - 10, y + 6], '#6b4a2b', 5);
      var n = 8, sw = (w + 8) / n;
      for (var i = 0; i < n; i++) poly(c, [x - 4 + i * sw, y + 2, x - 4 + (i + 1) * sw, y + 2, x - 4 + (i + 1) * sw, y + 26, x - 4 + (i + 0.5) * sw, y + 33, x - 4 + i * sw, y + 26], i % 2 ? '#fff' : '#e03131');
      var fruit = ['#f08c00', '#f08c00', '#ffd43b', '#e03131', '#e03131', '#2f9e44', '#9c36b5', '#ffd43b'];
      for (i = 0; i < fruit.length; i++) ell(c, x + 22 + i * ((w - 44) / 7), y + h * 0.52 - (i % 2) * 5, 7, 7, fruit[i]);
      for (i = 0; i < 6; i++) ell(c, x + 30 + i * 9, y + h * 0.8, 3.5, 4.5, '#fff3dc', '#d8c49a');
    },
    well: function (c, x, y, w, h) {
      line(c, [x + 8, y + h * 0.7, x + 8, y - 6], '#6b4a2b', 4); line(c, [x + w - 8, y + h * 0.7, x + w - 8, y - 6], '#6b4a2b', 4);
      poly(c, [x, y - 2, x + w / 2, y - 18, x + w, y - 2], '#b5432d');
      ell(c, x + w / 2, y + h * 0.62, w / 2 - 4, 9, '#3d6f8e'); box(c, x + 4, y + h * 0.62, w - 8, h * 0.3, '#adb5bd');
      ell(c, x + w / 2, y + h * 0.92, w / 2 - 4, 6, '#adb5bd'); ell(c, x + w / 2, y + h * 0.62, w / 2 - 4, 8, '#4d8fb3', '#868e96');
      line(c, [x + w / 2, y - 4, x + w / 2, y + 12], '#8a6a45', 2); box(c, x + w / 2 - 5, y + 12, 10, 9, '#8a5a33', 2);
    },
    health: function (c, x, y, w, h) {
      box(c, x + 4, y + h * 0.3, w - 8, h * 0.66, '#ffffff'); box(c, x + 4, y + h * 0.88, w - 8, h * 0.08, '#d3e4dc');
      poly(c, [x - 2, y + h * 0.34, x + 10, y + h * 0.1, x + w - 10, y + h * 0.1, x + w + 2, y + h * 0.34], '#38a169', '#2b7a4f', 3);
      box(c, x + w / 2 - 14, y + h * 0.56, 28, h * 0.4, '#8fd3f4', 3); c.strokeStyle = '#38a169'; c.lineWidth = 3; c.strokeRect(x + w / 2 - 14, y + h * 0.56, 28, h * 0.4);
      windowBox(c, x + 14, y + h * 0.56, 24, 24); windowBox(c, x + w - 38, y + h * 0.56, 24, 24);
      ell(c, x + w / 2, y + h * 0.42, 13, 13, '#fff', '#38a169'); box(c, x + w / 2 - 3, y + h * 0.42 - 9, 6, 18, '#38a169'); box(c, x + w / 2 - 9, y + h * 0.42 - 3, 18, 6, '#38a169');
    },
    flagpole: function (c, x, y, w, h, st) {
      var px = x + w / 2, top = y - 70, up = st.flagUp;
      ell(c, px, y + h * 0.85, 10, 4, '#adb5bd'); line(c, [px, y + h * 0.85, px, top], '#ced4da', 4); ell(c, px, top - 2, 3.5, 3.5, '#f5b301');
      var fy = top + 4 + (1 - up) * 62, wave = Math.sin(st.t * 3) * 2;
      c.save(); c.translate(px + 2, fy); c.transform(1, wave * 0.02, 0, 1, 0, 0); thaiFlag(c, 0, 0, 34, 22); c.restore();
    },
    dog: function (c, x, y, w, h, st) { // Dang, the health volunteer's dog
      var cx = x + w / 2, by = y + h * 0.86, wag = Math.sin(st.t * 8) * 4;
      shadow(c, cx, by, 15);
      line(c, [cx - 13, by - 14, cx - 20 + wag * 0.3, by - 24 + wag], '#b07a45', 4);
      box(c, cx - 12, by - 9, 5, 9, '#9a6a3a', 2); box(c, cx + 6, by - 9, 5, 9, '#9a6a3a', 2);
      ell(c, cx - 2, by - 14, 14, 8.5, '#c68d52'); ell(c, cx - 6, by - 16, 5, 4, '#fff3dc');
      ell(c, cx + 12, by - 22, 8, 7.5, '#c68d52'); ell(c, cx + 17, by - 20, 4.5, 3.5, '#fff3dc');
      poly(c, [cx + 6, by - 27, cx + 4, by - 17, cx + 10, by - 24], '#8a5a33'); ell(c, cx + 20, by - 21, 1.6, 1.4, INK);
      ell(c, cx + 13, by - 24, 1.4, 1.6, INK); box(c, cx + 5, by - 17, 9, 2.5, '#e03131', 1);
    },
    rescue: function (c, x, y, w, h, st) { // rescue point by the river: a post with jugs on a rope
      if (!st.station) return;
      var px = x + w / 2, by = y + h * 0.9;
      line(c, [px, by, px, by - 58], '#8a5a33', 5); line(c, [px, by - 54, px + 18, by - 54], '#8a5a33', 4);
      box(c, px - 15, by - 50, 30, 15, '#fff', 3); c.strokeStyle = '#e03131'; c.lineWidth = 2; c.strokeRect(px - 15, by - 50, 30, 15);
      box(c, px - 2, by - 47, 4, 9, '#e03131'); box(c, px - 5, by - 44, 10, 3, '#e03131');
      line(c, [px + 16, by - 54, px + 16, by - 40], '#d9b35f', 2);
      box(c, px + 8, by - 40, 15, 19, '#74c0fc', 4); box(c, px + 12, by - 44, 7, 5, '#1c7ed6', 1);
      c.beginPath(); c.arc(px + 2, by - 16, 8, 0, 6.3); c.strokeStyle = '#d9b35f'; c.lineWidth = 3; c.stroke();
    },
    jar: function (c, x, y, w, h, st, o) { // earthen water jar with a dragon-jar band
      var cx = x + w / 2, cy = y + h * 0.6, tipped = st.jars[o.point];
      shadow(c, cx, y + h * 0.92, 15);
      c.save(); c.translate(cx, cy); if (tipped) c.rotate(1.9);
      ell(c, 0, 0, 15, 17, '#9c5b2e'); ell(c, 0, -15, 10, 4, '#7a4420');
      ell(c, 0, -15, 8, 3, tipped ? '#5a3216' : '#6ec6f0');
      c.beginPath(); c.moveTo(-13, 2); c.quadraticCurveTo(-6, -5, 0, 2); c.quadraticCurveTo(6, 9, 13, 2); c.strokeStyle = '#e8b04a'; c.lineWidth = 2.5; c.stroke();
      c.restore();
    }
  };

  function object(c, o, st) {
    var f = draw[o.type];
    if (f) f(c, o.x * TS, o.y * TS, o.w * TS, o.h * TS, st, o);
  }
  function boat(c, b, t) {
    var x = b.x * TS, y = b.y * TS + Math.sin(t * 1.5) * 1.5;
    poly(c, [x - 34, y, x + 30, y, x + 40, y - 10, x + 24, y + 9, x - 26, y + 9], '#a8683a', '#7a4420', 2);
    line(c, [x - 30, y - 1, x + 28, y - 1], '#d6a56c', 3);
    line(c, [x - 30, y, x - 46, y - 8], '#868e96', 3);
  }
  function lanternString(c, x1, y1, x2, y2, t, lit) {
    var cols = ['#e03131', '#ffd43b', '#f08c00', '#f783ac', '#2f9e44'];
    c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + 26, x2, y2); c.strokeStyle = '#5c4630'; c.lineWidth = 2; c.stroke();
    for (var i = 1; i < 8; i++) {
      var u = i / 8, x = x1 + (x2 - x1) * u, y = y1 + (y2 - y1) * u + 26 * 2 * u * (1 - u) + 4, sway = Math.sin(t * 2 + i) * 1.5;
      if (lit) { var g = c.createRadialGradient(x, y + 7, 2, x, y + 7, 26); g.addColorStop(0, 'rgba(255,220,120,.55)'); g.addColorStop(1, 'rgba(255,220,120,0)'); c.fillStyle = g; c.fillRect(x - 26, y - 19, 52, 52); }
      ell(c, x + sway, y + 7, 6, 8, cols[i % cols.length]); box(c, x + sway - 3, y - 2, 6, 3, '#5c4630'); box(c, x + sway - 2, y + 14, 4, 4, '#f5b301');
    }
  }

  // ---------- people ----------
  var SKIN = '#f0c49a';
  var LOOKS = {
    girl: { hair: 'bob', hairColor: '#2b1d16', shirt: '#ffffff', bottom: '#27407a', skirt: true, extra: 'bow' },
    boy: { hair: 'short', hairColor: '#2b1d16', shirt: '#ffffff', bottom: '#8c7a4f' },
    grandma: { hair: 'bun', hairColor: '#c9c9c9', shirt: '#b197d6', bottom: '#7a3b5e', long: true, skin: '#e8b98c' },
    vendor: { hair: 'short', hairColor: '#2b1d16', hat: 'ngob', shirt: '#f783ac', bottom: '#5a3a8a', long: true, extra: 'apron' },
    carpenter: { hair: 'short', hairColor: '#2b1d16', shirt: '#f08c00', bottom: '#495057', extra: 'headband', skin: '#d9a273' },
    farmer: { hair: 'short', hairColor: '#2b1d16', hat: 'ngob', shirt: '#2c4a8a', bottom: '#2c4a8a', extra: 'sash', skin: '#d9a273' },
    fisher: { hair: 'short', hairColor: '#555', hat: 'cap', shirt: '#74a9a0', bottom: '#5c6b73', skin: '#d9a273' },
    nurse: { hair: 'bun', hairColor: '#2b1d16', hat: 'nurse', shirt: '#ffffff', bottom: '#ffffff', long: true, extra: 'cross' },
    teacher: { hair: 'bun', hairColor: '#2b1d16', shirt: '#c2a878', bottom: '#c2a878', long: true, extra: 'glasses' },
    monk: { hair: 'bald', shirt: '#f08c00', bottom: '#e8590c', long: true, extra: 'robe', skin: '#e8b98c' },
    tourist: { hair: 'long', hairColor: '#f2cf6b', shirt: '#e03131', bottom: '#1971c2', extra: 'backpack', skin: '#f7d7bd' },
    police: { hair: 'short', hairColor: '#2b1d16', hat: 'cap', shirt: '#8c6d46', bottom: '#5c4630', skin: '#d9a273' },
    volunteer: { hair: 'bob', hairColor: '#2b1d16', shirt: '#4c6ef5', bottom: '#343a40', long: true }
  };

  /** Draw a person standing with their feet at (x, y). o: { dir, moving, t, mood } */
  function person(c, x, y, look, o) {
    var L = typeof look === 'string' ? LOOKS[look] : look;
    o = o || {};
    var t = o.t || 0, mv = !!o.moving, dir = o.dir || 'down';
    var sw = mv ? Math.sin(t * 11) : 0, bob = mv ? Math.abs(sw) * 1.8 : Math.sin(t * 2.2) * 0.5;
    var skin = L.skin || SKIN, look2 = dir === 'left' ? -1 : dir === 'right' ? 1 : 0, back = dir === 'up';
    shadow(c, x, y, 12);
    c.save(); c.translate(x, y);
    if (L.extra === 'backpack' && !back) box(c, -12, -37 - bob, 24, 18, '#2f9e44', 5);
    // Long hair hangs behind the shoulders, so from the front it is drawn before the body.
    if (L.hair === 'long' && !back) box(c, -12, -55 - bob, 24, 30, L.hairColor, 7);
    // legs and shoes
    if (L.long) {
      box(c, -6, -5, 5, 4, skin); box(c, 1, -5, 5, 4, skin);
      poly(c, [-9, -23 - bob, 9, -23 - bob, 10.5, -4, -10.5, -4], L.bottom);
      if (L.bottom === '#7a3b5e' || L.bottom === '#5a3a8a') { line(c, [-10, -8, 10, -8], '#e8b04a', 2); line(c, [-10, -12, 10, -12], '#e8b04a', 1); }
    } else {
      box(c, -6, -13 - Math.max(0, sw) * 3, 5, 12, skin); box(c, 1, -13 - Math.max(0, -sw) * 3, 5, 12, skin);
      if (L.skirt) { box(c, -6, -6 - Math.max(0, sw) * 3, 5, 4, '#fff'); box(c, 1, -6 - Math.max(0, -sw) * 3, 5, 4, '#fff'); }
      if (L.skirt) poly(c, [-9, -23 - bob, 9, -23 - bob, 11.5, -11 - bob, -11.5, -11 - bob], L.bottom);
      else { box(c, -9, -23 - bob, 8.5, 11, L.bottom, 2); box(c, 0.5, -23 - bob, 8.5, 11, L.bottom, 2); }
    }
    box(c, -7, -3 - Math.max(0, sw) * 3, 6.5, 3.5, INK, 1.5); box(c, 0.5, -3 - Math.max(0, -sw) * 3, 6.5, 3.5, INK, 1.5);
    // arms
    var armY = -35 - bob;
    box(c, -13, armY + sw * 2.5, 5, 13, L.extra === 'robe' ? skin : L.shirt, 2.5); box(c, 8, armY - sw * 2.5, 5, 13, L.shirt, 2.5);
    ell(c, -10.5, armY + 14 + sw * 2.5, 2.8, 2.8, skin); ell(c, 10.5, armY + 14 - sw * 2.5, 2.8, 2.8, skin);
    // body
    box(c, -9, -37 - bob, 18, 16, L.extra === 'robe' ? skin : L.shirt, 4);
    if (L.extra === 'robe') poly(c, [9, -37 - bob, 9, -21 - bob, -9, -21 - bob, -9, -27 - bob], L.shirt);
    if (L.extra === 'apron' && !back) box(c, -6, -31 - bob, 12, 20, '#fff', 2);
    if (L.extra === 'sash') { box(c, -9, -25 - bob, 18, 4, '#c92a2a'); for (var k = -8; k < 9; k += 4) box(c, k, -25 - bob, 2, 4, '#fff'); }
    if (L.extra === 'bow' && !back) poly(c, [-4, -36 - bob, 0, -33 - bob, 4, -36 - bob, 4, -30 - bob, 0, -33 - bob, -4, -30 - bob], '#27407a');
    if (L.extra === 'cross' && !back) { box(c, 2, -34 - bob, 2, 6, '#38a169'); box(c, 0, -32 - bob, 6, 2, '#38a169'); }
    if (L.extra === 'backpack' && back) box(c, -8, -36 - bob, 16, 15, '#2f9e44', 4);
    // head
    var hy = -47 - bob;
    if (L.hair === 'long' && back) box(c, -11, hy - 2, 22, 22, L.hairColor, 6);
    if (L.hair === 'bob') box(c, -11.5, hy - 4, 23, 16, L.hairColor, 6);
    if (L.hair === 'bun') ell(c, 0, hy - 12, 5, 4.5, L.hairColor);
    ell(c, 0, hy, 10.5, 10.5, L.hair === 'bald' ? skin : L.hairColor);
    if (!back) {
      if (L.hair !== 'bald') ell(c, look2 * 1.5, hy + 2, 9, 8.6, skin);
      if (L.hair === 'bob') { c.fillStyle = L.hairColor; c.beginPath(); c.ellipse(0, hy - 3, 9.6, 6, 0, Math.PI, 0); c.fill(); }
      var ex = look2 * 3;
      ell(c, -3.6 + ex, hy + 2.5, 1.5, 1.9, INK); ell(c, 3.6 + ex, hy + 2.5, 1.5, 1.9, INK);
      ell(c, -6 + ex, hy + 5.5, 1.8, 1.2, 'rgba(240,120,120,.5)'); ell(c, 6 + ex, hy + 5.5, 1.8, 1.2, 'rgba(240,120,120,.5)');
      // o.mood changes the face: 'sad', 'scared' or 'angry'. The default is a smile.
      c.strokeStyle = INK; c.lineWidth = 1.3; c.lineCap = 'round';
      if (o.mood === 'sad') {
        c.beginPath(); c.arc(ex, hy + 8.2, 2.6, 1.15 * Math.PI, 1.85 * Math.PI); c.stroke();
        c.beginPath(); c.moveTo(-5.6 + ex, hy - 0.6); c.lineTo(-2.2 + ex, hy - 1.8); c.moveTo(5.6 + ex, hy - 0.6); c.lineTo(2.2 + ex, hy - 1.8); c.stroke();
      } else if (o.mood === 'scared') {
        ell(c, ex, hy + 6.6, 1.7, 2, INK);
        c.beginPath(); c.moveTo(-5.6 + ex, hy - 1); c.lineTo(-2.2 + ex, hy - 2.2); c.moveTo(5.6 + ex, hy - 1); c.lineTo(2.2 + ex, hy - 2.2); c.stroke();
      } else if (o.mood === 'angry') {
        c.beginPath(); c.moveTo(-2.4 + ex, hy + 7); c.lineTo(2.4 + ex, hy + 7); c.stroke();
        c.lineWidth = 1.6; c.beginPath(); c.moveTo(-6 + ex, hy - 2.4); c.lineTo(-1.8 + ex, hy - 0.4); c.moveTo(6 + ex, hy - 2.4); c.lineTo(1.8 + ex, hy - 0.4); c.stroke();
      } else { c.beginPath(); c.arc(ex, hy + 5, 2.6, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); }
      if (L.extra === 'glasses') { c.strokeStyle = INK; c.lineWidth = 1.2; c.strokeRect(-6.4 + ex, hy + 0.2, 5, 4.4); c.strokeRect(1.4 + ex, hy + 0.2, 5, 4.4); }
    }
    if (L.extra === 'headband') box(c, -10.5, hy - 6, 21, 3.5, '#c92a2a', 1.5);
    if (L.hat === 'ngob') { poly(c, [-18, hy - 3, 0, hy - 17, 18, hy - 3], '#e3c27a', '#b98f3a', 1.5); ell(c, 0, hy - 3, 18, 3.5, '#d2ac5c'); }
    if (L.hat === 'cap') { c.fillStyle = '#3b5b7a'; c.beginPath(); c.ellipse(0, hy - 3, 10.8, 8, 0, Math.PI, 0); c.fill(); if (!back) box(c, -4 + look2 * 6, hy - 4.5, 12, 3, '#3b5b7a', 1.5); }
    if (L.hat === 'nurse') { box(c, -7, hy - 13, 14, 7, '#fff', 2); if (!back) { box(c, -1, hy - 12, 2, 5, '#38a169'); box(c, -2.5, hy - 10.5, 5, 2, '#38a169'); } }
    c.restore();
  }

  /** Thui the water buffalo, feet at (x, y). */
  function buffalo(c, x, y, o) {
    o = o || {};
    var t = o.t || 0, mv = !!o.moving, f = o.dir === 'left' ? -1 : 1;
    var sw = mv ? Math.sin(t * 10) : 0, bob = mv ? Math.abs(sw) * 1.2 : Math.sin(t * 1.8) * 0.5;
    shadow(c, x, y, 22);
    c.save(); c.translate(x, y); c.scale(f, 1);
    var B = '#5d6470', D = '#474d57';
    box(c, -15, -14 + Math.max(0, sw) * 2, 6, 14, D, 2); box(c, 9, -14 + Math.max(0, -sw) * 2, 6, 14, D, 2);
    box(c, -9, -14 + Math.max(0, -sw) * 2, 6, 14, B, 2); box(c, 3, -14 + Math.max(0, sw) * 2, 6, 14, B, 2);
    line(c, [-20, -24 - bob, -25, -14 - bob + sw * 2], D, 2.5); ell(c, -25, -12 - bob + sw * 2, 2.5, 3, INK);
    ell(c, -1, -22 - bob, 20, 12.5, B); ell(c, -4, -27 - bob, 11, 5, '#6b727f');
    var hx = 19, hy = -29 - bob + (mv ? 0 : Math.sin(t * 1.3) * 1);
    c.strokeStyle = '#e6dfcc'; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(hx - 5, hy - 7); c.quadraticCurveTo(hx - 18, hy - 12, hx - 15, hy - 22); c.stroke();
    c.beginPath(); c.moveTo(hx + 4, hy - 8); c.quadraticCurveTo(hx + 15, hy - 14, hx + 10, hy - 23); c.stroke();
    ell(c, hx - 9, hy - 4, 4, 2.5, D);
    ell(c, hx, hy, 10, 9.5, B); ell(c, hx + 6, hy + 4, 6.5, 5.5, '#8d93a0'); ell(c, hx + 8, hy + 4, 1.3, 1.6, INK); ell(c, hx + 4.5, hy + 5, 1.1, 1.4, INK);
    ell(c, hx + 1, hy - 3, 1.8, 2.1, INK); ell(c, hx + 1.5, hy - 3.6, 0.6, 0.6, '#fff');
    line(c, [hx - 2, hy + 9, hx - 2, hy + 13], '#c92a2a', 2); ell(c, hx - 2, hy + 15, 2.6, 2.6, '#f5b301');
    c.restore();
  }

  // ---------- markers ----------
  function bang(c, x, y, t) {
    var by = y + Math.sin(t * 5) * 3;
    ell(c, x, by, 11, 11, '#ffd43b', INK); poly(c, [x - 4, by + 9, x + 4, by + 9, x, by + 16], '#ffd43b');
    c.fillStyle = INK; c.font = 'bold 17px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', x, by + 1);
  }
  function arrow(c, x, y, t, color) {
    var by = y + Math.sin(t * 6) * 4;
    poly(c, [x - 9, by - 10, x + 9, by - 10, x, by + 4], color || '#e03131', '#fff', 2.5);
  }
  function lanternIcon(c, x, y, s, lit) {
    box(c, x - 3 * s, y - 9 * s, 6 * s, 2.5 * s, '#5c4630');
    ell(c, x, y, 6.5 * s, 8 * s, lit ? '#e8590c' : '#d0c8b8'); ell(c, x - 2 * s, y - 2 * s, 1.8 * s, 3 * s, lit ? '#ffd43b' : '#e8e2d4');
    box(c, x - 2 * s, y + 7.5 * s, 4 * s, 3 * s, lit ? '#f5b301' : '#b8b0a0');
  }

  root.QG_ART = {
    TS: TS, ground: ground, tree: tree, object: object, boat: boat, person: person, buffalo: buffalo, lotus: lotus,
    bang: bang, arrow: arrow, lanternString: lanternString, lanternIcon: lanternIcon, thaiFlag: thaiFlag, LOOKS: LOOKS
  };
})(typeof self !== 'undefined' ? self : globalThis);
