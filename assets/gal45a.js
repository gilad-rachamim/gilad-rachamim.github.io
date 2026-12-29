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
    var y = a.y === 1 ? 'שנה אחת' : a.y + ' שנים', m = a.m === 1 ? 'חודש אחד' : a.m + ' חודשים', d = a.d === 1 ? 'יום אחד' : a.d + ' ימים';
    return y + ', ' + m + ' ו-' + d;
  }
  function dmy(d) { return d.d + '.' + d.m + '.' + d.y; }

  /* ---------- אלקטרושליליות (פאולינג) ---------- */
  var RAW = 'H:מימן:2.20,He:הליום:,Li:ליתיום:0.98,Be:בריליום:1.57,B:בור:2.04,C:פחמן:2.55,N:חנקן:3.04,O:חמצן:3.44,F:פלואור:3.98,Ne:ניאון:,' +
    'Na:נתרן:0.93,Mg:מגנזיום:1.31,Al:אלומיניום:1.61,Si:צורן:1.90,P:זרחן:2.19,S:גופרית:2.58,Cl:כלור:3.16,Ar:ארגון:,K:אשלגן:0.82,Ca:סידן:1.00,' +
    'Sc:סקנדיום:1.36,Ti:טיטניום:1.54,V:ונדיום:1.63,Cr:כרום:1.66,Mn:מנגן:1.55,Fe:ברזל:1.83,Co:קובלט:1.88,Ni:ניקל:1.91,Cu:נחושת:1.90,Zn:אבץ:1.65,' +
    'Ga:גליום:1.81,Ge:גרמניום:2.01,As:ארסן:2.18,Se:סלניום:2.55,Br:ברום:2.96,Kr:קריפטון:3.00,Rb:רובידיום:0.82,Sr:סטרונציום:0.95,Y:איטריום:1.22,Zr:זירקוניום:1.33,' +
    'Nb:ניוביום:1.6,Mo:מוליבדן:2.16,Tc:טכנציום:1.9,Ru:רותניום:2.2,Rh:רודיום:2.28,Pd:פלדיום:2.20,Ag:כסף:1.93,Cd:קדמיום:1.69,In:אינדיום:1.78,Sn:בדיל:1.96,' +
    'Sb:אנטימון:2.05,Te:טלור:2.1,I:יוד:2.66,Xe:קסנון:2.60,Cs:צזיום:0.79,Ba:בריום:0.89,La:לנתן:1.10,Ce:צריום:1.12,Pr:פרסאודימיום:1.13,Nd:ניאודימיום:1.14,' +
    'Pm:פרומתיום:1.13,Sm:סמריום:1.17,Eu:אירופיום:1.2,Gd:גדוליניום:1.20,Tb:טרביום:1.2,Dy:דיספרוסיום:1.22,Ho:הולמיום:1.23,Er:ארביום:1.24,Tm:תוליום:1.25,Yb:איטרביום:1.1,' +
    'Lu:לוטציום:1.27,Hf:הפניום:1.3,Ta:טנטלום:1.5,W:וולפרם:2.36,Re:רניום:1.9,Os:אוסמיום:2.2,Ir:אירידיום:2.20,Pt:פלטינה:2.28,Au:זהב:2.54,Hg:כספית:2.00,' +
    'Tl:תליום:1.62,Pb:עופרת:1.87,Bi:ביסמות:2.02,Po:פולוניום:2.0,At:אסטטין:2.2,Rn:ראדון:,Fr:פרנציום:0.7,Ra:רדיום:0.9,Ac:אקטיניום:1.1,Th:תוריום:1.3,' +
    'Pa:פרוטקטיניום:1.5,U:אורניום:1.38,Np:נפטוניום:1.36,Pu:פלוטוניום:1.28';
  var METALLOID = { B: 1, Si: 1, Ge: 1, As: 1, Sb: 1, Te: 1 };
  var NONMETAL = { H: 1, He: 1, C: 1, N: 1, O: 1, F: 1, Ne: 1, P: 1, S: 1, Cl: 1, Ar: 1, Se: 1, Br: 1, Kr: 1, I: 1, Xe: 1, At: 1, Rn: 1 };
  var ELEMENTS = RAW.split(',').map(function (s, i) {
    var p = s.split(':'), z = i + 1, pos = place(z);
    return { z: z, sym: p[0], name: p[1], en: p[2] ? +p[2] : null, text: p[2] || 'אין ערך', row: pos[0], col: pos[1],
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
    if (a.en === null || b.en === null) return { d: null, type: 'אין ערך אלקטרושליליות לאחד היסודות, ולכן אי אפשר לחשב הפרש.' };
    var d = Math.round(Math.abs(a.en - b.en) * 100) / 100, type;
    if (a.metal && b.metal) type = 'קשר מתכתי (שני היסודות מתכות)';
    else if ((a.metal || b.metal) && d >= 1.7) type = 'קשר יוני';
    else if (a.metal || b.metal) type = 'קשר בין מתכת ללא־מתכת עם הפרש קטן מ-1.7: בבית הספר מתייחסים אליו לרוב כיוני, ובפועל יש בו אופי קוטבי ניכר';
    else if (d < 0.4) type = 'קשר קוולנטי טהור (לא קוטבי)';
    else type = 'קשר קוולנטי קוטבי';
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
    return '<svg viewBox="0 0 300 260" role="img" aria-label="שרטוט הדלתון והאלכסונים" style="width:100%;max-width:320px;display:block;margin:0 auto">' +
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
  function num(v, dg) { return v.toLocaleString('he-IL', { maximumFractionDigits: dg === undefined ? 2 : dg }); }
  function money(v) { return num(v, 0) + ' ₪'; }
  function today() { var t = new Date(); return { y: t.getFullYear(), m: t.getMonth() + 1, d: t.getDate() }; }
  function on(node, fn) { node.addEventListener('input', fn); node.addEventListener('change', fn); }
  function copy(btn, text) {
    btn.addEventListener('click', function () {
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(text()).then(function () {
        var old = btn.textContent; btn.textContent = 'הועתק';
        setTimeout(function () { btn.textContent = old; }, 1500);
      });
    });
  }
  var kind = box.getAttribute('data-g45');

  if (kind === 'mas') {
    var win = $('win'), out = $('out'), rows = $('rows'), sur = $('sur');
    var run = function () {
      var w = Number(win.value);
      if (!win.value || !(w >= 0) || w > 1e10) { out.textContent = 'כתבו סכום זכייה בשקלים.'; rows.innerHTML = ''; sur.hidden = true; return; }
      var r = lottery(w);
      out.textContent = 'מס: ' + money(r.tax) + ' · נשאר לכם: ' + money(r.net);
      rows.innerHTML = [['סכום הזכייה', money(w)], ['חלק פטור ממס', money(r.exempt)], ['חלק חייב במס', money(r.taxable)],
        ['מס לפי 35%', money(r.tax)], ['שיעור המס מכלל הזכייה', num(r.eff, 1) + '%'], ['נטו', money(r.net)]]
        .map(function (x) { return '<tr><th scope="row">' + x[0] + '</th><td>' + x[1] + '</td></tr>'; }).join('');
      sur.hidden = w <= SURTAX_FROM;
    };
    on(win, run);
    Array.prototype.forEach.call(box.querySelectorAll('[data-g45-set]'), function (b) {
      b.addEventListener('click', function () { win.value = b.getAttribute('data-g45-set'); run(); });
    });
    copy($('copy'), function () { return 'זכייה ' + money(Number(win.value)) + ' · ' + out.textContent; });
    run();
  }

  if (kind === 'prisha') {
    var birth = $('birth'), sex = $('sex'), po = $('out'), pr = $('rows');
    var prun = function () {
      var b = parseDate(birth.value);
      var min = sex.value === 'm' ? 1945 : 1930;
      if (!b || b.y < min || utc(b) > utc(today())) { po.textContent = 'בחרו תאריך לידה משנת ' + min + ' ואילך.'; pr.innerHTML = ''; return; }
      var r = retire(sex.value, b), t = today(), left = utc(r.date) > utc(t) ? ageText(diff(t, r.date)) : null;
      var age = r.age.y + (r.age.m ? ' ו-' + r.age.m + ' חודשים' : '');
      po.textContent = 'גיל הפרישה: ' + age + ' · התאריך: ' + dmy(r.date);
      var heb = '';
      try { heb = hkH(new Intl.DateTimeFormat('he-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }), new Date(utc(r.date))); } catch (e) { heb = ''; }
      pr.innerHTML = [['תאריך הלידה', dmy(b)], ['תאריך הגעה לגיל הפרישה', dmy(r.date)], ['בתאריך העברי', heb || 'לא זמין בדפדפן הזה'],
        [left ? 'נשאר עד אז' : 'מצב', left || 'כבר הגעתם לגיל הפרישה'], ['גיל פרישת חובה (67)', dmy(r.mandatory)]]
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
    var show = function (e) { info.textContent = e.name + ' (' + e.sym + '), מספר אטומי ' + e.z + ': אלקטרושליליות ' + e.text; };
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
      if (!s) info.textContent = 'לחצו על יסוד, או חפשו לפי שם, סמל או מספר.';
      else if (!hits.length) info.textContent = 'לא נמצא יסוד. נסו סמל כמו Na או שם כמו נתרן.';
      else show(hits[0]);
    });
    var opts = ELEMENTS.map(function (e) { return '<option value="' + e.sym + '">' + e.sym + ' - ' + e.name + '</option>'; }).join('');
    sa.innerHTML = opts; sb.innerHTML = opts; sa.value = 'Na'; sb.value = 'Cl';
    var erun = function () {
      var a = el(sa.value), b = el(sb.value), r = bond(a, b);
      eo.textContent = r.d === null ? r.type : 'הפרש: |' + a.text + ' − ' + b.text + '| = ' + r.d.toFixed(2) + ' · ' + r.type + (r.neg ? ' · ' + r.neg.name + ' מושך את האלקטרונים חזק יותר' : '');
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
          txt = 'S = ' + num(a) + ' × ' + num(b) + ' × sin ' + num(g) + '° = ' + num(area) + ' · אלכסון הסימטריה ' + num(k.axis) + ', האלכסון השני ' + num(k.cross) + ', היקף ' + num(k.perimeter);
          fig = kiteSvg(k.axis, k.cross, k.top);
        }
      }
      if (area === undefined) { o.textContent = 'כתבו מספרים חיוביים (זווית בין 0 ל-180).'; steps.textContent = ''; svg.innerHTML = ''; return; }
      o.textContent = 'שטח הדלתון: ' + num(area) + ' יחידות רבועות';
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
        res.push({ name: row.querySelector('input[type=text]').value.trim() || 'אדם ' + (i + 1), b: b, age: diff(b, t) });
      });
      return res.sort(function (x, y) { return utc(x.b) - utc(y.b); });
    };
    var grun = function () {
      var r = people(), body = $('rows');
      body.innerHTML = '';
      if (r.length < 2) { go.textContent = 'כתבו לפחות שני תאריכי לידה.'; return; }
      r.forEach(function (p, i) {
        var tr = document.createElement('tr');
        [p.name, ageText(p.age), i ? ageText(diff(r[0].b, p.b)) : 'הכי מבוגר ברשימה'].forEach(function (v) {
          var td = document.createElement('td'); td.textContent = v; tr.appendChild(td);
        });
        body.appendChild(tr);
      });
      var last = r[r.length - 1], sum = r.reduce(function (s, p) { return s + p.age.months; }, 0), avg = Math.round(sum / r.length);
      go.textContent = 'ההפרש בין ' + r[0].name + ' ל' + last.name + ': ' + ageText(diff(r[0].b, last.b)) + ' · גיל ממוצע: ' + Math.floor(avg / 12) + ' שנים ו-' + (avg % 12) + ' חודשים';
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

/* תאריך עברי באותיות: היום והשנה (בלי האלפים) */
function hkH(f, d) {
  var g = function (n) { var o = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'], t = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'], h = ['', 'ק', 'ר', 'ש', 'ת'], s = '';
    while (n >= 400) { s += 'ת'; n -= 400; }
    s += h[Math.floor(n / 100)]; n %= 100;
    if (n === 15) s += 'טו'; else if (n === 16) s += 'טז'; else s += t[Math.floor(n / 10)] + o[n % 10];
    return s.length === 1 ? s + '׳' : s.slice(0, -1) + '״' + s.slice(-1); };
  return f.formatToParts(d).map(function (p) { return p.type === 'day' ? g(+p.value) : p.type === 'year' ? g(+p.value % 1000) : p.value; }).join('');
}
