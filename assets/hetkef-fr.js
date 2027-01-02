// hetkef – דף "התקף חרדה מה עושים" (/nefesh/hetkef-charada/). הנשימה והקרקוע ב-rega-core.js. למדידה נשלח רק שם הפעולה.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var box = $('hk-tool'), go = $('hk-go'), cap = $('hk-cap');
  if (!box) return;
  function used(a) { if (window.nefeshUsed) window.nefeshUsed(a); }
  var tabs = [$('hk-t-breath'), $('hk-t-ground')], br = null, lock = null, grounded = false;

  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-line]')) used('call_line');
    else if (e.target.closest('#hk-save')) used('save_to_tik');
  });
  if (!window.Rega) {
    go.addEventListener('click', function () { cap.textContent = 'L’exercice ne s’est pas chargé. Expirez lentement, puis actualisez la page.'; });
    return;
  }
  var Rega = window.Rega;

  // המסך לא נכבה באמצע תרגיל (בדפדפנים שתומכים)
  function awake(on) {
    if (lock) { lock.release().catch(function () {}); lock = null; }
    if (on && navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { lock = l; if (!br || !br.running()) awake(false); }).catch(function () {});
  }
  // תמיד הקצב האיטי, בלי החזקת אוויר
  function start() {
    br = Rega.breath($('hk-breath'), {
      pattern: 'slow', cycles: 12, count: true,
      onStop: function (r) {
        go.textContent = r.cycle ? 'Encore un cycle de respiration' : 'Commencer à respirer';
        awake(false);
        if (r.done) used('breath_done');
      }
    });
    go.textContent = 'Arrêter';
    br.start();
    awake(true);
    if (cap.getBoundingClientRect().bottom > window.innerHeight || go.getBoundingClientRect().top < 0) box.scrollIntoView({ block: 'start' });
    used('breath');
  }
  go.addEventListener('click', function () {
    if (br && br.running()) return br.stop('Nous avons arrêté. Vous pouvez y revenir à tout moment.');
    start();
  });

  function show(i, focus) {
    tabs.forEach(function (t, k) {
      t.setAttribute('aria-selected', String(k === i));
      t.tabIndex = k === i ? 0 : -1;
      $(t.getAttribute('aria-controls')).hidden = k !== i;
    });
    if (focus) tabs[i].focus();
    if (i === 1) {
      if (br && br.running()) br.stop('Nous avons arrêté. Vous pouvez y revenir à tout moment.');
      if (!grounded) { grounded = true; Rega.ground($('hk-ground'), { onDone: function () { used('ground_done'); } }); used('ground'); }
    }
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { show(i); });
    t.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); show(1 - i, true); } });
  });
  window.addEventListener('pagehide', function () { if (br && br.running()) br.stop(); });
  show(0);
})();
