/* גל 105ד: תיק לידה, קפיצת גדילה, גמילה מחיתולים. הכול בדפדפן. */
(function () {
  var box = document.querySelector('[data-g105]');
  if (!box) return;
  var kind = box.getAttribute('data-g105');
  function $(s) { return box.querySelector(s); }
  function all(s) { return Array.prototype.slice.call(box.querySelectorAll(s)); }
  function status(t) { var s = $('[data-status]'); if (s) s.textContent = t; }
  function on(sel, fn) { all(sel).forEach(function (b) { b.addEventListener('click', fn); }); }
  function copy(t) {
    if (!t) { status('Rien à copier.'); return; }
    navigator.clipboard.writeText(t).then(function () { status('Copié.'); }, function () { status('La copie a été bloquée. Sélectionnez le texte et copiez-le manuellement.'); });
  }
  on('[data-print]', function () { window.print(); });
  var boxes = all('input[type=checkbox]');

  if (kind === 'tik') {
    var KEY = 'g105-tik';
    try {
      var saved = JSON.parse(localStorage.getItem(KEY) || '[]');
      boxes.forEach(function (c) { c.checked = saved.indexOf(c.value) > -1; });
    } catch (e) {}
    var upd = function () {
      var done = boxes.filter(function (c) { return c.checked; });
      try { localStorage.setItem(KEY, JSON.stringify(done.map(function (c) { return c.value; }))); } catch (e) {}
      status('Prêt : ' + done.length + ' sur ' + boxes.length + ' éléments.');
    };
    boxes.forEach(function (c) { c.addEventListener('change', upd); });
    upd();
    on('[data-copy]', function () {
      var left = boxes.filter(function (c) { return !c.checked; }).map(function (c) { return '- ' + c.value; });
      copy(left.length ? 'Il manque encore dans le sac de maternité :\n' + left.join('\n') : '');
    });
    on('[data-reset]', function () { boxes.forEach(function (c) { c.checked = false; }); upd(); });
  }

  if (kind === 'kfitza') {
    var doc = $('[data-doc]');
    on('[data-calc]', function () {
      var v = $('[data-birth]').value;
      var b = v ? new Date(v + 'T00:00:00') : null;
      var now = new Date(); now.setHours(0, 0, 0, 0);
      if (!b || isNaN(b.getTime()) || b > now) { doc.textContent = ''; status('Choisissez une date de naissance déjà passée.'); return; }
      function addDays(n) { var d = new Date(b); d.setDate(d.getDate() + n); return d; }
      function addMonths(n) { var d = new Date(b); d.setMonth(d.getMonth() + n); if (d.getDate() !== b.getDate()) d.setDate(0); return d; }
      var items = [['10 jours', addDays(10)], ['3 semaines', addDays(21)], ['6 semaines', addDays(42)], ['3 mois', addMonths(3)], ['6 mois', addMonths(6)]];
      var next = null;
      var lines = items.map(function (it) {
        var diff = Math.round((it[1] - now) / 86400000);
        if (diff >= 0 && !next) next = it;
        var when = diff === 0 ? 'Aujourd\'hui' : diff > 0 ? 'Dans ' + diff + ' jours' : 'Déjà passé';
        return 'Vers ' + it[0] + ': ' + it[1].toLocaleDateString('fr-FR') + ' (' + when + ')';
      });
      doc.textContent = 'Périodes courantes des poussées de croissance (approximatives) :\n' + lines.join('\n');
      status(next ? 'Prochaine période courante : vers ' + next[0] + ', ' + next[1].toLocaleDateString('fr-FR') + '.' : 'Toutes les périodes de la liste sont passées. Les poussées de croissance peuvent survenir à tout âge.');
    });
    on('[data-copy]', function () { copy(doc.textContent); });
  }

  if (kind === 'gmila') {
    on('[data-check]', function () {
      var n = boxes.filter(function (c) { return c.checked; }).length;
      var head = 'Vous avez marqué ' + n + ' sur ' + boxes.length + ' signes. ';
      status(head + (n > boxes.length / 2
        ? 'La plupart des signes sont présents. Vous pouvez envisager de commencer, au rythme de l\'enfant.'
        : 'La plupart des signes ne sont pas encore là. Vous pouvez attendre quelques semaines et vérifier à nouveau.') + ' Il s\'agit d\'une observation, non d\'un diagnostic.');
    });
  }
})();
