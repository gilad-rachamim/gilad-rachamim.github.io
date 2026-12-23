/* גל 49, קבוצה b: ימים בשנה, ונוסחת ברנולי */
(function () {
  'use strict';

  var DAY = 864e5;
  var WD = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];

  function isLeap(y) { return y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0); }
  function yearLen(y) { return isLeap(y) ? 366 : 365; }
  function utc(y, m, d) { var t = new Date(Date.UTC(2000, m - 1, d)); t.setUTCFullYear(y, m - 1, d); return t.getTime(); }
  function dayInfo(y, m, d) {
    var n = Math.round((utc(y, m, d) - utc(y, 1, 1)) / DAY) + 1, len = yearLen(y);
    return { day: n, left: len - n, len: len, pct: Math.round(n / len * 1000) / 10, weekday: WD[new Date(utc(y, m, d)).getUTCDay()] };
  }

  /* חשבון המולד והדחיות (לוח עברי) */
  function hebLeap(y) { return (7 * y + 1) % 19 < 7; }
  function elapsed(y) {
    var months = Math.floor((235 * y - 234) / 19);
    var parts = 12084 + 13753 * months;
    var day = months * 29 + Math.floor(parts / 25920);
    if ((3 * (day + 1)) % 7 < 3) day++;
    return day;
  }
  function newYear(y) {
    var a = elapsed(y - 1), b = elapsed(y), c = elapsed(y + 1);
    return b + (c - b === 356 ? 2 : (b - a === 382 ? 1 : 0));
  }
  function hebLen(y) { return newYear(y + 1) - newYear(y); }
  function hebWeekday(y) { return WD[(newYear(y) + 1) % 7]; }
  function hebType(len) {
    return { 3: 'déficiente (’Hechvan et Kislev de 29 jours)', 4: 'régulière (’Hechvan 29, Kislev 30)', 5: 'complète (’Hechvan et Kislev de 30 jours)' }[len % 10];
  }
  function gematria(y) {
    var n = y % 1000, out = '', T = [[400, 'ת'], [300, 'ש'], [200, 'ר'], [100, 'ק'], [90, 'צ'], [80, 'פ'], [70, 'ע'], [60, 'ס'], [50, 'נ'], [40, 'מ'], [30, 'ל'], [20, 'כ'], [10, 'י'], [9, 'ט'], [8, 'ח'], [7, 'ז'], [6, 'ו'], [5, 'ה'], [4, 'ד'], [3, 'ג'], [2, 'ב'], [1, 'א']];
    T.forEach(function (p) {
      while (n >= p[0]) {
        if (n === 15) { out += 'טו'; n = 0; break; }
        if (n === 16) { out += 'טז'; n = 0; break; }
        out += p[1]; n -= p[0];
      }
    });
    if (out.length < 2) return out + '\u05f3';
    return out.slice(0, -1) + '\u05f4' + out.slice(-1);
  }

  /* התפלגות בינומית */
  function logChoose(n, k) {
    var s = 0, m = Math.min(k, n - k);
    for (var i = 1; i <= m; i++) s += Math.log((n - m + i) / i);
    return s;
  }
  function pmf(n, k, p) {
    if (p === 0) return k === 0 ? 1 : 0;
    if (p === 1) return k === n ? 1 : 0;
    return Math.exp(logChoose(n, k) + k * Math.log(p) + (n - k) * Math.log(1 - p));
  }
  function binom(n, k, p) {
    var all = [], i, atMost = 0, atLeast = 0;
    for (i = 0; i <= n; i++) all.push(pmf(n, i, p));
    for (i = 0; i <= n; i++) { if (i <= k) atMost += all[i]; if (i >= k) atLeast += all[i]; }
    return { exact: all[k], atMost: Math.min(1, atMost), atLeast: Math.min(1, atLeast), mean: n * p, variance: n * p * (1 - p), all: all };
  }
  function parseP(s) {
    s = String(s).trim().replace(',', '.');
    var m = s.match(/^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/), v;
    if (m) v = Number(m[1]) / Number(m[2]);
    else if (/%$/.test(s)) { v = s.slice(0, -1).trim(); v = v === '' ? NaN : Number(v) / 100; }
    else v = s === '' ? NaN : Number(s);
    return v >= 0 && v <= 1 ? v : NaN;
  }
  function fmt(x) {
    if (x === 0) return '0';
    if (x < 0.0001) return x.toExponential(3);
    return String(Math.round(x * 10000) / 10000);
  }

  var API = { isLeap: isLeap, dayInfo: dayInfo, hebLeap: hebLeap, newYear: newYear, hebLen: hebLen, hebWeekday: hebWeekday, hebType: hebType, gematria: gematria, binom: binom, parseP: parseP, fmt: fmt };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  if (typeof document === 'undefined') return;

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function ltr(s) { return '<span class="g49-ltr">' + esc(s) + '</span>'; }

  function yearTool(box) {
    var q = function (s) { return box.querySelector(s); };
    var date = q('[data-g49-date]'), heb = q('[data-g49-heb]');
    function showDate() {
      var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(date.value), out = q('[data-g49-out]');
      if (!m || +m[1] < 1583) { out.textContent = 'Choisissez une date à partir de 1583.'; return; }
      var y = +m[1], r = dayInfo(y, +m[2], +m[3]);
      out.innerHTML = 'En ' + y + ' il y a ' + r.len + ' jours' + (r.len === 366 ? ' (année bissextile)' : '') +
        '.<br>' + ltr(m[3] + '.' + m[2] + '.' + y) + ' (' + r.weekday + ') est le jour n° ' + r.day + ' de l’année.<br>Il reste ensuite ' + r.left + ' jours. Année écoulée : ' + r.pct + '%.';
    }
    function showHeb() {
      var y = Number(heb.value), out = q('[data-g49-hebout]');
      if (!(y % 1 === 0 && y >= 5000 && y <= 6500)) { out.textContent = 'Saisissez une année hébraïque en chiffres, entre 5000 et 6500 (par exemple 5787).'; return; }
      var len = hebLen(y);
      out.innerHTML = 'L’année ' + y + ' (' + gematria(y) + ') compte ' + len + ' jours.<br>' + (hebLeap(y) ? 'année embolismique, 13 mois' : 'année simple, 12 mois') +
        ', ' + hebType(len) + '.<br>Roch Hachana tombe un ' + hebWeekday(y) + '.';
    }
    var now = new Date(), pad = function (n) { return (n < 10 ? '0' : '') + n; };
    function today() { date.value = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()); showDate(); }
    try {
      var hy = parseInt(new Intl.DateTimeFormat('en-u-ca-hebrew', { year: 'numeric' }).format(now), 10);
      if (hy >= 5000) heb.value = hy;
    } catch (e) { /* נשארת שנת הדוגמה */ }
    date.addEventListener('change', showDate);
    heb.addEventListener('input', showHeb);
    q('[data-g49-today]').addEventListener('click', today);
    today();
    showHeb();
  }

  function bernTool(box) {
    var q = function (s) { return box.querySelector(s); };
    function run() {
      var n = Number(q('[data-g49-n]').value), k = Number(q('[data-g49-k]').value), p = parseP(q('[data-g49-p]').value);
      var out = q('[data-g49-out]'), steps = q('[data-g49-steps]'), tab = q('[data-g49-tab]');
      var bad = !(n % 1 === 0 && n >= 1 && n <= 1000) ? 'n doit être un nombre entier entre 1 et 1000.' :
        !(k % 1 === 0 && k >= 0 && k <= n) || q('[data-g49-k]').value === '' ? 'k doit être un nombre entier entre 0 et n.' :
          isNaN(p) ? 'p doit être compris entre 0 et 1. Vous pouvez écrire 0.2, 1/6 ou 20%.' : '';
      if (bad) { out.textContent = bad; steps.innerHTML = ''; tab.innerHTML = ''; return; }
      var r = binom(n, k, p), sd = Math.sqrt(r.variance);
      out.innerHTML = 'Probabilité d’exactement ' + k + ' succès : ' + ltr(fmt(r.exact)) + '<br>Au moins ' + k + ': ' + ltr(fmt(r.atLeast)) + '<br>Au plus ' + k + ': ' + ltr(fmt(r.atMost));
      var c = Math.exp(logChoose(n, k));
      steps.innerHTML = '<p class="g49-note">Méthode</p><ol class="g49-steps"><li>Coefficient : ' + ltr('C(' + n + ',' + k + ') = ' + (c < 1e15 ? Math.round(c) : c.toExponential(4))) +
        '</li><li>Succès : ' + ltr(fmt(p) + '^' + k + ' = ' + fmt(Math.pow(p, k))) + '</li><li>Échecs : ' + ltr(fmt(1 - p) + '^' + (n - k) + ' = ' + fmt(Math.pow(1 - p, n - k))) +
        '</li><li>Produit des trois : ' + ltr(fmt(r.exact)) + '</li></ol><p class="g49-note">Espérance ' + ltr(fmt(r.mean)) + ' · Variance ' + ltr(fmt(r.variance)) + ' · Écart type ' + ltr(fmt(sd)) + '</p>';
      var from = Math.max(0, Math.min(k - 7, n - 14)), to = Math.min(n, from + 14), max = Math.max.apply(null, r.all), rows = '', i;
      for (i = from; i <= to; i++) {
        rows += '<tr' + (i === k ? ' class="g49-hit"' : '') + '><td>' + i + '</td><td>' + ltr(fmt(r.all[i])) + '</td><td class="g49-barc"><i style="width:' + Math.round(r.all[i] / max * 100) + '%"></i></td></tr>';
      }
      tab.innerHTML = '<table><tr><th scope="col">k</th><th scope="col">Probabilité</th><th scope="col">Graphique</th></tr>' + rows + '</table>';
    }
    q('[data-g49-go]').addEventListener('click', run);
    ['[data-g49-n]', '[data-g49-k]', '[data-g49-p]'].forEach(function (s) {
      q(s).addEventListener('keydown', function (e) { if (e.key === 'Enter') run(); });
    });
    run();
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-g49="year"]'), yearTool);
  Array.prototype.forEach.call(document.querySelectorAll('[data-g49="bern"]'), bernTool);
})();
