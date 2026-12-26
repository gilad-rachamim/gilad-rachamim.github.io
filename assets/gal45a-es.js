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
    var y = a.y === 1 ? 'un año' : a.y + ' años', m = a.m === 1 ? 'un mes' : a.m + ' meses', d = a.d === 1 ? 'un día' : a.d + ' días';
    return y + ', ' + m + ' y ' + d;
  }
  function dmy(d) { return d.d + '.' + d.m + '.' + d.y; }

  /* ---------- אלקטרושליליות (פאולינג) ---------- */
  var RAW = 'H:Hidrógeno:2.20,He:Helio:,Li:Litio:0.98,Be:Berilio:1.57,B:Boro:2.04,C:Carbono:2.55,N:Nitrógeno:3.04,O:Oxígeno:3.44,F:Flúor:3.98,Ne:Neón:,' +
    'Na:Sodio:0.93,Mg:Magnesio:1.31,Al:Aluminio:1.61,Si:Silicio:1.90,P:Fósforo:2.19,S:Azufre:2.58,Cl:Cloro:3.16,Ar:Argón:,K:Potasio:0.82,Ca:Calcio:1.00,' +
    'Sc:Escandio:1.36,Ti:Titanio:1.54,V:Vanadio:1.63,Cr:Cromo:1.66,Mn:Manganeso:1.55,Fe:Hierro:1.83,Co:Cobalto:1.88,Ni:Níquel:1.91,Cu:Cobre:1.90,Zn:Zinc:1.65,' +
    'Ga:Galio:1.81,Ge:Germanio:2.01,As:Arsénico:2.18,Se:Selenio:2.55,Br:Bromo:2.96,Kr:Kriptón:3.00,Rb:Rubidio:0.82,Sr:Estroncio:0.95,Y:Itrio:1.22,Zr:Circonio:1.33,' +
    'Nb:Niobio:1.6,Mo:Molibdeno:2.16,Tc:Tecnecio:1.9,Ru:Rutenio:2.2,Rh:Rodio:2.28,Pd:Paladio:2.20,Ag:Plata:1.93,Cd:Cadmio:1.69,In:Indio:1.78,Sn:Estaño:1.96,' +
    'Sb:Antimonio:2.05,Te:Telurio:2.1,I:Yodo:2.66,Xe:Xenón:2.60,Cs:Cesio:0.79,Ba:Bario:0.89,La:Lantano:1.10,Ce:Cerio:1.12,Pr:Praseodimio:1.13,Nd:Neodimio:1.14,' +
    'Pm:Prometio:1.13,Sm:Samario:1.17,Eu:Europio:1.2,Gd:Gadolinio:1.20,Tb:Terbio:1.2,Dy:Disprosio:1.22,Ho:Holmio:1.23,Er:Erbio:1.24,Tm:Tulio:1.25,Yb:Iterbio:1.1,' +
    'Lu:Lutecio:1.27,Hf:Hafnio:1.3,Ta:Tantalio:1.5,W:Wolframio:2.36,Re:Renio:1.9,Os:Osmio:2.2,Ir:Iridio:2.20,Pt:Platino:2.28,Au:Oro:2.54,Hg:Mercurio:2.00,' +
    'Tl:Talio:1.62,Pb:Plomo:1.87,Bi:Bismuto:2.02,Po:Polonio:2.0,At:Astato:2.2,Rn:Radón:,Fr:Francio:0.7,Ra:Radio:0.9,Ac:Actinio:1.1,Th:Torio:1.3,' +
    'Pa:Protactinio:1.5,U:Uranio:1.38,Np:Neptunio:1.36,Pu:Plutonio:1.28';
  var METALLOID = { B: 1, Si: 1, Ge: 1, As: 1, Sb: 1, Te: 1 };
  var NONMETAL = { H: 1, He: 1, C: 1, N: 1, O: 1, F: 1, Ne: 1, P: 1, S: 1, Cl: 1, Ar: 1, Se: 1, Br: 1, Kr: 1, I: 1, Xe: 1, At: 1, Rn: 1 };
  var ELEMENTS = RAW.split(',').map(function (s, i) {
    var p = s.split(':'), z = i + 1, pos = place(z);
    return { z: z, sym: p[0], name: p[1], en: p[2] ? +p[2] : null, text: p[2] || 'ningún valor', row: pos[0], col: pos[1],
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
    if (a.en === null || b.en === null) return { d: null, type: 'Uno de los elementos no tiene valor de electronegatividad; por eso no se puede calcular la diferencia.' };
    var d = Math.round(Math.abs(a.en - b.en) * 100) / 100, type;
    if (a.metal && b.metal) type = 'Enlace metálico (los dos elementos son metales)';
    else if ((a.metal || b.metal) && d >= 1.7) type = 'Enlace iónico';
    else if (a.metal || b.metal) type = 'Enlace entre un metal y un no metal con una diferencia menor de 1.7: en la escuela se suele considerar iónico, pero en realidad tiene un marcado carácter polar';
    else if (d < 0.4) type = 'Enlace covalente puro (no polar)';
    else type = 'Enlace covalente polar';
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
    return '<svg viewBox="0 0 300 260" role="img" aria-label="Esquema del deltoide (cometa) y sus diagonales" style="width:100%;max-width:320px;display:block;margin:0 auto">' +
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
  function num(v, dg) { return v.toLocaleString('es-MX', { maximumFractionDigits: dg === undefined ? 2 : dg }); }
  function money(v) { return num(v, 0) + ' ₪'; }
  function today() { var t = new Date(); return { y: t.getFullYear(), m: t.getMonth() + 1, d: t.getDate() }; }
  function on(node, fn) { node.addEventListener('input', fn); node.addEventListener('change', fn); }
  function copy(btn, text) {
    btn.addEventListener('click', function () {
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(text()).then(function () {
        var old = btn.textContent; btn.textContent = 'Copiado';
        setTimeout(function () { btn.textContent = old; }, 1500);
      });
    });
  }
  var kind = box.getAttribute('data-g45');

  if (kind === 'mas') {
    var win = $('win'), out = $('out'), rows = $('rows'), sur = $('sur');
    var run = function () {
      var w = Number(win.value);
      if (!win.value || !(w >= 0) || w > 1e10) { out.textContent = 'Escriba el monto del premio en shéquels.'; rows.innerHTML = ''; sur.hidden = true; return; }
      var r = lottery(w);
      out.textContent = 'Impuesto: ' + money(r.tax) + ' · Le queda: ' + money(r.net);
      rows.innerHTML = [['Monto del premio', money(w)], ['Parte exenta de impuesto', money(r.exempt)], ['Parte gravable', money(r.taxable)],
        ['Impuesto del 35%', money(r.tax)], ['Tasa de impuesto sobre el premio total', num(r.eff, 1) + '%'], ['Neto', money(r.net)]]
        .map(function (x) { return '<tr><th scope="row">' + x[0] + '</th><td>' + x[1] + '</td></tr>'; }).join('');
      sur.hidden = w <= SURTAX_FROM;
    };
    on(win, run);
    Array.prototype.forEach.call(box.querySelectorAll('[data-g45-set]'), function (b) {
      b.addEventListener('click', function () { win.value = b.getAttribute('data-g45-set'); run(); });
    });
    copy($('copy'), function () { return 'Premio ' + money(Number(win.value)) + ' · ' + out.textContent; });
    run();
  }

  if (kind === 'prisha') {
    var birth = $('birth'), sex = $('sex'), po = $('out'), pr = $('rows');
    var prun = function () {
      var b = parseDate(birth.value);
      var min = sex.value === 'm' ? 1945 : 1930;
      if (!b || b.y < min || utc(b) > utc(today())) { po.textContent = 'Elija una fecha de nacimiento a partir del año ' + min + '.'; pr.innerHTML = ''; return; }
      var r = retire(sex.value, b), t = today(), left = utc(r.date) > utc(t) ? ageText(diff(t, r.date)) : null;
      var age = r.age.y + ' años' + (r.age.m ? ' y ' + r.age.m + ' meses' : '');
      po.textContent = 'Edad de jubilación: ' + age + ' · Fecha: ' + dmy(r.date);
      var heb = '';
      try { heb = new Intl.DateTimeFormat('es-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(utc(r.date))); } catch (e) { heb = ''; }
      pr.innerHTML = [['Fecha de nacimiento', dmy(b)], ['Fecha en que alcanza la edad de jubilación', dmy(r.date)], ['En el calendario hebreo', heb || 'No disponible en este navegador'],
        [left ? 'Tiempo restante' : 'Situación', left || 'Ya alcanzó la edad de jubilación'], ['Edad de jubilación obligatoria (67)', dmy(r.mandatory)]]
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
    var show = function (e) { info.textContent = e.name + ' (' + e.sym + '), número atómico ' + e.z + '; electronegatividad ' + e.text; };
    grid.addEventListener('click', function (ev) {
      var b = ev.target.closest('button[data-z]'); if (b) show(ELEMENTS[b.getAttribute('data-z') - 1]);
    });
    on(q, function () {
      var s = q.value.trim().toLowerCase(), hits = [];
      Array.prototype.forEach.call(grid.children, function (c, i) {
        var e = ELEMENTS[i];
        var hit = !s || e.sym.toLowerCase() === s || String(e.z) === s || e.name.toLowerCase().indexOf(s) === 0 || (e.en !== null && e.text === s);
        c.style.opacity = hit ? '1' : '.18';
        if (hit && s) hits.push(e);
      });
      if (!s) info.textContent = 'Toque un elemento o busque por nombre, símbolo o número.';
      else if (!hits.length) info.textContent = 'No se encontró ningún elemento. Pruebe con un símbolo como Na o un nombre como Sodio.';
      else show(hits[0]);
    });
    var opts = ELEMENTS.map(function (e) { return '<option value="' + e.sym + '">' + e.sym + ' - ' + e.name + '</option>'; }).join('');
    sa.innerHTML = opts; sb.innerHTML = opts; sa.value = 'Na'; sb.value = 'Cl';
    var erun = function () {
      var a = el(sa.value), b = el(sb.value), r = bond(a, b);
      eo.textContent = r.d === null ? r.type : 'Diferencia: |' + a.text + ' − ' + b.text + '| = ' + r.d.toFixed(2) + ' · ' + r.type + (r.neg ? ' · ' + r.neg.name + ' atrae con más fuerza los electrones' : '');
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
          txt = 'S = ' + num(a) + ' × ' + num(b) + ' × sin ' + num(g) + '° = ' + num(area) + ' · Diagonal de simetría ' + num(k.axis) + ', segunda diagonal ' + num(k.cross) + ', perímetro ' + num(k.perimeter);
          fig = kiteSvg(k.axis, k.cross, k.top);
        }
      }
      if (area === undefined) { o.textContent = 'Escriba números positivos (ángulo entre 0 y 180).'; steps.textContent = ''; svg.innerHTML = ''; return; }
      o.textContent = 'Área del deltoide: ' + num(area) + ' unidades cuadradas';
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
        res.push({ name: row.querySelector('input[type=text]').value.trim() || 'Persona ' + (i + 1), b: b, age: diff(b, t) });
      });
      return res.sort(function (x, y) { return utc(x.b) - utc(y.b); });
    };
    var grun = function () {
      var r = people(), body = $('rows');
      body.innerHTML = '';
      if (r.length < 2) { go.textContent = 'Escriba al menos dos fechas de nacimiento.'; return; }
      r.forEach(function (p, i) {
        var tr = document.createElement('tr');
        [p.name, ageText(p.age), i ? ageText(diff(r[0].b, p.b)) : 'El mayor de la lista'].forEach(function (v) {
          var td = document.createElement('td'); td.textContent = v; tr.appendChild(td);
        });
        body.appendChild(tr);
      });
      var last = r[r.length - 1], sum = r.reduce(function (s, p) { return s + p.age.months; }, 0), avg = Math.round(sum / r.length);
      go.textContent = 'Diferencia entre ' + r[0].name + ' y ' + last.name + ': ' + ageText(diff(r[0].b, last.b)) + ' · edad promedio: ' + Math.floor(avg / 12) + ' años y ' + (avg % 12) + ' meses';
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
