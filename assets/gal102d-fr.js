(function () {
  'use strict';
  var root = document.querySelector('[data-g102d]');
  if (!root) return;
  var $$ = function (s, c) { return [].slice.call((c || root).querySelectorAll(s)); };
  var say = function (t) { var e = root.querySelector('[data-g102-msg]'); if (e) e.textContent = t; };
  var norm = function (s) {
    return String(s).toLowerCase().replace(/[’‘`]/g, "'").replace(/[.,!?]+$/, '').replace(/\s+/g, ' ').trim();
  };
  var ok = function (given, answer) {
    return answer.split('|').some(function (a) {
      if (/^-?[\d.]+$/.test(a)) return given !== '' && Number(given.replace(',', '.')) === Number(a);
      return norm(given) === norm(a);
    });
  };
  var score = function (set) {
    var all = $$('.g102-q', set), done = 0, right = 0;
    all.forEach(function (q) {
      var f = q.querySelector('.g102-fb');
      if (f.getAttribute('data-ok') !== null) { done++; if (f.getAttribute('data-ok') === '1') right++; }
    });
    var e = set.querySelector('.g102-score');
    if (e) e.textContent = done ? 'Bonnes réponses : ' + right + ' sur ' + done + ' (au total ' + all.length + ' questions).' : '';
  };
  var check = function (q) {
    var radio = q.querySelector('input[type=radio]:checked'), box = q.querySelector('input[data-g102-in]');
    var given = box ? box.value.trim() : radio ? radio.value : '';
    var f = q.querySelector('.g102-fb');
    if (!given) { f.removeAttribute('data-ok'); f.textContent = 'Saisissez ou choisissez une réponse, puis appuyez sur Vérifier.'; return; }
    var good = ok(given, q.getAttribute('data-a'));
    f.setAttribute('data-ok', good ? '1' : '0');
    f.textContent = (good ? 'Correct ! ' : 'Pas encore. ') + q.getAttribute('data-why');
    score(q.closest('.g102-set'));
  };
  root.addEventListener('click', function (ev) {
    var b = ev.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-g102-check')) check(b.closest('.g102-q'));
    else if (b.hasAttribute('data-g102-tab')) {
      var id = b.getAttribute('data-g102-tab');
      $$('[data-g102-tab]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      $$('.g102-set').forEach(function (s) { s.hidden = s.id !== id; });
    } else if (b.hasAttribute('data-g102-reset')) {
      var set = b.closest('.g102-set');
      $$('input', set).forEach(function (i) { if (i.type === 'radio') i.checked = false; else i.value = ''; });
      $$('.g102-fb', set).forEach(function (f) { f.textContent = ''; f.removeAttribute('data-ok'); });
      score(set);
    } else if (b.hasAttribute('data-g102-print')) window.print();
    else if (b.hasAttribute('data-g102-copy')) {
      var text = root.querySelector('[data-g102-doc]').textContent;
      var fail = function () { say('Nous n\'avons pas pu copier. Sélectionnez le texte et copiez-le manuellement.'); };
      if (!navigator.clipboard) return fail();
      navigator.clipboard.writeText(text).then(function () { say('Copié.'); }, fail);
    }
  });
  root.addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter' && ev.target.hasAttribute('data-g102-in')) check(ev.target.closest('.g102-q'));
  });
  var tabs = $$('[data-g102-tab]');
  if (tabs.length) tabs[0].click();
})();
