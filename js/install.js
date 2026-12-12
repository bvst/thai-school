/* Helps a pupil put the app on the phone's home screen.
   quest/js/install.js is an exact copy of this file, so each app stays self-contained. */
(function (root) {
  'use strict';
  var nav = root.navigator || {}, ua = nav.userAgent || '';
  var deferred = null, installed = false, listeners = [];
  var ios = /iPad|iPhone|iPod/.test(ua) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);
  var web = /^https?:$/.test(root.location ? root.location.protocol : '');

  function standalone() {
    try { return nav.standalone === true || (!!root.matchMedia && root.matchMedia('(display-mode: standalone)').matches); }
    catch (e) { return false; }
  }
  function notify() { listeners.forEach(function (f) { try { f(); } catch (e) { /* ignore */ } }); }

  if (root.addEventListener) {
    // Chrome, Edge and Samsung Internet fire this when the app can be installed with one tap.
    root.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; notify(); });
    root.addEventListener('appinstalled', function () { deferred = null; installed = true; notify(); });
  }

  root.TS_INSTALL = {
    /** 'installed' | 'prompt' (one-tap install) | 'ios' (show Safari steps) | 'manual' (show browser-menu steps) | 'none' */
    state: function () {
      if (installed || standalone()) return 'installed';
      if (deferred) return 'prompt';
      if (!web) return 'none';
      if (ios) return 'ios';
      return nav.maxTouchPoints > 0 ? 'manual' : 'none';
    },
    /** Show the browser's own install dialog. Call from a tap. */
    install: function () {
      if (!deferred) return;
      var d = deferred;
      deferred = null;
      try {
        d.prompt();
        if (d.userChoice && d.userChoice.then) d.userChoice.then(function (c) { if (c && c.outcome === 'accepted') installed = true; notify(); }, notify);
      } catch (e) { notify(); }
    },
    onChange: function (f) { listeners.push(f); }
  };
})(typeof self !== 'undefined' ? self : globalThis);
