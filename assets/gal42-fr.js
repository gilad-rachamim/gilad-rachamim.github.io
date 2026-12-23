/* גל 42: בדיחות קרש, חילוק ארוך, כפל במאונך, חוק אום, שנה מעוברת, כתב ברייל, בול פגיעה, אבן נייר ומספריים */
(function () {
  'use strict';
  var root = document.querySelector('[data-g42]');
  if (!root) return;
  function $(s) { return root.querySelector(s); }
  function all(s) { return Array.prototype.slice.call(root.querySelectorAll(s)); }
  function on(s, fn) { all(s).forEach(function (el) { el.addEventListener('click', function () { fn(el); }); }); }
  function say(t) { var s = $('[data-g42-status]'); if (s) s.textContent = t; }
  function out(t) { $('[data-g42-out]').textContent = t; }
  function num(s) {
    var v = String($(s).value).replace(/,/g, '').trim();
    return v === '' ? null : Number(v);
  }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function enter(s, fn) {
    all(s).forEach(function (el) { el.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); fn(); } }); });
  }
  function copy(t) {
    if (!t) return;
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { say('Copié.'); }, function () { say('Copie impossible. Sélectionnez et copiez à la main.'); });
  }
  function fmt(x) { return Number(x.toPrecision(6)).toLocaleString('fr-FR', { maximumFractionDigits: 6 }); }

  var kind = root.getAttribute('data-g42');

  /* ---------- בדיחות קרש ---------- */
  if (kind === 'jokes') {
    var jokes = all('[data-g42-joke]').length ? all('[data-g42-joke]') : Array.prototype.slice.call(document.querySelectorAll('[data-g42-joke]'));
    var list = jokes.map(function (li) { return [li.getAttribute('data-q'), li.getAttribute('data-a')]; });
    var deck = [], cur = null, seen = 0;
    var next = function () {
      if (!deck.length) deck = list.slice();
      cur = deck.splice(rnd(deck.length), 1)[0];
      seen++;
      out(cur[0]);
      $('[data-g42-ans]').textContent = '';
      say('Blague ' + (list.length - deck.length) + ' sur ' + list.length);
    };
    on('[data-g42-next]', next);
    on('[data-g42-reveal]', function () { if (cur) $('[data-g42-ans]').textContent = cur[1]; });
    on('[data-g42-copy]', function () { if (cur) copy(cur[0] + '\n' + cur[1]); });
    next();
  }

  /* ---------- חילוק ארוך ---------- */
  if (kind === 'division') {
    var div = function () {
      var a = num('[data-g42-a]'), d = num('[data-g42-d]');
      if (a === null || d === null || !Number.isInteger(a) || !Number.isInteger(d) || a < 0 || d < 1 || a > 999999999 || d > 999999) {
        say('Saisissez deux nombres entiers : un dividende à partir de 0 (jusqu’à 9 chiffres) et un diviseur à partir de 1.'); return;
      }
      var digits = String(a).split(''), r = 0, q = '', steps = [];
      digits.forEach(function (c, i) {
        var cur = r * 10 + Number(c), k = Math.floor(cur / d);
        r = cur - k * d; q += k;
        if (q.replace(/^0+/, '') !== '' || i === digits.length - 1) {
          steps.push('On abaisse ' + c + ' et on obtient ' + cur + '. ' + cur + ' divisé par ' + d + ' = ' + k + ', car ' + k + ' × ' + d + ' = ' + (k * d) + '. ' + cur + ' − ' + (k * d) + ' = ' + r);
        }
      });
      q = q.replace(/^0+(?=\d)/, '');
      var dec = '', rr = r;
      for (var i = 0; i < 6 && rr; i++) { rr *= 10; dec += Math.floor(rr / d); rr %= d; }
      out(a + ' : ' + d + ' = ' + q + (r ? ' (reste ' + r + ')' : ' sans reste'));
      $('[data-g42-dec]').textContent = r ? 'En écriture décimale : ' + q + '.' + dec + (rr ? '…' : '') : '';
      $('[data-g42-steps]').innerHTML = steps.map(function (s) { return '<li>' + s + '</li>'; }).join('');
      say('Vérification : ' + q + ' × ' + d + ' + ' + r + ' = ' + (Number(q) * d + r));
    };
    on('[data-g42-go]', div);
    on('[data-g42-rand]', function () { $('[data-g42-a]').value = 100 + rnd(9900); $('[data-g42-d]').value = 2 + rnd(18); div(); });
    enter('[data-g42-a],[data-g42-d]', div);
    div();
  }

  /* ---------- כפל במאונך ---------- */
  if (kind === 'multiply') {
    var mul = function () {
      var a = num('[data-g42-a]'), b = num('[data-g42-b]');
      if (a === null || b === null || !Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < 0 || a > 999999 || b > 999999) {
        say('Saisissez deux nombres entiers de 0 à 999 999.'); return;
      }
      var bs = String(b).split('').reverse(), rows = [], steps = [];
      bs.forEach(function (c, i) {
        var part = a * Number(c);
        rows.push(String(part) + new Array(i + 1).join('0'));
        steps.push('On multiplie ' + a + ' par le chiffre ' + c + (i ? ' et on ajoute ' + (i === 1 ? 'un zéro' : i + ' zéros') : '') + ': ' + (part * Math.pow(10, i)));
      });
      var res = a * b, w = Math.max(String(res).length, String(a).length, String(b).length) + 2;
      function pad(s) { s = String(s); return new Array(w - s.length + 1).join(' ') + s; }
      var line = new Array(w + 1).join('-');
      var board = [pad(a), pad('× ' + b), line];
      if (rows.length > 1) board = board.concat(rows.map(pad), [line]);
      board.push(pad(res));
      $('[data-g42-board]').textContent = board.join('\n');
      $('[data-g42-steps]').innerHTML = steps.map(function (s) { return '<li>' + s + '</li>'; }).join('') + (rows.length > 1 ? '<li>On additionne toutes les lignes : ' + res + '</li>' : '');
      out(a + ' × ' + b + ' = ' + res);
      say('');
    };
    on('[data-g42-go]', mul);
    on('[data-g42-rand]', function () { $('[data-g42-a]').value = 12 + rnd(988); $('[data-g42-b]').value = 12 + rnd(88); mul(); });
    enter('[data-g42-a],[data-g42-b]', mul);
    mul();
  }

  /* ---------- חוק אום ---------- */
  if (kind === 'ohm') {
    var ohm = function () {
      var v = num('[data-g42-v]'), i = num('[data-g42-i]'), r = num('[data-g42-r]'), pw = num('[data-g42-p]');
      var given = [v, i, r, pw].filter(function (x) { return x !== null; });
      if (given.length !== 2 || given.some(function (x) { return !(x > 0) || !isFinite(x); })) {
        say('Remplissez exactement deux champs, avec des nombres supérieurs à zéro.'); out('—'); return;
      }
      if (v !== null && i !== null) { r = v / i; pw = v * i; }
      else if (v !== null && r !== null) { i = v / r; pw = v * v / r; }
      else if (v !== null) { i = pw / v; r = v * v / pw; }
      else if (i !== null && r !== null) { v = i * r; pw = i * i * r; }
      else if (i !== null) { v = pw / i; r = pw / (i * i); }
      else { v = Math.sqrt(pw * r); i = Math.sqrt(pw / r); }
      out('Tension ' + fmt(v) + ' volts · Intensité ' + fmt(i) + ' ampères · Résistance ' + fmt(r) + ' ohms · Puissance ' + fmt(pw) + ' watts');
      say('');
    };
    on('[data-g42-go]', ohm);
    on('[data-g42-clear]', function () { all('input').forEach(function (el) { el.value = ''; }); out('—'); say(''); });
    enter('input', ohm);
    ohm();
  }

  /* ---------- שנה מעוברת ---------- */
  if (kind === 'leap') {
    var heb = function (y) { return (7 * y + 1) % 19 < 7; };
    var greg = function (y) { return y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0); };
    var hebYear = function (d) {
      try { return Number(new Intl.DateTimeFormat('en-u-ca-hebrew', { year: 'numeric' }).format(d).replace(/\D/g, '')); }
      catch (e) { return d.getFullYear() + 3760; }
    };
    var check = function () {
      var y = num('[data-g42-y]');
      if (y === null || !Number.isInteger(y) || y < 1 || y > 9999) { say('Saisissez une année, par exemple 5787 ou 2028.'); return; }
      var isHeb = y >= 4000, f = isHeb ? heb : greg;
      out((isHeb ? 'L’année hébraïque ' : 'L’année civile ') + y + (f(y) ? ' est une année bissextile' : ' n’est pas une année bissextile') +
        (f(y) ? (isHeb ? ' (13 mois : Adar I et Adar II)' : ' (366 jours, avec un 29 février)') : ''));
      var next = [], n = y + 1;
      while (next.length < 6) { if (f(n)) next.push(n); n++; }
      $('[data-g42-next]').textContent = 'Prochaines années bissextiles : ' + next.join(', ');
      say(isHeb ? 'Place de l’année dans le cycle de 19 ans : ' + (y % 19 || 19) : '');
    };
    on('[data-g42-go]', check);
    on('[data-g42-now]', function (el) { $('[data-g42-y]').value = el.getAttribute('data-g42-now') === 'h' ? hebYear(new Date()) : new Date().getFullYear(); check(); });
    enter('[data-g42-y]', check);
    $('[data-g42-y]').value = hebYear(new Date());
    check();
  }

  /* ---------- כתב ברייל (לפי טבלת fr-FR של liblouis) ---------- */
  if (kind === 'braille') {
    var cell = function (dots) { var n = 0; String(dots).split('').forEach(function (d) { n |= 1 << (Number(d) - 1); }); return String.fromCharCode(0x2800 + n); };
    var H = { 'א': '1', 'ב': '1236', 'ג': '1245', 'ד': '145', 'ה': '125', 'ו': '2456', 'ז': '1356', 'ח': '1346', 'ט': '2345', 'י': '245',
      'כ': '16', 'ך': '16', 'ל': '123', 'מ': '134', 'ם': '134', 'נ': '1345', 'ן': '1345', 'ס': '234', 'ע': '1246', 'פ': '124', 'ף': '124',
      'צ': '2346', 'ץ': '2346', 'ק': '12345', 'ר': '1235', 'ש': '146', 'ת': '1456' };
    var DAG = { 'ב': '12', 'כ': '13', 'פ': '1234' };
    var DIG = ['245', '1', '12', '14', '145', '15', '124', '1245', '125', '24'];
    var PUN = { ',': '2', '.': '256', '?': '26', '!': '235', ':': '25', ';': '23', '-': '36', '־': '36', '"': '356', '״': '356', '\'': '3', '׳': '3' };
    var enc = function (text, initial) {
      var res = '', inNum = false, start = true;
      var s = String(text).replace(/[\u0591-\u05bb\u05bd-\u05c7]/g, '');
      for (var i = 0; i < s.length; i++) {
        var c = s[i];
        if (c >= '0' && c <= '9') { if (!inNum) res += cell('3456'); inNum = true; res += cell(DIG[Number(c)]); start = false; continue; }
        if (inNum && (c === '.' || c === ',') && /\d/.test(s[i + 1] || '')) { res += cell(c === '.' ? '46' : '2'); continue; }
        inNum = false;
        if (H[c]) {
          var hasDag = s[i + 1] === '\u05bc';
          if (DAG[c] && (hasDag || (initial && start))) res += cell(DAG[c]);
          else res += cell(H[c]);
          if (hasDag) i++;
          start = false;
        } else if (c === '\u05bc') { continue; }
        else if (c === '\n') { res += '\n'; start = true; }
        else if (/\s/.test(c)) { res += '\u2800'; start = true; }
        else if (PUN[c]) { res += cell(PUN[c]); }
        else res += c;
      }
      return res;
    };
    var run = function () { out(enc($('[data-g42-in]').value, $('[data-g42-initial]').checked)); say(''); };
    $('[data-g42-in]').addEventListener('input', run);
    $('[data-g42-initial]').addEventListener('change', run);
    on('[data-g42-copy]', function () { copy($('[data-g42-out]').textContent); });
    on('[data-g42-big]', function (el) {
      var big = el.getAttribute('aria-pressed') !== 'true';
      el.setAttribute('aria-pressed', big);
      $('[data-g42-out]').classList.toggle('g42-huge', big);
    });
    run();
  }

  /* ---------- בול פגיעה ---------- */
  if (kind === 'bull') {
    var secret, tries, over;
    var reset = function () {
      var pool = '0123456789'.split(''), s = '';
      while (s.length < 4) s += pool.splice(rnd(pool.length), 1)[0];
      secret = s; tries = 0; over = false;
      $('[data-g42-log]').innerHTML = '';
      $('[data-g42-in]').value = '';
      out('J’ai choisi un nombre de 4 chiffres différents. À vous !');
      say('');
    };
    var guess = function () {
      var g = $('[data-g42-in]').value.trim();
      if (over) { say('La partie est terminée. Touchez « Nouvelle partie ».'); return; }
      if (!/^\d{4}$/.test(g) || new Set(g.split('')).size !== 4) { say('Saisissez 4 chiffres tous différents.'); return; }
      var bull = 0, hit = 0;
      for (var i = 0; i < 4; i++) { if (g[i] === secret[i]) bull++; else if (secret.indexOf(g[i]) > -1) hit++; }
      tries++;
      var li = document.createElement('li');
      li.textContent = g + ' — ' + bull + ' bien placés, ' + hit + ' mal placés';
      $('[data-g42-log]').appendChild(li);
      $('[data-g42-in]').value = '';
      if (bull === 4) { over = true; out('Bravo ! Code trouvé en ' + tries + (tries === 1 ? ' un seul essai.' : ' essais.')); }
      else out(bull + ' bien placés, ' + hit + ' mal placés (essai ' + tries + ')');
      say('');
    };
    on('[data-g42-go]', guess);
    on('[data-g42-new]', reset);
    on('[data-g42-give]', function () { over = true; out('Le nombre était ' + secret); });
    enter('[data-g42-in]', guess);
    reset();
  }

  /* ---------- אבן נייר ומספריים ---------- */
  if (kind === 'rps') {
    var N = ['Pierre', 'Feuille', 'Ciseaux'], I = ['✊', '✋', '✌️'];
    var score = [0, 0, 0];
    var show = function () { $('[data-g42-score]').textContent = 'Vous ' + score[0] + ' · Ordinateur ' + score[1] + ' · Égalités ' + score[2]; };
    on('[data-g42-pick]', function (el) {
      var me = Number(el.getAttribute('data-g42-pick')), it = rnd(3), res = (me - it + 3) % 3;
      if (res === 1) score[0]++; else if (res === 2) score[1]++; else score[2]++;
      out(I[me] + ' ' + N[me] + ' contre ' + I[it] + ' ' + N[it] + ' — ' + (res === 1 ? 'Vous avez gagné !' : res === 2 ? 'L’ordinateur a gagné.' : 'Égalité.'));
      show();
    });
    on('[data-g42-count]', function () {
      var n = 3;
      (function tick() {
        if (n) { out(n + '…'); n--; setTimeout(tick, 700); return; }
        var p = rnd(3); out('👈 ' + I[p] + ' ' + N[p]);
      })();
    });
    on('[data-g42-new]', function () { score = [0, 0, 0]; show(); out('Choisissez une main.'); });
    show();
  }
})();
