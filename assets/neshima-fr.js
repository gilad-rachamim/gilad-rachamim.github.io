// neshima – דף "נשימות להרגעה" (/nefesh/neshima/). הנשימה עצמה ב-rega-core.js. למדידה נשלח רק שם הקצב, לעולם לא תוכן אישי.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var box = $('nsh-tool'), go = $('nsh-go'), cap = $('nsh-cap'), info = $('nsh-info');
  if (!box) return;
  function used(a, extra) { if (window.nefeshUsed) window.nefeshUsed(a, extra); }
  if (!window.Rega) {
    go.addEventListener('click', function () { cap.textContent = 'La respiration ne s’est pas chargée. Actualisez la page.'; });
    return;
  }
  var Rega = window.Rega, prefs = Rega.prefs.get(), cycles = 4, br = null, lock = null;
  var all = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };

  // המסך לא נכבה באמצע תרגיל (בדפדפנים שתומכים)
  function awake(on) {
    if (lock) { lock.release().catch(function () {}); lock = null; }
    if (on && navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { lock = l; if (!br || !br.running()) awake(false); }).catch(function () {});
  }
  function example() {
    return 'Par exemple : ' + Rega.PATTERNS[prefs.pattern].phases.map(function (p) { return p[0] + ' ' + p[1]; }).join(', ') + ' (en secondes).';
  }
  function length() {
    var sec = Rega.PATTERNS[prefs.pattern].phases.reduce(function (s, p) { return s + p[1]; }, 0) * cycles;
    var t = sec < 60 ? 'Moins d’une minute' : sec < 90 ? 'environ une minute' : 'environ ' + Math.round(sec / 60) + ' minutes';
    return cycles + ' cycles, ' + t + '. Arrêtez quand vous voulez.';
  }
  function paint() {
    all('[data-pattern]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-pattern') === prefs.pattern)); });
    all('[data-cycles]').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-cycles') === cycles)); });
    all('[data-toggle]').forEach(function (b) { b.setAttribute('aria-pressed', String(!!prefs[b.getAttribute('data-toggle')])); });
    info.textContent = length();
  }
  // כל שינוי בהגדרות: עוצרים, ובונים מחדש בלחיצה הבאה
  function reset() {
    if (br && br.running()) br.stop();
    br = null;
    go.textContent = 'Commencer à respirer';
    paint();
    cap.textContent = example();
  }
  function start() {
    br = Rega.breath($('nsh-breath'), {
      pattern: prefs.pattern, cycles: cycles, vibrate: prefs.vibrate, voice: prefs.sound, count: true,
      onStop: function (r) {
        go.textContent = r.cycle ? 'Encore un cycle de respiration' : 'Commencer à respirer';
        awake(false);
        if (r.done) used('breath_done', { pattern: prefs.pattern });
      }
    });
    go.textContent = 'Arrêter';
    br.start();
    awake(true);
    // שהעיגול והכיתוב יהיו על המסך כבר מהשאיפה הראשונה
    if (cap.getBoundingClientRect().bottom > window.innerHeight || go.getBoundingClientRect().top < 0) box.scrollIntoView({ block: 'start' });
    used('breath', { pattern: prefs.pattern });
  }
  function choose(patch) {
    for (var k in patch) prefs[k] = patch[k];
    Rega.prefs.set(patch);
    reset();
  }

  if (!navigator.vibrate) all('[data-toggle=vibrate]').forEach(function (b) { b.hidden = true; });
  if (!window.speechSynthesis) all('[data-toggle=sound]').forEach(function (b) { b.hidden = true; });

  go.addEventListener('click', function () {
    if (br && br.running()) return br.stop('Nous avons arrêté. Vous pouvez y revenir à tout moment.');
    start();
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-pattern], [data-cycles], [data-toggle], [data-try], [data-line]');
    if (!b) return;
    if (b.hasAttribute('data-line')) return used('call_line', { line: b.getAttribute('data-line') });
    if (b.hasAttribute('data-pattern')) { choose({ pattern: b.getAttribute('data-pattern') }); used('pattern_' + prefs.pattern); }
    else if (b.hasAttribute('data-cycles')) { cycles = +b.getAttribute('data-cycles'); reset(); }
    else if (b.hasAttribute('data-toggle')) { var k = b.getAttribute('data-toggle'), p = {}; p[k] = !prefs[k]; choose(p); }
    else {
      choose({ pattern: b.getAttribute('data-try') });
      used('try_' + prefs.pattern);
      box.scrollIntoView({ block: 'start' });
      go.focus({ preventScroll: true });
    }
  });
  window.addEventListener('pagehide', function () { if (br && br.running()) br.stop(); });

  reset();
})();
