/* גל 45, קבוצה a: מס הגרלות, גיל פרישה, אלקטרושליליות, שטח דלתון, גילאים. */
(function (root) {
  'use strict';

  /* ---------- מס על זכייה (2026). תקרה: לוח הניכויים של רשות המסים ---------- */
  var CAP = 33840, RATE = 0.35, SURTAX_FROM = 721560;
  function lottery(w) {
    var taxable = w <= CAP ? 0 : (w <= 2 * CAP ? 2 * (w - CAP) : w);
    var tax = Math.round(taxable * RATE);
    return { win: w, exempt: w - taxable, taxable: taxable, tax: tax, net: w - tax, eff: w ? tax / w * 100 : 0 };
  }

  /* ---------- גיל פרישה. טבלת הנשים: ביטוח לאומי ---------- */
  /* [עד חודש (שנה*12+חודש-1), שנים, חודשים] */
  function ym(y, m) { return y * 12 + m - 1; }
  var WOMEN = [
    [ym(1944, 6), 60, 0], [ym(1944, 8), 60, 4], [ym(1945, 4), 60, 8], [ym(1945, 12), 61, 0],
    [ym(1946, 8), 61, 4], [ym(1947, 4), 61, 8], [ym(1959, 12), 62, 0], [ym(1960, 12), 62, 4],
    [ym(1961, 12), 62, 8], [ym(1962, 12), 63, 0], [ym(1963, 12), 63, 3], [ym(1964, 12), 63, 6],
    [ym(1965, 12), 63, 9], [ym(1966, 12), 64, 0], [ym(1967, 12), 64, 3], [ym(1968, 12), 64, 6],
    [ym(1969, 12), 64, 9], [Infinity, 65, 0]
  ];
  function retireAge(sex, y, m) {
    if (sex === 'm') return { y: 67, m: 0 };
    for (var i = 0; i < WOMEN.length; i++) if (ym(y, m) <= WOMEN[i][0]) return { y: WOMEN[i][1], m: WOMEN[i][2] };
  }
  function addMonths(d, n) {
    var t = d.y * 12 + d.m - 1 + n, y = Math.floor(t / 12), m = t - y * 12 + 1;
    var last = new Date(Date.UTC(y, m, 0)).getUTCDate();
    return { y: y, m: m, d: Math.min(d.d, last) };
  }
  function retire(sex, birth) {
    var a = retireAge(sex, birth.y, birth.m);
    return { age: a, date: addMonths(birth, a.y * 12 + a.m), mandatory: addMonths(birth, 67 * 12) };
  }

  /* ---------- תאריכים וגילאים ---------- */
  function utc(d) { return Date.UTC(d.y, d.m - 1, d.d); }
  function parseDate(v) {
    var x = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || '');
    if (!x) return null;
    var d = { y: +x[1], m: +x[2], d: +x[3] };
    return d.y < 1900 || new Date(utc(d)).getUTCDate() !== d.d ? null : d;
  }
  function diff(from, to) {
    var months = (to.y - from.y) * 12 + to.m - from.m;
    if (utc(addMonths(from, months)) > utc(to)) months--;
    return { y: Math.floor(months / 12), m: months % 12, d: Math.round((utc(to) - utc(addMonths(from, months))) / 864e5), months: months };
  }
  function ageText(a) {
    var y = a.y === 1 ? 'un an' : a.y + ' ans', m = a.m === 1 ? 'un mois' : a.m + ' mois', d = a.d === 1 ? 'un jour' : a.d + ' jours';
    return y + ', ' + m + ' et ' + d;
  }
  function dmy(d) { return d.d + '.' + d.m + '.' + d.y; }

  /* ---------- אלקטרושליליות (פאולינג) ---------- */
  var RAW = 'H:Hydrogène:2.20,He:Hélium:,Li:Lithium:0.98,Be:Béryllium:1.57,B:Bore:2.04,C:Carbone:2.55,N:Azote:3.04,O:Oxygène:3.44,F:Fluor:3.98,Ne:Néon:,' +
    'Na:Sodium:0.93,Mg:Magnésium:1.31,Al:Aluminium:1.61,Si:Silicium:1.90,P:Phosphore:2.19,S:Soufre:2.58,Cl:Chlore:3.16,Ar:Argon:,K:Potassium:0.82,Ca:Calcium:1.00,' +
    'Sc:Scandium:1.36,Ti:Titane:1.54,V:Vanadium:1.63,Cr:Chrome:1.66,Mn:Manganèse:1.55,Fe:Fer:1.83,Co:Cobalt:1.88,Ni:Nickel:1.91,Cu:Cuivre:1.90,Zn:Zinc:1.65,' +
    'Ga:Gallium:1.81,Ge:Germanium:2.01,As:Arsenic:2.18,Se:Sélénium:2.55,Br:Brome:2.96,Kr:Krypton:3.00,Rb:Rubidium:0.82,Sr:Strontium:0.95,Y:Yttrium:1.22,Zr:Zirconium:1.33,' +
    'Nb:Niobium:1.6,Mo:Molybdène:2.16,Tc:Technétium:1.9,Ru:Ruthénium:2.2,Rh:Rhodium:2.28,Pd:Palladium:2.20,Ag:Argent:1.93,Cd:Cadmium:1.69,In:Indium:1.78,Sn:Étain:1.96,' +
    'Sb:Antimoine:2.05,Te:Tellure:2.1,I:Iode:2.66,Xe:Xénon:2.60,Cs:Césium:0.79,Ba:Baryum:0.89,La:Lanthane:1.10,Ce:Cérium:1.12,Pr:Praséodyme:1.13,Nd:Néodyme:1.14,' +
    'Pm:Prométhium:1.13,Sm:Samarium:1.17,Eu:Europium:1.2,Gd:Gadolinium:1.20,Tb:Terbium:1.2,Dy:Dysprosium:1.22,Ho:Holmium:1.23,Er:Erbium:1.24,Tm:Thulium:1.25,Yb:Ytterbium:1.1,' +
    'Lu:Lutécium:1.27,Hf:Hafnium:1.3,Ta:Tantale:1.5,W:Tungstène:2.36,Re:Rhénium:1.9,Os:Osmium:2.2,Ir:Iridium:2.20,Pt:Platine:2.28,Au:Or:2.54,Hg:Mercure:2.00,' +
    'Tl:Thallium:1.62,Pb:Plomb:1.87,Bi:Bismuth:2.02,Po:Polonium:2.0,At:Astate:2.2,Rn:Radon:,Fr:Francium:0.7,Ra:Radium:0.9,Ac:Actinium:1.1,Th:Thorium:1.3,' +
    'Pa:Protactinium:1.5,U:Uranium:1.38,Np:Neptunium:1.36,Pu:Plutonium:1.28';
  var METALLOID = { B: 1, Si: 1, Ge: 1, As: 1, Sb: 1, Te: 1 };
  var NONMETAL = { H: 1, He: 1, C: 1, N: 1, O: 1, F: 1, Ne: 1, P: 1, S: 1, Cl: 1, Ar: 1, Se: 1, Br: 1, Kr: 1, I: 1, Xe: 1, At: 1, Rn: 1 };
  var ELEMENTS = RAW.split(',').map(function (s, i) {
    var p = s.split(':'), z = i + 1, pos = place(z);
    return { z: z, sym: p[0], name: p[1], en: p[2] ? +p[2] : null, text: p[2] || 'aucune valeur', row: pos[0], col: pos[1],
      metal: !NONMETAL[p[0]] && !METALLOID[p[0]] };
  });
  function place(z) {
    if (z === 1) return [1, 1];
    if (z === 2) return [1, 18];
    if (z <= 18) { var base = z <= 10 ? 2 : 10, k = z - base; return [z <= 10 ? 2 : 3, k <= 2 ? k : k + 10]; }
    if (z <= 36) return [4, z - 18];
    if (z <= 54) return [5, z - 36];
    if (z >= 57 && z <= 71) return [8, z - 54];
    if (z >= 89) return z <= 103 ? [9, z - 86] : [7, z - 100];
    if (z <= 56) return [6, z - 54];
    if (z <= 86) return [6, z - 68];
    return [7, z - 86];
  }
  function el(sym) { return ELEMENTS.filter(function (e) { return e.sym === sym; })[0]; }
  function bond(a, b) {
    if (a.en === null || b.en === null) return { d: null, type: 'L’un des éléments n’a pas de valeur d’électronégativité ; on ne peut donc pas calculer la différence.' };
    var d = Math.round(Math.abs(a.en - b.en) * 100) / 100, type;
    if (a.metal && b.metal) type = 'Liaison métallique (les deux éléments sont des métaux)';
    else if ((a.metal || b.metal) && d >= 1.7) type = 'Liaison ionique';
    else if (a.metal || b.metal) type = 'Liaison entre un métal et un non-métal avec une différence inférieure à 1,7 : à l’école on la considère souvent comme ionique, mais elle a en réalité un caractère polaire marqué';
    else if (d < 0.4) type = 'Liaison covalente pure (non polaire)';
    else type = 'Liaison covalente polaire';
    var neg = a.en === b.en ? null : (a.en > b.en ? a : b);
    return { d: d, type: type, neg: neg };
  }

  /* ---------- דלתון ---------- */
  function kiteDiag(d1, d2) { return d1 * d2 / 2; }
  function kiteSides(a, b, deg) {
    var g = deg * Math.PI / 180, area = a * b * Math.sin(g);
    var c = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(g));
    return { area: area, axis: c, cross: 2 * area / c, top: (a * a + c * c - b * b) / (2 * c), perimeter: 2 * (a + b) };
  }
  function kiteSvg(axis, cross, top) {
    var minY = Math.min(0, top), maxY = Math.max(axis, top), h = cross / 2;
    var s = 220 / Math.max(maxY - minY, cross, 1e-9), cx = 150, oy = 20 - minY * s + (220 - (maxY - minY) * s) / 2;
    function P(x, y) { return (cx + x * s).toFixed(1) + ',' + (oy + y * s).toFixed(1); }
    return '<svg viewBox="0 0 300 260" role="img" aria-label="Schéma du cerf-volant et de ses diagonales" style="width:100%;max-width:320px;display:block;margin:0 auto">' +
      '<polygon points="' + [P(0, 0), P(h, top), P(0, axis), P(-h, top)].join(' ') + '" fill="#dbe7ff" stroke="#0a3fb5" stroke-width="3"/>' +
      '<line x1="' + cx + '" y1="' + oy.toFixed(1) + '" x2="' + cx + '" y2="' + (oy + axis * s).toFixed(1) + '" stroke="#d9480f" stroke-width="2" stroke-dasharray="6 4"/>' +
      '<line x1="' + (cx - h * s).toFixed(1) + '" y1="' + (oy + top * s).toFixed(1) + '" x2="' + (cx + h * s).toFixed(1) + '" y2="' + (oy + top * s).toFixed(1) + '" stroke="#0b7a3b" stroke-width="2" stroke-dasharray="6 4"/></svg>';
  }

  var api = { lottery: lottery, retire: retire, retireAge: retireAge, parseDate: parseDate, diff: diff, ageText: ageText,
    ELEMENTS: ELEMENTS, el: el, bond: bond, kiteDiag: kiteDiag, kiteSides: kiteSides, kiteSvg: kiteSvg };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  /* ---------- ממשק ---------- */
  var box = document.querySelector('[data-g45="mas"],[data-g45="prisha"],[data-g45="en"],[data-g45="dalton"],[data-g45="gilim"]');
  if (!box) return;
  function $(n) { return box.querySelector('[data-g45-' + n + ']'); }
  function num(v, dg) { return v.toLocaleString('fr-FR', { maximumFractionDigits: dg === undefined ? 2 : dg }); }
  function money(v) { return num(v, 0) + ' ₪'; }
  function today() { var t = new Date(); return { y: t.getFullYear(), m: t.getMonth() + 1, d: t.getDate() }; }
  function on(node, fn) { node.addEventListener('input', fn); node.addEventListener('change', fn); }
  function copy(btn, text) {
    btn.addEventListener('click', function () {
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(text()).then(function () {
        var old = btn.textContent; btn.textContent = 'Copié';
        setTimeout(function () { btn.textContent = old; }, 1500);
      });
    });
  }
  var kind = box.getAttribute('data-g45');

  if (kind === 'mas') {
    var win = $('win'), out = $('out'), rows = $('rows'), sur = $('sur');
    var run = function () {
      var w = Number(win.value);
      if (!win.value || !(w >= 0) || w > 1e10) { out.textContent = 'Saisissez le montant du gain en shekels.'; rows.innerHTML = ''; sur.hidden = true; return; }
      var r = lottery(w);
      out.textContent = 'Impôt : ' + money(r.tax) + ' · Il vous reste : ' + money(r.net);
      rows.innerHTML = [['Montant du gain', money(w)], ['Part exonérée d’impôt', money(r.exempt)], ['Part imposable', money(r.taxable)],
        ['Impôt à 35 %', money(r.tax)], ['Taux d’imposition sur le gain total', num(r.eff, 1) + '%'], ['Net', money(r.net)]]
        .map(function (x) { return '<tr><th scope="row">' + x[0] + '</th><td>' + x[1] + '</td></tr>'; }).join('');
      sur.hidden = w <= SURTAX_FROM;
    };
    on(win, run);
    Array.prototype.forEach.call(box.querySelectorAll('[data-g45-set]'), function (b) {
      b.addEventListener('click', function () { win.value = b.getAttribute('data-g45-set'); run(); });
    });
    copy($('copy'), function () { return 'Gain ' + money(Number(win.value)) + ' · ' + out.textContent; });
    run();
  }

  if (kind === 'prisha') {
    var birth = $('birth'), sex = $('sex'), po = $('out'), pr = $('rows');
    var prun = function () {
      var b = parseDate(birth.value);
      var min = sex.value === 'm' ? 1945 : 1930;
      if (!b || b.y < min || utc(b) > utc(today())) { po.textContent = 'Choisissez une date de naissance à partir de l’année ' + min + '.'; pr.innerHTML = ''; return; }
      var r = retire(sex.value, b), t = today(), left = utc(r.date) > utc(t) ? ageText(diff(t, r.date)) : null;
      var age = r.age.y + (r.age.m ? ' et ' + r.age.m + ' mois' : '');
      po.textContent = 'Âge de la retraite : ' + age + ' · Date : ' + dmy(r.date);
      var heb = '';
      try { heb = new Intl.DateTimeFormat('fr-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(utc(r.date))); } catch (e) { heb = ''; }
      pr.innerHTML = [['Date de naissance', dmy(b)], ['Date d’atteinte de l’âge de la retraite', dmy(r.date)], ['En date hébraïque', heb || 'Indisponible dans ce navigateur'],
        [left ? 'Temps restant' : 'Situation', left || 'Vous avez déjà atteint l’âge de la retraite'], ['Âge de retraite obligatoire (67)', dmy(r.mandatory)]]
        .map(function (x) { return '<tr><th scope="row">' + x[0] + '</th><td>' + x[1] + '</td></tr>'; }).join('');
    };
    on(birth, prun); on(sex, prun);
    copy($('copy'), function () { return po.textContent; });
    prun();
  }

  if (kind === 'en') {
    var grid = $('grid'), q = $('q'), info = $('info'), sa = $('a'), sb = $('b'), eo = $('out');
    var color = function (e) {
      if (e.en === null) return '#e5e7eb';
      var k = Math.max(0, Math.min(1, (e.en - 0.7) / 3.3));
      return 'hsl(' + Math.round(210 - 190 * k) + ',85%,' + Math.round(88 - 16 * k) + '%)';
    };
    grid.innerHTML = ELEMENTS.map(function (e) {
      return '<button type="button" data-z="' + e.z + '" title="' + e.name + '" aria-label="' + e.name + ', ' + e.text + '" style="grid-row:' + e.row + ';grid-column:' + e.col + ';background:' + color(e) + '"><b>' + e.sym + '</b><small>' + (e.en === null ? '-' : e.text) + '</small></button>';
    }).join('');
    var show = function (e) { info.textContent = e.name + ' (' + e.sym + '), numéro atomique ' + e.z + ' : électronégativité ' + e.text; };
    grid.addEventListener('click', function (ev) {
      var b = ev.target.closest('button[data-z]'); if (b) show(ELEMENTS[b.getAttribute('data-z') - 1]);
    });
    on(q, function () {
      var s = q.value.trim().toLowerCase(), hits = [];
      Array.prototype.forEach.call(grid.children, function (c, i) {
        var e = ELEMENTS[i];
        var hit = !s || e.sym.toLowerCase() === s || String(e.z) === s || e.name.indexOf(s) === 0 || (e.en !== null && e.text === s);
        c.style.opacity = hit ? '1' : '.18';
        if (hit && s) hits.push(e);
      });
      if (!s) info.textContent = 'Touchez un élément ou cherchez par nom, symbole ou numéro.';
      else if (!hits.length) info.textContent = 'Aucun élément trouvé. Essayez un symbole comme Na ou un nom comme Sodium.';
      else show(hits[0]);
    });
    var opts = ELEMENTS.map(function (e) { return '<option value="' + e.sym + '">' + e.sym + ' - ' + e.name + '</option>'; }).join('');
    sa.innerHTML = opts; sb.innerHTML = opts; sa.value = 'Na'; sb.value = 'Cl';
    var erun = function () {
      var a = el(sa.value), b = el(sb.value), r = bond(a, b);
      eo.textContent = r.d === null ? r.type : 'Différence : |' + a.text + ' − ' + b.text + '| = ' + r.d.toFixed(2) + ' · ' + r.type + (r.neg ? ' · ' + r.neg.name + ' attire plus fortement les électrons' : '');
    };
    on(sa, erun); on(sb, erun); erun();
  }

  if (kind === 'dalton') {
    var mode = 'd', o = $('out'), svg = $('svg'), steps = $('steps');
    var val = function (n) { var v = Number($(n).value); return v > 0 && v < 1e9 ? v : null; };
    var drun = function () {
      var area, txt, fig;
      if (mode === 'd') {
        var d1 = val('d1'), d2 = val('d2');
        if (d1 && d2) { area = kiteDiag(d1, d2); txt = 'S = (' + num(d1) + ' × ' + num(d2) + ') : 2 = ' + num(area); fig = kiteSvg(d1, d2, Math.min(d2 / 2, d1 * 0.4)); }
      } else {
        var a = val('a'), b = val('b'), g = val('g');
        if (a && b && g && g < 180) {
          var k = kiteSides(a, b, g); area = k.area;
          txt = 'S = ' + num(a) + ' × ' + num(b) + ' × sin ' + num(g) + '° = ' + num(area) + ' · Diagonale de symétrie ' + num(k.axis) + ', deuxième diagonale ' + num(k.cross) + ', périmètre ' + num(k.perimeter);
          fig = kiteSvg(k.axis, k.cross, k.top);
        }
      }
      if (area === undefined) { o.textContent = 'Saisissez des nombres positifs (angle entre 0 et 180).'; steps.textContent = ''; svg.innerHTML = ''; return; }
      o.textContent = 'Aire du cerf-volant : ' + num(area) + ' unités carrées';
      steps.textContent = txt; steps.dir = 'auto'; svg.innerHTML = fig;
    };
    Array.prototype.forEach.call(box.querySelectorAll('[data-g45-mode]'), function (btn) {
      btn.addEventListener('click', function () {
        mode = btn.getAttribute('data-g45-mode');
        Array.prototype.forEach.call(box.querySelectorAll('[data-g45-mode]'), function (x) { x.setAttribute('aria-pressed', String(x === btn)); });
        $('pd').hidden = mode !== 'd'; $('ps').hidden = mode === 'd';
        drun();
      });
    });
    ['d1', 'd2', 'a', 'b', 'g'].forEach(function (n) { on($(n), drun); });
    copy($('copy'), function () { return o.textContent + ' · ' + steps.textContent; });
    drun();
  }

  if (kind === 'gilim') {
    var list = $('list'), go = $('out');
    var people = function () {
      var t = today(), res = [];
      Array.prototype.forEach.call(list.children, function (row, i) {
        var b = parseDate(row.querySelector('input[type=date]').value);
        if (!b || utc(b) > utc(t)) return;
        res.push({ name: row.querySelector('input[type=text]').value.trim() || 'Personne ' + (i + 1), b: b, age: diff(b, t) });
      });
      return res.sort(function (x, y) { return utc(x.b) - utc(y.b); });
    };
    var grun = function () {
      var r = people(), body = $('rows');
      body.innerHTML = '';
      if (r.length < 2) { go.textContent = 'Saisissez au moins deux dates de naissance.'; return; }
      r.forEach(function (p, i) {
        var tr = document.createElement('tr');
        [p.name, ageText(p.age), i ? ageText(diff(r[0].b, p.b)) : 'Le plus âgé de la liste'].forEach(function (v) {
          var td = document.createElement('td'); td.textContent = v; tr.appendChild(td);
        });
        body.appendChild(tr);
      });
      var last = r[r.length - 1], sum = r.reduce(function (s, p) { return s + p.age.months; }, 0), avg = Math.round(sum / r.length);
      go.textContent = 'Écart entre ' + r[0].name + ' et ' + last.name + ': ' + ageText(diff(r[0].b, last.b)) + ' · âge moyen : ' + Math.floor(avg / 12) + ' ans et ' + (avg % 12) + ' mois';
    };
    $('add').addEventListener('click', function () {
      if (list.children.length >= 10) return;
      var row = list.children[0].cloneNode(true);
      Array.prototype.forEach.call(row.querySelectorAll('input'), function (x) { x.value = ''; });
      list.appendChild(row);
    });
    on(list, grun); grun();
  }
})(typeof window !== 'undefined' ? window : this);
