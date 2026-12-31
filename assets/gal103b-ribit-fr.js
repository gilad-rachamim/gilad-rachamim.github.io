/* מחשבון ריבית והצמדה. מדדים מ-kesef-hatzmada-data.js (למ"ס); אפשר להקליד ידנית. */
(function (root) {
  'use strict';
  function iso(d) { return d.toISOString().slice(0, 10); }
  function parse(s) { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? new Date(Date.UTC(+m[1], m[2] - 1, +m[3])) : null; }
  /* המדד הידוע בתאריך: מה-15 בחודש זה מדד החודש הקודם, לפני כן של שני חודשים אחורה. */
  function knownMonth(d) {
    var back = d.getUTCDate() >= 15 ? 1 : 2;
    return iso(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - back, 1))).slice(0, 7);
  }
  function addYears(d, n) { return new Date(Date.UTC(d.getUTCFullYear() + n, d.getUTCMonth(), d.getUTCDate())); }
  /* מקדם ריבית: יומית = שנתית/365; בצבירה שנתית הריבית מצטרפת לקרן בכל 12 חודשים. */
  function factor(from, to, rate, compound) {
    var day = 86400000, r = rate / 100;
    if (!compound) return 1 + r * Math.round((to - from) / day) / 365;
    var f = 1, n = 0, start = from;
    while (start < to) {
      var next = addYears(from, ++n), end = next < to ? next : to;
      f *= 1 + r * Math.round((end - start) / day) / 365;
      start = next;
    }
    return f;
  }
  function calc(p, from, to, rate, compound, i0, i1) {
    var linked = i0 && i1 ? p * i1 / i0 : p, total = linked * factor(from, to, rate, compound);
    return { linked: linked, total: total, linkage: linked - p, interest: total - linked };
  }
  if (typeof module !== 'undefined' && module.exports) { module.exports = { calc: calc, factor: factor, knownMonth: knownMonth }; return; }

  var doc = root.document, box = doc.querySelector('[data-g103r]');
  if (!box) return;
  var D = root.KESEF_CPI || { series: {}, last: '' };
  function $(k) { return box.querySelector('[data-' + k + ']'); }
  var manual = {};
  function num(k) { var v = parseFloat(String($(k).value).replace(/[,\s₪%]/g, '')); return isFinite(v) ? v : NaN; }
  function sh(v) { return (Math.round(v * 100) / 100).toLocaleString('fr-FR', { maximumFractionDigits: 2 }) + ' ₪'; }
  function he(k) { return k.slice(5) + '/' + k.slice(0, 4); }
  function run(src) {
    var from = parse($('from').value), to = parse($('to').value), linkOn = $('link').checked;
    var note = [], out = $('out');
    $('idx').hidden = !linkOn;
    if (linkOn && from && to) {
      [['i0', from], ['i1', to]].forEach(function (x) {
        if (manual[x[0]]) return;
        var k = knownMonth(x[1]);
        if (D.series[k] === undefined && k > D.last) { note.push('L\'indice pour ' + he(k) + ' n\'est pas encore sur le site, donc le dernier indice a été renseigné (' + he(D.last) + '). Vous pouvez saisir un autre indice.'); k = D.last; }
        $(x[0]).value = D.series[k] === undefined ? '' : D.series[k];
        $(x[0] + 'm').textContent = D.series[k] === undefined ? '' : 'Indice pour ' + he(k);
      });
    }
    var p = num('sum'), rate = $('rate').value.trim() === '' ? 0 : num('rate'), i0 = num('i0'), i1 = num('i1');
    var err = '';
    if (!(p > 0)) err = 'Saisissez un montant supérieur à zéro.';
    else if (!from || !to) err = 'Choisissez deux dates.';
    else if (to < from) err = 'La date de fin est antérieure à la date de début.';
    else if (to - from > 100 * 366 * 86400000) err = 'Vérifiez les dates.';
    else if (!(rate >= 0 && rate <= 100)) err = 'Le taux d\'intérêt annuel doit être compris entre 0 et 100.';
    else if (linkOn && !(i0 > 0 && i1 > 0)) err = 'Un indice manque. Saisissez les deux indices.';
    $('err').textContent = err;
    out.hidden = !!err;
    if (err) return;
    var r = calc(p, from, to, rate, $('comp').checked, linkOn ? i0 : 0, linkOn ? i1 : 0);
    $('total').textContent = sh(r.total);
    $('r-sum').textContent = sh(p);
    $('r-link').textContent = sh(r.linkage);
    $('r-int').textContent = sh(r.interest);
    $('r-days').textContent = Math.round((to - from) / 86400000);
    $('note').textContent = note.join(' ');
    if (src && root.toolUsed && !run.sent) { run.sent = 1; root.toolUsed('kesef_ribit_vehatzmada', { action: 'calc' }); }
  }
  var today = new Date();
  var t = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));
  $('to').value = iso(t); $('from').value = iso(addYears(t, -2));
  box.addEventListener('input', function (ev) {
    if (ev.target.hasAttribute('data-i0')) { manual.i0 = 1; $('i0m').textContent = 'Saisi manuellement'; }
    if (ev.target.hasAttribute('data-i1')) { manual.i1 = 1; $('i1m').textContent = 'Saisi manuellement'; }
    if (ev.target.hasAttribute('data-from')) delete manual.i0;
    if (ev.target.hasAttribute('data-to')) delete manual.i1;
    run(1);
  });
  box.addEventListener('change', function () { run(1); });
  box.addEventListener('click', function (ev) {
    if (ev.target.closest('[data-print]')) root.print();
    if (ev.target.closest('[data-auto]')) { manual = {}; run(1); }
  });
  run(0);
})(typeof window !== 'undefined' ? window : this);
