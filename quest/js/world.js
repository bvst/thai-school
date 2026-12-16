/* The village map: tiles, buildings, villagers and things to interact with.
   Works in the browser (window.QG_WORLD) and in Node (tests). */
(function (root) {
  'use strict';
  var W = 28, H = 22;
  var GRASS = 0, PATH = 1, WATER = 2, RICE = 3, BRIDGE = 4, LOTUS = 5, YARD = 6;
  var tiles = [];
  for (var i = 0; i < W * H; i++) tiles.push(GRASS);
  function setT(x, y, t) { if (x >= 0 && y >= 0 && x < W && y < H) tiles[y * W + x] = t; }
  function rect(x1, y1, x2, y2, t) { for (var y = y1; y <= y2; y++) for (var x = x1; x <= x2; x++) setT(x, y, t); }
  function tile(x, y) { return (x < 0 || y < 0 || x >= W || y >= H) ? -1 : tiles[y * W + x]; }

  // --- ground ---
  rect(21, 1, 22, 20, WATER);             // the river
  rect(18, 1, 20, 3, LOTUS);              // lotus pond beside the temple
  rect(24, 2, 26, 7, RICE);               // rice fields east of the river
  rect(23, 13, 26, 19, RICE);
  rect(10, 5, 18, 8, YARD);               // temple yard, where the fair is held
  rect(9, 15, 16, 16, YARD);              // market ground
  rect(1, 11, 26, 11, PATH);              // main road
  rect(21, 11, 22, 11, BRIDGE);
  rect(5, 5, 5, 10, PATH);                // to the school
  rect(14, 9, 14, 10, PATH);              // to the temple
  rect(9, 12, 9, 14, PATH); rect(16, 12, 16, 14, PATH); // to the market
  rect(7, 12, 7, 18, PATH); rect(4, 18, 19, 18, PATH); rect(4, 17, 4, 17, PATH); // to home
  rect(18, 17, 18, 17, PATH);             // to the health station

  // --- buildings and other solid things (x, y = top-left tile) ---
  var objects = [
    { id: 'school', type: 'school', x: 3, y: 2, w: 5, h: 3 },
    { id: 'flagpole', type: 'flagpole', x: 9, y: 5, w: 1, h: 1 },
    { id: 'temple', type: 'temple', x: 11, y: 1, w: 6, h: 4 },
    { id: 'stage', type: 'stage', x: 16, y: 6, w: 3, h: 2 },
    { id: 'busstop', type: 'busstop', x: 1, y: 9, w: 2, h: 1 },
    { id: 'stall', type: 'stall', x: 11, y: 13, w: 4, h: 2 },
    { id: 'wellobj', type: 'well', x: 8, y: 15, w: 1, h: 1 },
    { id: 'home', type: 'house', x: 2, y: 14, w: 4, h: 3 },
    { id: 'health', type: 'health', x: 17, y: 14, w: 3, h: 3 },
    { id: 'hut', type: 'hut', x: 23, y: 8, w: 2, h: 2 },
    { id: 'jar1o', type: 'jar', x: 1, y: 17, w: 1, h: 1, point: 'jar1' },
    { id: 'jar2o', type: 'jar', x: 10, y: 9, w: 1, h: 1, point: 'jar2' },
    { id: 'jar3o', type: 'jar', x: 26, y: 10, w: 1, h: 1, point: 'jar3' }
  ];
  var boat = { x: 21.5, y: 18.6 }; // decoration on the river

  // --- villagers ---
  var npcs = [
    { id: 'grandma', x: 5, y: 17, name: 'ยาย|Grandma' },
    { id: 'vendor', x: 13, y: 15, name: 'ป้าแม่ค้า|Auntie the vendor' },
    { id: 'carpenter', x: 15, y: 7, name: 'ลุงช่างไม้|Uncle the carpenter' },
    { id: 'farmer', x: 24, y: 12, name: 'ลุงชาวนา|Uncle the farmer' },
    { id: 'fisher', x: 20, y: 19, name: 'ลุงชาวประมง|Uncle the fisher' },
    { id: 'nurse', x: 19, y: 17, name: 'พี่พยาบาล|The nurse' },
    { id: 'teacher', x: 6, y: 6, name: 'คุณครู|The teacher' },
    { id: 'monk', x: 12, y: 5, name: 'หลวงตา|The monk' },
    { id: 'tourist', x: 3, y: 10, name: 'แอนนา|Anna' }
  ];
  var TOURIST_AT_TEMPLE = { x: 11, y: 6 };

  // --- things you can walk up to and use ---
  var points = [
    { id: 'thui', x: 25, y: 9, name: 'เจ้าทุย|Thui' },
    { id: 'well', x: 8, y: 15, name: 'บ่อน้ำ|The well' },
    { id: 'pond', x: 19, y: 3, name: 'สระบัว|The lotus pond' },
    { id: 'flag', x: 9, y: 5, name: 'เสาธง|The flagpole' },
    { id: 'jar1', x: 1, y: 17, name: 'โอ่งน้ำ|A water jar' },
    { id: 'jar2', x: 10, y: 9, name: 'โอ่งน้ำ|A water jar' },
    { id: 'jar3', x: 26, y: 10, name: 'โอ่งน้ำ|A water jar' }
  ];
  var START = { x: 6, y: 18 };

  // --- what blocks walking ---
  var solid = [];
  for (i = 0; i < W * H; i++) solid.push(false);
  function block(x, y) { if (x >= 0 && y >= 0 && x < W && y < H) solid[y * W + x] = true; }
  for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
    var t = tile(x, y);
    if (t === WATER || t === RICE || t === LOTUS) block(x, y);
    if (x === 0 || y === 0 || x === W - 1 || y === H - 1) block(x, y);
  }
  objects.forEach(function (o) { for (var yy = o.y; yy < o.y + o.h; yy++) for (var xx = o.x; xx < o.x + o.w; xx++) block(xx, yy); });
  npcs.forEach(function (n) { block(n.x, n.y); });
  block(TOURIST_AT_TEMPLE.x, TOURIST_AT_TEMPLE.y);
  block(25, 9); // Thui's grazing spot is kept free of trees; unblocked again below

  // --- trees: around the edge, and scattered on open grass away from everything else ---
  var trees = [];
  var seed = 20261;
  function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
  function busyNear(x, y) {
    for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
      var xx = x + dx, yy = y + dy;
      if (xx <= 0 || yy <= 0 || xx >= W - 1 || yy >= H - 1) continue;
      if (tile(xx, yy) !== GRASS || solid[yy * W + xx]) return true;
      if (xx === START.x && yy === START.y) return true;
    }
    return false;
  }
  var open = [];
  for (y = 1; y < H - 1; y++) for (x = 1; x < W - 1; x++) if (!busyNear(x, y)) open.push([x, y]);
  open.forEach(function (p) { if (rnd() < 0.3) trees.push({ x: p[0], y: p[1], kind: rnd() < 0.3 ? 'palm' : rnd() < 0.5 ? 'banana' : 'tree' }); });
  for (x = 0; x < W; x++) { trees.push({ x: x, y: 0, kind: 'tree' }); trees.push({ x: x, y: H - 1, kind: 'tree' }); }
  for (y = 1; y < H - 1; y++) {
    if (tile(0, y) !== PATH) trees.push({ x: 0, y: y, kind: 'tree' });
    trees.push({ x: W - 1, y: y, kind: 'tree' });
  }
  trees.forEach(function (tr) { block(tr.x, tr.y); });
  solid[9 * W + 25] = false;

  // --- added later: the safety quests. They are placed after the trees so the village keeps its layout. ---
  [{ id: 'police', x: 8, y: 10, name: 'ลุงตำรวจ|The police officer' },
    { id: 'volunteer', x: 12, y: 19, name: 'ป้า อสม.|The health volunteer' }].forEach(function (n) { npcs.push(n); block(n.x, n.y); });
  [{ id: 'dang', type: 'dog', x: 13, y: 19, w: 1, h: 1 },
    { id: 'rescue', type: 'rescue', x: 20, y: 18, w: 1, h: 1 }].forEach(function (o) { objects.push(o); block(o.x, o.y); });

  function walkable(x, y) { return x >= 0 && y >= 0 && x < W && y < H && !solid[y * W + x]; }

  /** Shortest path as a list of tiles (without the start), or null. */
  function findPath(sx, sy, tx, ty) {
    if (!walkable(tx, ty)) return null;
    if (sx === tx && sy === ty) return [];
    var prev = {}, queue = [[sx, sy]], key = function (a, b) { return b * W + a; };
    prev[key(sx, sy)] = -1;
    var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    while (queue.length) {
      var c = queue.shift();
      if (c[0] === tx && c[1] === ty) {
        var out = [], k = key(tx, ty);
        while (prev[k] !== -1) { out.unshift([k % W, Math.floor(k / W)]); k = prev[k]; }
        return out;
      }
      for (var d = 0; d < 4; d++) {
        var nx = c[0] + dirs[d][0], ny = c[1] + dirs[d][1];
        if (walkable(nx, ny) && prev[key(nx, ny)] === undefined) { prev[key(nx, ny)] = key(c[0], c[1]); queue.push([nx, ny]); }
      }
    }
    return null;
  }

  /** Path to the free tile next to (tx, ty) that is quickest to reach. */
  function pathBeside(sx, sy, tx, ty) {
    var best = null;
    [[0, 1], [-1, 0], [1, 0], [0, -1]].forEach(function (d) {
      var x2 = tx + d[0], y2 = ty + d[1];
      if (!walkable(x2, y2)) return;
      var p = findPath(sx, sy, x2, y2);
      if (p && (!best || p.length < best.length)) best = p;
    });
    return best;
  }

  var api = {
    W: W, H: H, GRASS: GRASS, PATH: PATH, WATER: WATER, RICE: RICE, BRIDGE: BRIDGE, LOTUS: LOTUS, YARD: YARD,
    tile: tile, objects: objects, npcs: npcs, points: points, trees: trees, boat: boat, START: START,
    TOURIST_AT_TEMPLE: TOURIST_AT_TEMPLE, walkable: walkable, findPath: findPath, pathBeside: pathBeside,
    block: function (x, y, on) { solid[y * W + x] = on; }
  };
  root.QG_WORLD = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof self !== 'undefined' ? self : globalThis);
