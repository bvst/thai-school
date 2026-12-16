/* Offline cache: after the first visit the app works with no internet. */
var CACHE = 'rian-sanuk-v6';
importScripts('js/audio.js'); // TS_AUDIO: the list of recorded voice clips
var ASSETS = ['./', 'index.html', 'css/style.css', 'js/symbols.js', 'js/audio.js', 'js/data.js', 'js/questions.js',
  'js/dance.js', 'js/dance-stage.js', 'js/i18n.js', 'js/store.js', 'js/install.js', 'js/app.js', 'manifest.webmanifest', 'icon.svg',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
  // Brave to Tell (safe/) and My Body Is Mine (body/) have no worker of their own, so they are cached here.
  'safe/index.html', 'safe/style.css', 'safe/icon.svg', 'safe/js/content.js', 'safe/js/app.js', 'quest/js/art.js',
  'body/index.html', 'body/icon.svg', 'body/js/content.js'];
var CLIPS = Object.keys(self.TS_AUDIO || {}).map(function (k) { return self.TS_AUDIO[k]; });

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    // The app itself must be cached; a voice clip that fails to download must not block that.
    return c.addAll(ASSETS).then(function () {
      return Promise.all(CLIPS.map(function (u) { return c.add(u).catch(function () {}); }));
    });
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
// Network first so updates arrive when there is a connection; cache when there is none.
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(function (res) {
    if (res.ok && new URL(e.request.url).origin === location.origin) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
    }
    return res;
  }).catch(function () {
    return caches.match(e.request, { ignoreSearch: true }).then(function (hit) { return hit || caches.match('index.html'); });
  }));
});
