// כלים ללימודים – מחולל דפי עבודה (/limudim/dapim/).
// המורה בוחרת כיתה, נושא, סוג דף (הקנייה / חזרה), דקות, רמה וכמה עזרה – ומקבלת דף להדפסה וקישור לדף דיגיטלי.
// הנושאים והתרגילים באים מ-limudim-math.js (window.MX.T), ועוד שני נושאי "גילוי" שנכתבו כאן: טרינום, ופרבולה עם טבלת ערכים.
// אותו קישור = אותו דף בדיוק (מחולל מספרים עם זרע), כך שדף התשובות והדף הדיגיטלי תואמים לדף המודפס.
(function () {
  'use strict';
  var MX = window.MX, app = document.getElementById('dp-app');
  if (!MX || !app) return;
  var $ = function (id) { return document.getElementById(id); };
  var BASE = 'https://hakelim.com/limudim/dapim/';
  var parseVal = MX.parseVal, gcd = MX.gcd;
  function load(k, def) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var lastEv = {};
  function used(how, extra) { // לא יותר מאירוע אחד מכל סוג בחצי דקה
    var now = Date.now(); if (lastEv[how] && now - lastEv[how] < 30000) return; lastEv[how] = now;
    if (window.toolUsed) window.toolUsed('dapim', Object.assign({ how: how }, extra || {}));
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function R(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function nz(a, b) { var x; do { x = R(a, b); } while (x === 0); return x; }
  function num(n) { return typeof n === 'number' && n < 0 ? '−' + (-n) : String(n); }
  function par(n) { return n < 0 ? '(' + num(n) + ')' : num(n); }
  function M(s) { return '<mark>' + s + '</mark>'; }
  function he(s) { return '<span class="he" dir="ltr">' + s + '</span>'; }
  function mt(s) { return '<bdi dir="ltr">' + s + '</bdi>'; } // מתמטיקה בתוך משפט בעברית
  function rl(s) { return '<span class="dp-r" dir="ltr">' + s + '</span>'; } // שורה בעברית בתוך אזור של מתמטיקה
  function heB(s) { return '<div class="he" dir="ltr">' + s + '</div>'; }
  function quadS(a, b, c) {
    var s = (a === 1 ? '' : a === -1 ? '−' : num(a)) + 'x²';
    if (b) s += (b < 0 ? ' − ' : ' + ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'x';
    if (c) s += (c < 0 ? ' − ' : ' + ') + Math.abs(c);
    return s;
  }
  function brk(n) { return '(x ' + (n < 0 ? '− ' + (-n) : '+ ' + n) + ')'; }
  // מחולל מספרים עם זרע: בזמן בניית הדף Math.random מוחלף, כדי שאותו קישור ייתן תמיד אותו דף
  function seeded(seed, fn) {
    var orig = Math.random, s = seed >>> 0;
    Math.random = function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    try { return fn(); } finally { Math.random = orig; }
  }

  // =====================================================================
  //  שני נושאי גילוי שנכתבו לדפי העבודה
  // =====================================================================
  var PSVG = '<svg viewBox="0 0 240 190" class="dp-psvg" role="img" aria-label="Парабола с осью симметрии и вершиной"><path d="M20 150 H225 M60 12 V180" stroke="currentColor" stroke-width="1.2" opacity=".55"/><path d="M62 22 Q130 262 198 22" fill="none" stroke="#3f8fc4" stroke-width="3"/><path d="M130 12 V182" stroke="#c9972f" stroke-width="2" stroke-dasharray="6 5"/><circle cx="130" cy="142" r="5.5" fill="#c9972f"/><text x="136" y="165" font-size="13" fill="currentColor">вершина</text><text x="134" y="24" font-size="13" fill="currentColor">ось симметрии</text><text x="222" y="165" font-size="12" fill="currentColor">x</text><text x="48" y="20" font-size="12" fill="currentColor">y</text></svg>';
  function tblHtml(xs, ys, cls) {
    return '<table class="dp-tbl ' + (cls || '') + '" dir="ltr"><tr><th>x</th>' + xs.map(function (x) { return '<td>' + num(x) + '</td>'; }).join('') + '</tr><tr><th>y</th>' + ys.map(function (y) { return '<td>' + y + '</td>'; }).join('') + '</tr></table>';
  }
  var EXTRA = [
    { id: 'trinom', em: '🧩', name: 'Разложение трёхчлена', grade: '9–10 классы',
      lesson: [
        { m: 'x² + 5x + 6', t: 'Трёхчлен – это выражение из трёх слагаемых: икс в квадрате, икс и число. Разложить его – значит записать в виде произведения двух скобок.' },
        { m: '(x + 2)(x + 3) = x² + ' + M('5') + 'x + ' + M('6'), t: 'Вспомним раскрытие скобок. Если раскрыть эти скобки, получится наш трёхчлен. Обрати внимание: пять – это сумма двух и трёх, а шесть – их произведение.' },
        { m: heB('<ol class="mx-rules"><li>два числа, <b>произведение</b> которых равно свободному члену</li><li>а <b>сумма</b> – коэффициенту при x</li></ol>'), t: 'Поэтому, чтобы разложить трёхчлен, ищем два числа: их произведение равно свободному члену, а сумма – числу перед иксом.' },
        { m: '2 · 3 = 6 ✓ &nbsp; 2 + 3 = 5 ✓', t: 'В нашем трёхчлене: какие два числа дают в произведении шесть, а в сумме пять? Два и три.' },
        { m: 'x² + 5x + 6 = <b class="ok">(x + 2)(x + 3)</b>', t: 'А два найденных числа записываем в скобки. Это и есть разложение.' },
        { m: 'x² − x − 6 = <b class="ok">(x − 3)(x + 2)</b>', t: 'Когда свободный член отрицательный, одно число положительное, а другое отрицательное. Здесь это минус три и два. Произведение минус шесть, а сумма минус один.' },
        { m: he('Проверка: раскрываем скобки и возвращаемся к трёхчлену.'), t: 'И всегда можно проверить: раскрой скобки и увидишь, что снова получился тот трёхчлен, с которого мы начали.' }
      ],
      gen: function (lv) {
        var m, n;
        do {
          if (lv === 1) { m = R(1, 9); n = R(1, 9); } else { m = nz(-9, 9); n = nz(-9, 9); }
        } while (m === n || m + n === 0 || (lv > 1 && m > 0 && n > 0));
        var b = m + n, c = m * n, big = Math.max(m, n), small = Math.min(m, n), tri = quadS(1, b, c);
        var st = [
          { show: tri, q: 'Какое произведение мы ищем? (свободный член вместе со знаком)', a: c, hint: 'Свободный член – это число без x. Если перед ним минус, оно отрицательное.' },
          { show: tri, q: 'А какую сумму мы ищем? (число перед x вместе со знаком)', a: b, hint: 'Если написано просто x, коэффициент равен 1. Если написано −x, коэффициент равен −1.' },
          { show: '? · ? = ' + num(c) + ' &nbsp; ? + ? = ' + num(b), q: 'Найди два числа. Какое из них больше?', a: big, hint: 'Перебираем пары с произведением ' + num(c) + ' и проверяем, у какой пары сумма равна ' + num(b) + '.' },
          { show: num(big) + ' · ? = ' + num(c), q: 'А какое второе число?', a: small, hint: mt(num(c) + ' ÷ ' + par(big)) }
        ];
        var fin = tri + ' = ' + brk(big) + brk(small);
        if (lv === 3) {
          st.push({ show: brk(big) + brk(small) + ' = 0', q: 'Решаем уравнение: произведение равно нулю, когда один из множителей равен нулю. Какое большее решение?', a: Math.max(-big, -small), hint: 'Что нужно подставить вместо x, чтобы скобка обратилась в ноль? Число, противоположное тому, что в скобке.' });
          st.push({ show: brk(big) + brk(small) + ' = 0', q: 'А какое меньшее решение?', a: Math.min(-big, -small), hint: 'Вторая скобка обращается в ноль при противоположном числе.' });
          fin += ' · x = ' + num(Math.min(-big, -small)) + ', ' + num(Math.max(-big, -small));
        }
        return { ex: tri + '<br>' + he(lv === 3 ? 'Разложи на множители и реши уравнение, когда выражение равно нулю.' : 'Разложи на множители: произведение двух скобок.'), steps: st, fin: fin };
      } },
    { id: 'parabola-tavla', em: '🪞', name: 'Парабола: таблица значений, ось симметрии и вершина', grade: '9–10 классы',
      lesson: [
        { m: 'y = x² − 4x + 3', t: 'Квадратичная функция – это функция, в которой есть икс в квадрате. Её график называется параболой и похож на чашу или на арку.' },
        { m: PSVG, t: 'У каждой параболы есть ось симметрии: прямая, которая делит её на две одинаковые половины, как зеркало. Точка, в которой парабола поворачивает, называется вершиной, и она всегда лежит на оси симметрии.' },
        { m: tblHtml([0, 1, 2, 3, 4], ['3', '?', '?', '?', '?']), t: 'Как их найти? Строим таблицу значений: выбираем несколько значений икса, подставляем каждое в функцию и вычисляем игрек.' },
        { m: 'x = 1 → y = 1² − 4·1 + 3 = ' + M('0'), t: 'Например, когда икс равен одному: один в квадрате, минус четыре умножить на один и плюс три. Получается ноль.' },
        { m: tblHtml([0, 1, 2, 3, 4], ['3', '0', '<b class="ok">−1</b>', '0', '3']), t: 'Теперь посмотрим на строку игреков: три, ноль, минус один, ноль, три. Значения повторяются с обеих сторон, как в зеркале.' },
        { m: rl('Ось симметрии: ' + mt('x = 2') + ' &nbsp;·&nbsp; вершина: ' + mt('(2, −1)')), t: 'Два икса с одинаковым игреком находятся на равном расстоянии от оси симметрии. Ось проходит ровно посередине между ними: икс равен двум. А точка на оси – это вершина: два, минус один.' },
        { m: rl(mt('a > 0') + ' ∪ минимум &nbsp;·&nbsp; ' + mt('a < 0') + ' ∩ максимум'), t: 'Если коэффициент при икс в квадрате положительный, парабола улыбается и вершина – самая низкая точка, минимум. Если отрицательный, парабола грустит и вершина – самая высокая точка, максимум.' }
      ],
      gen: function (lv) {
        var a = lv === 1 ? 1 : lv === 2 ? pick([1, -1]) : pick([2, -1, -2]);
        var xv = lv === 1 ? R(1, 3) : nz(-3, 3), c = R(-4, 6), b = -2 * a * xv;
        var f = function (x) { return a * x * x + b * x + c; }, yv = f(xv), xs = [], i;
        for (i = xv - (lv === 1 ? 2 : 3); i <= xv + 2; i++) xs.push(i);
        var eq = 'y = ' + quadS(a, b, c);
        var st = xs.map(function (x, j) {
          return { tbl: j, show: 'x = ' + num(x), q: 'y = ?', a: f(x), hint: 'Подставляем ' + mt('x = ' + num(x)) + '. Сначала квадрат: ' + mt(par(x) + '² = ' + x * x) + (a !== 1 ? ', и умножаем на ' + mt(par(a)) : '') + '. Затем ' + mt(par(b) + ' · ' + par(x) + ' = ' + num(b * x)) + ', и прибавляем ' + mt(par(c)) + '.' };
        });
        st.push({ show: rl('Ищем два значения ' + mt('x') + ' с одинаковым значением ' + mt('y')), q: 'Какова ось симметрии? ' + mt('x = ?'), a: xv, hint: 'Находим в таблице два x с одинаковым y. Ось симметрии проходит ровно посередине между ними.' });
        st.push({ show: rl('Вершина лежит на оси симметрии: ' + mt('(' + num(xv) + ', ?)')), q: 'Чему равен y вершины?', a: yv, hint: 'Смотрим в таблицу: чему равен y, когда ' + mt('x = ' + num(xv)) + ' ?' });
        st.push({ show: eq, q: 'Вершина – это точка…', opts: ['минимума ∪ (самая низкая)', 'максимума ∩ (самая высокая)'], a: a > 0 ? 0 : 1, hint: 'Посмотри на значения в таблице: y вершины – самый маленький или самый большой?' });
        if (lv > 1) st.push({ show: 'x = ' + num(xv + 3), q: 'Без вычислений, с помощью симметрии: чему равен y, когда ' + mt('x = ' + num(xv + 3)) + ' ?', a: f(xv + 3), hint: mt('x = ' + num(xv + 3)) + ' находится на том же расстоянии от оси симметрии, что и ' + mt('x = ' + num(xv - 3)) + ', поэтому y у них одинаковый.' });
        return { ex: eq + '<br>' + he('Заполни таблицу значений, отметь точки и найди ось симметрии и вершину.'), steps: st, table: { a: a, b: b, c: c, xs: xs, xv: xv }, fin: rl('Ось симметрии: ' + mt('x = ' + num(xv)) + ' · вершина: ' + mt('(' + num(xv) + ', ' + num(yv) + ')')) };
      } }
  ];

  // =====================================================================
  //  הנושאים: סדר, כיתות, ונושאים קודמים לכל נושא
  // =====================================================================
  var ORD = ['meunach', 'kefel', 'seder', 'hiluk', 'shetach', 'hashvaat-shvarim', 'shvarim', 'asroni', 'kefel-shvarim', 'memutza', 'achuzim', 'yachas', 'igul', 'gufim', 'mechuvanim', 'tzirim', 'zaviot', 'bituyim', 'shchiut', 'histabrut', 'pilug', 'mishvaa', 'chezkot', 'pitagoras', 'grafim', 'kav', 'i-shivyon', 'hafifa', 'maarechet', 'kefel-mekutzar', 'gorem-meshutaf', 'trinom', 'mechanim', 'shorashim', 'i-shivyon-ribui', 'parabola-tavla', 'merubaim'];
  var T = MX.T.concat(EXTRA), byId = {};
  T.forEach(function (t) { byId[t.id] = t; });
  T.sort(function (x, y) { var i = ORD.indexOf(x.id), j = ORD.indexOf(y.id); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j); }); // יציב: נושאי הבגרות נשארים בסדר שלהם
  // באיזו כיתה לומדים כל נושא, לפי פריסות ההוראה של משרד החינוך (נבדק 14.11.2026):
  //  ב׳–ו׳: הצעות הפריסה של מדריכות המתמטיקה במחוז מרכז, לפי תוכנית הלימודים (meyda .../Merkaz/Mathematics/peiluyot/math[b,c,d,h,v]2022.pdf)
  //  ז׳–ט׳: פריסות ההוראה הארציות תשפ"ז (meyda .../matmatika/Chativat-Beynayim/tashpaz/prisa_7, prisa_8, prisa_9A, prisa_9B)
  //  י׳–י״ב: המלצות ההוראה תשפ"ז, תוכנית הלימודים החדשה (meyda .../Chativa-Elyona/mafmar/3-points, 4-points, 5-points-tashpaz.pdf)
  // מערך = הכיתות (לכל רמות היחידות). אובייקט = 0: כיתות ב׳–ט׳, 3/4/5: הכיתות בתיכון לפי מספר היחידות.
  var GR = { peulot: { 4: [10], 5: [10] }, regresia: { 4: [11] }, 'trig-yechida': { 5: [10, 11] }, thales: { 5: [10] }, 'chatchei-charut': { 5: [12] }, bernoulli: { 5: [11] }, 'tichnun-lineari': { 3: [12] }, 'i-shivyon-ribui': { 0: [9], 4: [10], 5: [10] },
    meunach: [2, 3, 4], 'hashvaat-shvarim': [4, 5], shchiut: { 0: [7, 8], 3: [10] }, grafim: { 0: [8, 9], 3: [10] }, hafifa: [8, 9], 'gorem-meshutaf': { 0: [9], 4: [10], 5: [10] }, igul: [6, 7], gufim: [6, 7, 8], mechuvanim: [7], tzirim: [7], zaviot: [7, 8], bituyim: [7], 'i-shivyon': [8, 9], 'kefel-mekutzar': { 0: [9], 4: [10], 5: [10] }, mechanim: [9], merubaim: { 0: [9], 3: [11] },
    kefel: [2, 3], seder: [3, 4, 5, 6], hiluk: [4, 5], shetach: [4, 5, 6, 7], shvarim: [4, 5, 6], asroni: [5, 6], 'kefel-shvarim': [6], memutza: [5, 6, 8],
    achuzim: { 0: [6, 8], 3: [10] }, yachas: { 0: [6, 8], 3: [11] }, histabrut: { 0: [7, 8, 9], 3: [10] }, pilug: [7, 9], mishvaa: [7, 8], chezkot: [7, 9], pitagoras: { 0: [7, 8, 9], 3: [10] },
    kav: { 0: [8, 9], 3: [10, 12] }, maarechet: [8, 9], tnua: { 0: [8, 9], 3: [10] }, dimyon: { 0: [8, 9], 3: [11], 4: [10], 5: [10] }, stiya: { 0: [8], 3: [10, 11], 4: [10, 11] },
    trinom: { 0: [9], 4: [10], 5: [10] }, shorashim: { 0: [9], 3: [10], 4: [10], 5: [10] }, 'parabola-tavla': { 0: [9], 3: [12], 4: [10], 5: [10] }, parabola: { 0: [9], 3: [12], 4: [10], 5: [10] }, etz: { 0: [9], 3: [11], 4: [10, 11], 5: [11] },
    // תיכון
    merchak: { 4: [10], 5: [10, 12] }, trigo: { 3: [11], 4: [10], 5: [10] }, nigzeret: { 4: [10], 5: [10] }, mashik: { 4: [10], 5: [10] }, kitzon: { 4: [10], 5: [10] }, 'shoresh-f': { 4: [10, 11], 5: [10] },
    maagal: { 4: [11], 5: [10, 12] }, 'zaviot-maagal': { 4: [11], 5: [10] }, sinusim: { 4: [11], 5: [10, 11] }, rationalit: { 4: [11], 5: [10, 11] }, integral: { 4: [11], 5: [11] }, normalit: { 3: [12], 4: [11] }, parametr: { 4: [11], 5: [11] },
    gdila: { 3: [11], 4: [12], 5: [12] }, sidra: { 4: [12], 5: [11] }, handasit: { 4: [12], 5: [11] }, induktzia: { 5: [11] }, 'trig-nigzeret': { 5: [11] },
    logaritm: { 4: [12], 5: [12] }, 'exp-ln': { 4: [12], 5: [12] }, vektor: { 4: [12], 5: [12] }, piramida: { 4: [12], 5: [12] }, merchav: { 4: [12], 5: [12] }, merukav: { 5: [12] },
    'nefach-sivuv': {} }; // לא מופיע בתוכנית החדשה: רק תחת "כל הנושאים"
  var HE_GRN = { 2: 'ב׳', 3: 'ג׳', 4: 'ד׳', 5: 'ה׳', 6: 'ו׳', 7: 'ז׳', 8: 'ח׳', 9: 'ט׳', 10: 'י׳', 11: 'י״א', 12: 'י״ב' }; // כמו ב-dapim.js: כך השרת (/daf) מקבל ומחזיר כיתה
  function ruGrade(g) { for (var k in HE_GRN) if (HE_GRN[k].replace(/[׳״]/g, '') === String(g).replace(/[׳״'"]/g, '')) return k; return g; }
  var GRN = { 2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 8: '8', 9: '9', 10: '10', 11: '11', 12: '12' };
  // כל הכיתות של נושא (u: רק ברמת יחידות אחת)
  function grsOf(t, u) {
    var r = GR[t.id] || {}; if (Array.isArray(r)) return r;
    var a = (r[0] || []).slice(); [3, 4, 5].forEach(function (k) { if (!u || k === u) a = a.concat(r[k] || []); });
    return a.filter(function (g, i) { return a.indexOf(g) === i; }).sort(function (x, y) { return x - y; });
  }
  function grOf(t) { var a = grsOf(t); return a.length ? [a[0], a[a.length - 1]] : [12, 12]; }
  function fits(t, g, u) {
    var r = GR[t.id] || {}; if (Array.isArray(r)) return r.indexOf(g) > -1;
    return ((g < 10 ? r[0] : r[u]) || []).indexOf(g) > -1;
  }
  // מה כתוב בפריסה של משרד החינוך על כל נושא (מוצג מתחת לבחירת הנושא)
  var OFF = { peulot: '10 кл., 4–5 ед.: преобразования функций (сдвиг, растяжение, сжатие, отражение), функция модуля', regresia: '11 кл., 4 ед.: линейная регрессия, диаграмма рассеяния, коэффициент корреляции',
    'trig-yechida': '10–11 кл., 5 ед.: единичная окружность, тригонометрические тождества и уравнения, свойства функций', thales: '10 кл., 5 ед.: теорема Фалеса и её обобщения, теорема о биссектрисе угла треугольника',
    'chatchei-charut': '12 кл., 5 ед.: парабола, эллипс и гипербола как геометрические места точек', bernoulli: '11 кл., 5 ед.: многоэтапные события и формула Бернулли', 'tichnun-lineari': '12 кл., 3 ед.: линейное программирование (финансово-экономический блок)',
    'i-shivyon-ribui': '9 кл.: квадратное неравенство в контексте квадратичной функции · 10 кл., 4–5 ед.: решение неравенств',
    'hashvaat-shvarim': '4 кл.: смыслы дроби, разные названия дроби, сравнение · 5 кл.: сравнение дробей разными способами, расширение и сокращение',
    shchiut: '7 кл.: сбор, представление и чтение данных, частота, относительная частота (без процентов и с процентами) · 8 кл.: относительная частота, размах и меры центра · 10 кл., 3 ед.: таблица частот',
    grafim: '7 кл.: точки на графике · 8 кл.: введение в функции, разные представления функций, возрастание и убывание · 9 кл. (сокращённая программа): чтение графиков',
    hafifa: '8 кл.: равенство треугольников, стороны и медиана в треугольнике, равнобедренный треугольник · 9 кл.: обратные теоремы для равнобедренного треугольника',
    'gorem-meshutaf': '9 кл.: разложение на множители вынесением общего множителя, решение простых квадратных уравнений разложением',
    meunach: '2 кл.: сложение и вычитание в столбик · 3 кл.: в пределах десяти тысяч, умножение в столбик · 4 кл.: умножение в столбик',
    igul: '6 кл.: окружность и круг, длина окружности и площадь круга · 7 кл.: площадь круга и длина окружности (8 кл.: пройти, если не изучали)',
    gufim: '6 кл.: объём параллелепипеда, цилиндра, конуса, призмы · 7 кл.: куб и параллелепипед, треугольная призма · 8 кл.: цилиндр и конус',
    mechuvanim: '7 кл.: знакомство с отрицательными и противоположными числами, сложение и вычитание, умножение и деление чисел со знаком',
    tzirim: '7 кл.: система координат в первой четверти, расширение системы координат, отрезки и площади в системе координат',
    zaviot: '7 кл.: обозначение и измерение, биссектриса, смежные и вертикальные углы, сумма углов треугольника и четырёхугольника · 8 кл.: накрест лежащие и соответственные углы при параллельных',
    bituyim: '7 кл.: переменная, алгебраические выражения, подстановка, равенство выражений (тождество)',
    'i-shivyon': '8 кл.: неравенства · 9 кл.: квадратное неравенство в контексте квадратичной функции',
    'kefel-mekutzar': '9 кл.: расширенный распределительный закон, формулы сокращённого умножения, разложение вынесением общего множителя',
    mechanim: '9 кл.: алгебраические дроби, уравнения с разложением на множители в знаменателе и область допустимых значений · 9 кл. (сокращённая программа): уравнение с числовым знаменателем',
    merubaim: '9 кл.: дельтоид, трапеция, параллелограмм, прямоугольник, ромб и квадрат: свойства и обратные теоремы · 11 кл., 3 ед.: свойства четырёхугольников',
    kefel: '2 кл.: смысл умножения и деления, таблица умножения до 10×10 · 3 кл.: доучивание и закрепление таблицы умножения',
    seder: '3–4 кл.: порядок действий и использование скобок · 5–6 кл.: порядок действий и законы действий',
    hiluk: '4 кл.: деление уголком на однозначное число или круглые десятки · 5 кл.: четыре действия с большими числами, деление с остатком',
    shetach: '4 кл.: формулы площади и периметра прямоугольника · 5 кл.: площадь треугольника и многоугольников · 6 кл.: окружность и круг · 7 кл.: площади, вычисление периметров',
    shvarim: '4 кл.: равные или близкие знаменатели · 5 кл.: когда один знаменатель кратен другому · 6 кл.: сложение и вычитание дробей',
    asroni: '5 кл.: смысл десятичной дроби, сложение и вычитание, сравнение · 6 кл.: умножение и деление десятичных дробей',
    'kefel-shvarim': '6 кл.: умножение дроби на дробь, включая смешанные числа, деление обыкновенных дробей',
    memutza: '5–6 кл.: исследование данных, смысл среднего арифметического и его свойства · 8 кл.: размах данных и меры центра',
    achuzim: '6 кл.: знакомство с процентом, нахождение процента от числа и вычисление процентов · 8 кл.: проценты и текстовые задачи · 10 кл., 3 ед.: проценты',
    yachas: '6 кл.: отношение и масштаб · 8 кл.: отношение, пропорция и масштаб · 11 кл., 3 ед.: отношение, пропорция, масштаб',
    histabrut: '7 кл.: вероятность в контексте относительной частоты · 8 кл.: вероятность, части 1–2 · 9 кл.: противоположное событие, двухэтапные события',
    pilug: '7 кл.: приведение подобных и распределительный закон · 9 кл.: расширенный распределительный закон (пока нет в генераторе)',
    mishvaa: '7 кл.: уравнение первой степени и задачи в контексте · 8 кл.: уравнения и текстовые задачи (проценты, движение)',
    chezkot: '7 кл.: степени с натуральным показателем и квадратный корень · 9 кл.: свойства степеней (натуральный или нулевой показатель), свойства корней',
    pitagoras: '7 кл.: теорема Пифагора и её применение (новое в программе 2026/27) · 8 кл.: Пифагор, в том числе в пространстве · 9 кл. (сокращённая программа)',
    kav: '8 кл.: введение в функции, угловой коэффициент, алгебраическая запись линейной функции · 9 кл. (сокращённая программа): линейная функция',
    maarechet: '8 кл.: система уравнений (базовый уровень), текстовые задачи · 9 кл.: система уравнений второй степени',
    tnua: '8–9 кл.: текстовые задачи, включая движение · 10 кл., 3 ед.: скорость, время и путь',
    dimyon: '8 кл.: подобие треугольников · 9 кл.: отношения площадей подобных треугольников · 10 кл., 4–5 ед.: три признака подобия',
    stiya: '8 кл.: размах и меры центра (среднее арифметическое, мода, медиана) · 10 кл., 4 ед., 11 кл., 3 ед.: стандартное отклонение',
    trinom: '9 кл.: разложение трёхчлена (коэффициент 1), формулы сокращённого умножения, уравнения разложением на множители',
    shorashim: '9 кл.: квадратное уравнение по формуле корней',
    'parabola-tavla': '9 кл.: квадратичная функция, вершина, сдвиги, пересечение с осями',
    parabola: '9 кл.: квадратичная функция в стандартном виде и в виде произведения · 10 кл., 4–5 ед.: повторение в начале анализа',
    etz: '9 кл.: двухэтапные события, таблица и дерево · 10 кл., 4 ед.: условная вероятность и дерево',
    merchak: '10 кл., 4–5 ед.: аналитическая геометрия, точки, отрезки и прямые', trigo: '10 кл., 4–5 ед., 11 кл., 3 ед.: синус, косинус и тангенс в прямоугольном треугольнике',
    nigzeret: '10 кл., 4–5 ед.: понятие производной, производная многочлена', mashik: '10 кл., 4–5 ед.: уравнение касательной', kitzon: '10 кл., 4–5 ед.: исследование и задачи на экстремум для многочлена',
    'shoresh-f': '10 кл., 4–5 ед.: функция с корнем и её производная', maagal: '11 кл. (4 ед.), 10 кл. (5 ед.): уравнение окружности', 'zaviot-maagal': '11 кл. (4 ед.), 10 кл. (5 ед.): центральные и вписанные углы',
    sinusim: '11 кл. (4 ед.): теорема синусов · 10 кл. (5 ед.): теоремы синусов и косинусов, площадь треугольника', rationalit: '11 кл. (4 ед.), 10 кл. (5 ед.): дробно-рациональная функция',
    integral: '11 кл. (4–5 ед.): первообразная, интеграл и вычисление площадей', normalit: '11 кл. (4 ед.), 12 кл. (3 ед.): нормальное распределение и стандартизованная оценка', parametr: '11 кл. (4–5 ед.): параметрические семейства функций',
    gdila: '11 кл. (3 ед.), 12 кл. (4–5 ед.): рост и убывание', sidra: '12 кл. (4 ед.): арифметическая прогрессия · 11 кл. (5 ед.): введение в последовательности', handasit: '12 кл. (4 ед.), 11 кл. (5 ед.): геометрическая прогрессия',
    induktzia: '11 кл. (5 ед.): математическая индукция', 'trig-nigzeret': '11 кл. (5 ед.): производные тригонометрических функций', logaritm: '12 кл. (4–5 ед.): логарифмы и показательные уравнения',
    'exp-ln': '12 кл. (4–5 ед.): производные показательной и логарифмической функций', vektor: '12 кл. (4–5 ед.): векторы', piramida: '12 кл. (4–5 ед.): тела в пространстве, призма и пирамида',
    merchav: '12 кл. (4–5 ед.): тела в пространстве', merukav: '12 кл. (5 ед.): комплексные числа', 'nefach-sivuv': 'Этой темы нет в рекомендациях по преподаванию новой программы (2026/27)' };
  function offNote(id) { return OFF[id] ? 'По плану Министерства просвещения: ' + OFF[id] : ''; }
  // נושאים קודמים שכדאי להזכיר בכל נושא (עד שלושה, מהקרוב לרחוק)
  var PRE = { peulot: ['parabola', 'kav', 'mechuvanim'], regresia: ['kav', 'stiya', 'memutza'], 'trig-yechida': ['trigo', 'pitagoras', 'sinusim'], thales: ['dimyon', 'yachas', 'mishvaa'], 'chatchei-charut': ['maagal', 'merchak', 'pitagoras'], bernoulli: ['etz', 'histabrut', 'chezkot'], 'tichnun-lineari': ['kav', 'maarechet', 'i-shivyon'], 'i-shivyon-ribui': ['shorashim', 'parabola', 'i-shivyon'], 'hashvaat-shvarim': ['kefel', 'hiluk'], shchiut: ['achuzim', 'shvarim', 'memutza'], grafim: ['tzirim', 'mishvaa', 'mechuvanim'], hafifa: ['zaviot', 'mishvaa', 'shetach'], 'gorem-meshutaf': ['kefel-mekutzar', 'pilug', 'chezkot'], meunach: ['kefel', 'seder'], igul: ['shetach', 'asroni', 'kefel-shvarim'], gufim: ['shetach', 'kefel', 'asroni'], mechuvanim: ['seder', 'asroni', 'shvarim'], tzirim: ['mechuvanim', 'shetach', 'seder'], zaviot: ['shetach', 'seder', 'mishvaa'], bituyim: ['seder', 'chezkot', 'mechuvanim'], 'i-shivyon': ['mishvaa', 'mechuvanim', 'pilug'], 'kefel-mekutzar': ['pilug', 'chezkot', 'mechuvanim'], mechanim: ['mishvaa', 'shvarim', 'pilug'], merubaim: ['zaviot', 'pitagoras', 'shetach'], hiluk: ['kefel'], seder: ['kefel', 'hiluk'], shetach: ['kefel', 'seder'], asroni: ['hiluk', 'seder', 'kefel'], shvarim: ['kefel', 'hiluk', 'seder'], 'kefel-shvarim': ['shvarim', 'kefel', 'hiluk'], memutza: ['hiluk', 'asroni', 'seder'], achuzim: ['asroni', 'kefel-shvarim', 'shvarim'], yachas: ['kefel-shvarim', 'shvarim', 'achuzim'], histabrut: ['shvarim', 'achuzim', 'yachas'], pilug: ['bituyim', 'mechuvanim', 'seder'], mishvaa: ['pilug', 'bituyim', 'mechuvanim'], chezkot: ['seder', 'kefel', 'pilug'], kav: ['tzirim', 'mishvaa', 'yachas'], pitagoras: ['chezkot', 'shetach', 'mishvaa'], maarechet: ['mishvaa', 'pilug', 'kav'], trinom: ['kefel-mekutzar', 'pilug', 'chezkot'], shorashim: ['trinom', 'chezkot', 'mishvaa'], 'parabola-tavla': ['chezkot', 'kav', 'mishvaa'], parabola: ['parabola-tavla', 'shorashim', 'kav'], sidra: ['mishvaa', 'pilug', 'memutza'], merchak: ['pitagoras', 'kav', 'memutza'], trigo: ['pitagoras', 'yachas', 'mishvaa'], gdila: ['achuzim', 'chezkot', 'asroni'], stiya: ['memutza', 'chezkot', 'achuzim'], nigzeret: ['chezkot', 'kav', 'pilug'], mashik: ['nigzeret', 'kav', 'mishvaa'], kitzon: ['nigzeret', 'shorashim', 'parabola'], integral: ['nigzeret', 'chezkot', 'shetach'], maagal: ['merchak', 'pitagoras', 'shorashim'], normalit: ['stiya', 'achuzim', 'memutza'], handasit: ['sidra', 'chezkot', 'yachas'], sinusim: ['trigo', 'pitagoras', 'shetach'], etz: ['histabrut', 'kefel-shvarim', 'shvarim'], tnua: ['mishvaa', 'maarechet', 'shorashim'], rationalit: ['nigzeret', 'shorashim', 'kitzon'], 'shoresh-f': ['nigzeret', 'chezkot', 'kitzon'], merchav: ['trigo', 'pitagoras', 'sinusim'], 'trig-nigzeret': ['nigzeret', 'trigo', 'kitzon'], piramida: ['merchav', 'trigo', 'pitagoras'], vektor: ['merchak', 'pitagoras', 'trigo'], merukav: ['shorashim', 'pilug', 'chezkot'], logaritm: ['chezkot', 'gdila', 'mishvaa'], 'exp-ln': ['nigzeret', 'logaritm', 'kitzon'], dimyon: ['yachas', 'pitagoras', 'mishvaa'], 'zaviot-maagal': ['dimyon', 'maagal', 'mishvaa'], parametr: ['shorashim', 'nigzeret', 'kitzon'], induktzia: ['sidra', 'pilug', 'chezkot'], 'nefach-sivuv': ['integral', 'chezkot', 'shetach'] };
  // נושאים שהשיעור שלהם נמצא בדף "מתמטיקה צעד אחרי צעד" (לקישור מהתזכורות)
  function lessonUrl(t) { return MX.T.indexOf(t) > -1 ? 'https://hakelim.com/limudim/matematika/#' + t.id : BASE + '?d=' + [t.id, 'h', 15, 1, '', 7, 1].join('.'); }

  // =====================================================================
  //  בניית הדף
  // =====================================================================
  function fmtAns(s) {
    if (s.free) return s.txt ? esc(s.txt) : '(открытый ответ)';
    if (s.opts) return s.opts[s.a];
    if (s.fr) return s.fr[1] === 1 ? num(s.fr[0]) : s.fr[0] + '/' + s.fr[1];
    if (Number.isInteger(s.a)) return num(s.a);
    var a = Math.round(s.a * 1000) / 1000;
    if (Math.abs(a - s.a) < 1e-9) return num(a);
    return num(Math.round(s.a * 100) / 100);
  }
  function cost(p, guided) { return Math.max(2, Math.round(1 + p.steps.length * (guided ? 0.6 : 0.8)) + (p.table ? 2 : 0)); }
  // cfg: {t: נושא, k: 'h' הקנייה | 'z' חזרה, m: דקות, lv: 1-3, r: [נושאי תזכורת], s: זרע, a: עזרה 0-2}
  // חשבון בתוך שאלה בעברית: עוטפים כל ביטוי עם סימן פעולה בכיוון שמאל-לימין, אחרת "1/2 + 1/3" מתהפך ל-"1/3 + 1/2"
  // גרסה רחבה: כל רצף בלי עברית שיש בו פעולה (y = x² − 6x, f(x) = ...) נשאר משמאל לימין בתוך משפט בעברית
  function mwx(h) { return h.replace(/[^֐-׿а-яёА-ЯЁ·:?!׳״«»]+/g, function (m) { var c = m.trim(); if (!c || !(/[=+\-−×÷^²³√∫\/]/.test(c) || /^\(.+,.+\)$/.test(c)) || !/[0-9a-zA-Z]/.test(c)) return m; var a = m.indexOf(c); return m.slice(0, a) + '<bdi dir="ltr">' + c + '</bdi>' + m.slice(a + c.length); }); }
  function mw(h) { return h.replace(/[0-9(][0-9\s+\-−×÷*\/=().,^²³√%:]*[0-9)²³%]/g, function (m) { return /[+\-−×÷*\/=^:]/.test(m) ? '<bdi dir="ltr">' + m + '</bdi>' : m; }); }
  var OWN_MAX = 20; // שאלות משלי: עד 20 (גם מיבוא מכיתה משחקת ומבנק השאלות)
  function build(cfg) {
    var t = byId[cfg.t]; if (!t) return null;
    var ts = [t].concat((cfg.x || []).map(function (id) { return byId[id]; }).filter(function (x, j, a) { return x && x !== t && a.indexOf(x) === j; })).slice(0, 3);
    return seeded(cfg.s, function () {
      var own = (cfg.q || []).filter(function (x) { return x.t && x.t.trim(); }).slice(0, OWN_MAX).map(function (x) {
        var v = parseVal(x.a || ''), isNum = !isNaN(v) && String(x.a || '').trim() !== '';
        var wr = (x.o || []).filter(function (z) { return String(z).trim(); });
        if (wr.length && String(x.a || '').trim()) { // שאלה אמריקאית: התשובה הנכונה + השגויות, בסדר מעורבב (קבוע לפי ה-seed)
          var op = [String(x.a).trim()].concat(wr.map(function (z) { return String(z).trim(); })), at = 0;
          for (var oi = op.length - 1; oi > 0; oi--) { var oj = Math.floor(Math.random() * (oi + 1)), ot = op[oi]; op[oi] = op[oj]; op[oj] = ot; if (at === oi) at = oj; else if (at === oj) at = oi; }
          return { k: 'ex', own: true, mc: true, guided: false, lv: 1, min: x.m, p: { ex: '<span class="dp-own" dir="auto">' + mwx(esc(x.t.trim())) + '</span>', fin: '<bdi>' + esc(op[at]) + '</bdi>',
            steps: [{ show: '', q: 'Выбери ответ:', opts: op.map(function (z) { return '<bdi>' + esc(z) + '</bdi>'; }), a: at, hint: 'Прочитай вопрос ещё раз, не торопясь, и проверь каждый из ответов.' }] } };
        }
        return { k: 'ex', own: true, guided: false, lv: 1, min: x.m, p: { ex: '<span class="dp-own" dir="auto">' + mwx(esc(x.t.trim())) + '</span>', fin: x.a ? '<bdi>' + esc(x.a) + '</bdi>' : '',
          steps: [isNum ? { show: '', q: 'Ответ:', a: v, hint: 'Это вопрос от учителя. Прочитай его ещё раз, не торопясь, и проверь вычисления.' } : { free: true, show: '', q: 'Мой ответ:', a: 0, txt: x.a || '', hint: '' }] } };
      });
      var items = [], total = own.reduce(function (z, x) { return z + x.min; }, 0), n = 0, i = 0;
      var only = !!(cfg.only && own.length);
      var revs = only ? [] : cfg.r.map(function (id) { return byId[id]; }).filter(function (x) { return x && ts.indexOf(x) < 0; }).slice(0, 3);
      var asked = revs.length;
      function add(it) { if (it.k === 'ex') it.n = ++n; items.push(it); total += it.min || 0; }
      function guidedFor(j) { return cfg.a === 2 || (cfg.a === 1 && cfg.k === 'h' && j < 2); }
      function mkEx(j) { var tp = ts[j % ts.length], lv = Math.min(cfg.lv, 1 + Math.floor(j / (2 * ts.length))), g = guidedFor(j), p = tp.gen(lv); return { k: 'ex', p: p, lv: lv, guided: g, min: cost(p, g), tp: ts.length > 1 ? tp : null }; }
      function tryRev() {
        if (!revs.length) return;
        var rt = revs[0], p = rt.gen(1), it = { k: 'ex', p: p, lv: 1, rev: rt, guided: cfg.a === 2, min: cost(p, cfg.a === 2) };
        if (total + it.min > cfg.m + 1) return;
        revs.shift(); add(it);
      }
      var L = t.lesson, half = Math.ceil(L.length / 2);
      if (only) { /* רק השאלות של המורה */ } else if (cfg.a > 0 && cfg.k === 'h') {
        add({ k: 'learn', title: '📘 Изучаем: ' + t.name, steps: L.slice(0, half), min: Math.max(2, Math.round(half * 0.6)) });
        add(mkEx(i++)); tryRev();
        add({ k: 'learn', title: '📘 Продолжаем изучать', steps: L.slice(half), min: Math.max(1, Math.round((L.length - half) * 0.6)) });
      } else if (cfg.a > 0) {
        var rc = []; ts.forEach(function (x) { rc = rc.concat(x.lesson.filter(function (s) { return s.m.indexOf('Твоя очередь') < 0; }).slice(0, ts.length > 1 ? 3 : 6)); });
        add({ k: 'recap', title: '🧠 Краткое напоминание' + (ts.length > 1 ? '' : ': ' + t.name), steps: rc, min: 1 + ts.length });
      }
      var guard = only ? 40 : 0;
      while (guard++ < 40) {
        var e = mkEx(i);
        if (total + e.min > cfg.m + 1 && i >= 1) break;
        add(e); i++; tryRev();
      }
      own.forEach(function (it) { it.n = ++n; items.push(it); });
      var bonus = only ? null : t.gen(Math.min(3, cfg.lv + 1));
      return { t: t, ts: only ? [t] : ts, only: only, em: only ? '✍️' : t.em, name: only ? 'Вопросы от учителя' : ts.map(function (x) { return x.name; }).join(' + '), cfg: cfg, items: items, total: total, nq: n, nrev: asked - revs.length, dropped: revs.length, bonus: bonus ? { k: 'ex', p: bonus, bonus: true, guided: false, min: 0, n: n + 1 } : null };
    });
  }
  function encode(cfg) { return [[cfg.t].concat(cfg.x || []).join(','), cfg.k, cfg.m, cfg.lv, cfg.r.join('~'), cfg.s, cfg.a].concat(cfg.only ? [1] : []).join('.'); }
  function decode(d) {
    var q = String(d).split('.'), tt = (q[0] || '').split(','); if (q.length < 6 || !byId[tt[0]]) return null;
    return { t: tt[0], x: tt.slice(1, 3).filter(function (x) { return byId[x]; }), k: q[1] === 'z' ? 'z' : 'h', m: Math.min(120, Math.max(5, +q[2] || 30)), lv: Math.min(3, Math.max(1, +q[3] || 2)), r: q[4] ? q[4].split('~').filter(function (x) { return byId[x]; }) : [], s: +q[5] || 1, a: q[6] === undefined ? 1 : Math.min(2, Math.max(0, +q[6] || 0)), only: q[7] === '1' };
  }
  // שאלות שהמורה כתבה: [{t: שאלה, a: תשובה (לא חובה), m: דקות}] – נכנסות לקישור כ-base64 של JSON
  function ownEnc(q) {
    if (!q || !q.length) return '';
    try { var b = new TextEncoder().encode(JSON.stringify(q.map(function (x) { return x.o && x.o.length ? [x.t, x.a || '', x.m, x.o] : [x.t, x.a || '', x.m]; }))), bin = ''; b.forEach(function (c) { bin += String.fromCharCode(c); }); return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); } catch (e) { return ''; }
  }
  function ownDec(str) {
    if (!str) return [];
    try { var bin = atob(String(str).replace(/-/g, '+').replace(/_/g, '/')), b = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
      return JSON.parse(new TextDecoder().decode(b)).slice(0, OWN_MAX).map(function (x) { return { t: String(x[0] || '').slice(0, 300), a: String(x[1] || '').slice(0, 80), m: Math.min(20, Math.max(1, +x[2] || 3)), o: Array.isArray(x[3]) ? x[3].slice(0, 4).map(function (z) { return String(z).slice(0, 80); }) : [] }; }).filter(function (x) { return x.t.trim(); }); } catch (e) { return []; }
  }
  function linkOf(cfg, title) { var q = ownEnc(cfg.q); return BASE + '?d=' + encodeURIComponent(encode(cfg)) + (title ? '&c=' + encodeURIComponent(title) : '') + (q ? '&q=' + q : ''); }
  var KIND = { h: 'Лист новой темы', z: 'Лист повторения' };
  // ---------- קישור קצר: /k/#קוד במקום קישור של אלפי תווים (כשיש שאלות של המורה) ----------
  var SAPI = (function () { try { var o = (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?localStorage.getItem('dapim-api'):null); if (o) return o; } catch (e) {} return 'https://kartis.gilad4049.workers.dev'; })();
  var SHORT = BASE.replace(/limudim\/dapim\/$/, '') + 'k/#';
  function b64u(str) { var b = new TextEncoder().encode(str), bin = ''; b.forEach(function (c) { bin += String.fromCharCode(c); }); return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unb64u(str) { var bin = atob(String(str).replace(/-/g, '+').replace(/_/g, '/')), b = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i); return new TextDecoder().decode(b); }
  function sheetPayload(cfg, title) { var o = { d: encode(cfg) }, q = ownEnc(cfg.q); if (title) o.c = title.slice(0, 40); if (q) o.q = q; return b64u(JSON.stringify(o)); }
  function hkey(str) { var h = 5381; for (var i = 0; i < str.length; i++) h = (h * 33 + str.charCodeAt(i)) >>> 0; return h.toString(36) + '.' + str.length; }
  var shortMem = load('dapim-short', {}), shortWait = {}, shortFail = {};
  function shortGet(pl) { return shortMem[hkey(pl)] || ''; }
  function shortAsk(pl, done) { // אותו דף = אותו קוד (השרת זוכר). נכשל? נשארים עם הקישור הארוך
    var key = hkey(pl); if (shortWait[key] || shortFail[key]) return;
    shortWait[key] = 1;
    fetch(SAPI + '/s', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ d: pl, t: 'w' }) })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function (j) {
        if (!j || !/^[0-9A-Za-z]{8}$/.test(j.k)) throw new Error('k');
        var ks = Object.keys(shortMem); if (ks.length > 40) delete shortMem[ks[0]];
        shortMem[key] = j.k; save('dapim-short', shortMem); used('short_link'); done();
      })
      .catch(function () { shortFail[key] = 1; done(); })
      .then(function () { delete shortWait[key]; });
  }

  // ---------- מערכת צירים לפרבולה (להדפסה: ריקה. בדיגיטלי: הנקודות מופיעות כשממלאים את הטבלה) ----------
  function gridSvg(tb, shown, curve, axis) {
    var f = function (x) { return tb.a * x * x + tb.b * x + tb.c; };
    var x0 = Math.min(0, tb.xs[0] - 1), x1 = Math.max(0, tb.xs[tb.xs.length - 1] + 2);
    var ys = tb.xs.map(f).concat([f(tb.xv + 3)]), lo = Math.min.apply(null, ys.concat([0])), hi = Math.max.apply(null, ys.concat([0]));
    var sy = hi - lo <= 14 ? 1 : hi - lo <= 28 ? 2 : 5;
    var y0 = Math.floor(lo / sy) - 1, y1 = Math.ceil(hi / sy) + 1; // ביחידות של sy
    var C = 24, mx = 26, my = 20, W = (x1 - x0) * C + mx * 2, H = (y1 - y0) * C + my * 2;
    var X = function (x) { return mx + (x - x0) * C; }, Y = function (y) { return my + (y1 - y / sy) * C; };
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="dp-grid" direction="ltr" style="max-width:' + Math.round(W * 1.15) + 'px" role="img" aria-label="Система координат для отметки точек">', k;
    for (k = x0; k <= x1; k++) s += '<path d="M' + X(k) + ' ' + my + ' V' + (H - my) + '" class="gl"/>' + (k ? '<text x="' + X(k) + '" y="' + (Y(0) + 13) + '" class="gt" text-anchor="middle">' + num(k) + '</text>' : '');
    for (k = y0; k <= y1; k++) s += '<path d="M' + mx + ' ' + Y(k * sy) + ' H' + (W - mx) + '" class="gl"/>' + (k && k < y1 ? '<text x="' + (X(0) - 5) + '" y="' + (Y(k * sy) + 4) + '" class="gt" text-anchor="end">' + num(k * sy) + '</text>' : '');
    s += '<path d="M' + mx + ' ' + Y(0) + ' H' + (W - mx) + ' M' + X(0) + ' ' + my + ' V' + (H - my) + '" class="ga"/><text x="' + (W - mx + 6) + '" y="' + (Y(0) + 4) + '" class="gt">x</text><text x="' + X(0) + '" y="' + (my - 6) + '" class="gt" text-anchor="middle">y</text>';
    if (curve) { var d = ''; for (var x = tb.xs[0] - 0.4; x <= tb.xs[tb.xs.length - 1] + 0.41; x += 0.1) { var yy = f(x); if (yy / sy < y0 || yy / sy > y1) continue; d += (d ? ' L' : 'M') + X(x).toFixed(1) + ' ' + Y(yy).toFixed(1); } s += '<path d="' + d + '" class="gc"/>'; }
    if (axis) s += '<path d="M' + X(tb.xv) + ' ' + my + ' V' + (H - my) + '" class="gs"/>';
    (shown || []).forEach(function (j) { s += '<circle cx="' + X(tb.xs[j]) + '" cy="' + Y(f(tb.xs[j])) + '" r="4.5" class="gp"/>'; });
    return s + '</svg>';
  }

  // =====================================================================
  //  "דף לפי התיאור": המורה מתארת דף במילים שלה, השרת מחזיר בלוקים, וכאן בונים את הדף.
  //  את ערכי הטבלאות ואת הגרפים מחשבים כאן מהפונקציה עצמה, כך שאין בדף מספר שהדגם המציא.
  // =====================================================================
  // ביטוי בכתיב מחשב ("-x^2+3", "2(x-1)^2") -> פונקציה. רק x, מספרים, + - * / ^ וסוגריים.
  function fx(src) {
    var s = String(src || '').replace(/²/g, '^2').replace(/³/g, '^3').replace(/[−–]/g, '-').replace(/[·×]/g, '*').replace(/\s+/g, '').replace(/^y=/, '');
    if (!/^[x0-9+\-*/^().]{1,40}$/.test(s)) return null;
    var tk = s.match(/\d+(?:\.\d+)?|[x+\-*/^()]/g) || [], i = 0;
    function peek() { return tk[i]; }
    function expr() { var a = term(); while (peek() === '+' || peek() === '-') { var op = tk[i++], b = term(); a = (function (a, b, op) { return function (x) { return op === '+' ? a(x) + b(x) : a(x) - b(x); }; })(a, b, op); } return a; }
    function term() {
      var a = unary();
      while (peek() === '*' || peek() === '/' || peek() === 'x' || peek() === '(' || /^\d/.test(peek() || '')) {
        var op = peek() === '*' || peek() === '/' ? tk[i++] : '*', b = unary();
        a = (function (a, b, op) { return function (x) { return op === '*' ? a(x) * b(x) : a(x) / b(x); }; })(a, b, op);
      }
      return a;
    }
    function unary() { if (peek() === '-') { i++; var a = unary(); return function (x) { return -a(x); }; } if (peek() === '+') { i++; return unary(); } return power(); }
    function power() { var a = atom(); if (peek() === '^') { i++; var b = unary(); return function (x) { return Math.pow(a(x), b(x)); }; } return a; }
    function atom() {
      var t = tk[i++];
      if (t === 'x') return function (x) { return x; };
      if (t === '(') { var a = expr(); if (tk[i++] !== ')') throw 0; return a; }
      if (/^\d/.test(t || '')) { var v = +t; return function () { return v; }; }
      throw 0;
    }
    try { var f = expr(); return i === tk.length ? f : null; } catch (e) { return null; }
  }
  function fxNum(v) { var r = Math.round(v * 100) / 100; return r === 0 ? '0' : num(r); }
  // כתיב מחשב -> כתיב של דף: x^2 -> x², 2*x -> 2x, מינוס אמיתי
  function pm(s) {
    return String(s).replace(/\^2(?![0-9])/g, '²').replace(/\^3(?![0-9])/g, '³').replace(/\^\(([^()]{1,12})\)/g, '<sup>$1</sup>').replace(/\^(-?[0-9a-z]+)/g, '<sup>$1</sup>')
      .replace(/(\d)\s*\*\s*(?=[a-z(])/g, '$1').replace(/\s*\*\s*/g, ' · ');
  }
  function fnShow(f) { return 'y = ' + pm(String(f).replace(/([+\-])/g, ' $1 ').replace(/^\s*-\s*/, '-').replace(/\(\s*-\s*/g, '(-').replace(/\s+/g, ' ').trim()).replace(/-/g, '−'); }
  // טקסט מהדגם -> HTML בטוח: בורחים, כתיב מתמטי, וכיוון שמאל-לימין לקטעי מתמטיקה בתוך עברית
  // מפרק טקסט לקטעי עברית וקטעי מתמטיקה (קטע מתמטיקה נכתב משמאל לימין, בלי לגנוב סוגריים או נקודה מהמשפט)
  function mruns(raw, seg) { // מפרק טקסט לקטעי עברית וקטעי מתמטיקה; seg(text, isMath)
    var s = String(raw), out = '', at = 0, re = /[A-Za-z0-9()+\-−=·×÷*\/^²³√<>≤≥≠.,|→←∞π_ ]+/g, m;
    while ((m = re.exec(s))) {
      var a = m.index, b = a + m[0].length, t;
      while (a < b && /[\s.,:;!?]/.test(s[a])) a++;
      while (b > a && /[\s.,:;!?(]/.test(s[b - 1])) b--;
      if (a < b && s[a] === '-' && a > 0 && /[\u0590-\u05FF\u0400-\u04FF]/.test(s[a - 1])) a++;
      for (var k = 0; k < 3; k++) {
        t = s.slice(a, b);
        var o = (t.match(/\(/g) || []).length, c = (t.match(/\)/g) || []).length;
        if (c > o && t[t.length - 1] === ')') b--; else if (c > o && t[0] === ')') a++; else if (o > c && t[0] === '(') a++; else if (o > c && t[t.length - 1] === '(') b--; else break;
      }
      t = s.slice(a, b);
      if (!t || !(/[=+×÷^²³√<>≤≥≠→·]/.test(t) || /.-./.test(t) || /^-?\d/.test(t) && /[a-z]/i.test(t) || /^\(.+,.+\)$/.test(t))) continue;
      out += seg(s.slice(at, a), false) + seg(t, true); at = b;
    }
    return out + seg(s.slice(at), false);
  }
  function tx(s) { return mruns(s, function (t, m) { return m ? '<bdi dir="ltr">' + pm(esc(t)) + '</bdi>' : pm(esc(t)); }); }
  function mline(s) { return String(s).split(/\s;\s/).map(function (z) { return '<div class="dp-xm" dir="ltr">' + pm(esc(z.trim())).replace(/-/g, '−') + '</div>'; }).join(''); }
  // מערכת צירים בטווח נתון; draw = פונקציות שמצוירות
  function axesSvg(g, draw) {
    var x0 = Math.min(0, Math.floor(g.xmin)), x1 = Math.max(0, Math.ceil(g.xmax)), y0 = Math.min(0, Math.floor(g.ymin)), y1 = Math.max(0, Math.ceil(g.ymax));
    var sy = y1 - y0 <= 16 ? 1 : y1 - y0 <= 32 ? 2 : 5; y0 = Math.floor(y0 / sy); y1 = Math.ceil(y1 / sy);
    var sx = x1 - x0 <= 16 ? 1 : 2;
    var C = 22, mx = 22, my = 18, W = (x1 - x0) * C + mx * 2, H = (y1 - y0) * C + my * 2;
    var X = function (x) { return mx + (x - x0) * C; }, Y = function (y) { return my + (y1 - y / sy) * C; };
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="dp-grid" direction="ltr" style="max-width:' + Math.round(W * 1.15) + 'px" role="img" aria-label="Система координат">', k;
    for (k = x0; k <= x1; k++) s += '<path d="M' + X(k) + ' ' + my + ' V' + (H - my) + '" class="gl"/>' + (k && k % sx === 0 ? '<text x="' + X(k) + '" y="' + (Y(0) + 12) + '" class="gt" text-anchor="middle">' + num(k) + '</text>' : '');
    for (k = y0; k <= y1; k++) s += '<path d="M' + mx + ' ' + Y(k * sy) + ' H' + (W - mx) + '" class="gl"/>' + (k && k < y1 ? '<text x="' + (X(0) - 4) + '" y="' + (Y(k * sy) + 3.5) + '" class="gt" text-anchor="end">' + num(k * sy) + '</text>' : '');
    s += '<path d="M' + mx + ' ' + Y(0) + ' H' + (W - mx) + ' M' + X(0) + ' ' + my + ' V' + (H - my) + '" class="ga"/><text x="' + (W - mx + 5) + '" y="' + (Y(0) + 4) + '" class="gt">x</text><text x="' + X(0) + '" y="' + (my - 5) + '" class="gt" text-anchor="middle">y</text>';
    var cols = ['#3f8fc4', '#c0552b', '#2e8b57', '#8a4fbf', '#c9972f', '#555'];
    (draw || []).forEach(function (src, j) {
      var f = fx(src); if (!f) return;
      var d = '', on = false;
      for (var x = x0; x <= x1 + 1e-9; x += 0.05) {
        var y = f(x), ok = isFinite(y) && y / sy >= y0 - 0.02 && y / sy <= y1 + 0.02;
        if (ok) { d += (on ? ' L' : ' M') + X(x).toFixed(1) + ' ' + Y(y).toFixed(1); on = true; } else on = false;
      }
      s += '<path d="' + d + '" class="gc" style="stroke:' + cols[j % cols.length] + '"/>';
    });
    return s + '</svg>';
  }
  // "שרטטו את y = x² + 1" -> ["x^2+1"]: כשהדגם לא מילא key, לוקחים את הפונקציות מתוך ההוראה
  function fnsInText(t) {
    var out = [], m, re = /y\s*=\s*([−\-+x0-9²³^*·().\s]{1,30})/g;
    while ((m = re.exec(String(t || '')))) { var f = m[1].replace(/[\s.]+$/, '').trim(); if (/x/.test(f) && fx(f)) out.push(f.replace(/\s+/g, '')); }
    return out;
  }
  var HEL = 'абвгдежзиклмнопрстуфхц';
  function dafTblHtml(b, full) {
    var f = fx(b.fn);
    return '<table class="dp-tbl fill" dir="ltr"><tr><th>x</th>' + b.xs.map(function (x) { return '<td>' + fxNum(x) + '</td>'; }).join('') + '</tr><tr><th>y</th>' + b.xs.map(function (x, j) {
      return '<td>' + (full || j < b.given ? (j < b.given && !full ? '<b>' : '') + fxNum(f(x)) + (j < b.given && !full ? '</b>' : '') : '') + '</td>';
    }).join('') + '</tr></table>';
  }
  // בלוקים -> רשימת פריטים לדף: טבלה ואחריה גרף באותה פונקציה נכנסים לאותה תיבה, עם מספר אחד
  function dafItems(doc) {
    var items = [], n = 0, bs = doc.blocks || [];
    for (var i = 0; i < bs.length; i++) {
      var b = bs[i];
      if (b.type === 'table' && !fx(b.fn)) continue;
      if (b.type === 'table') {
        var g = bs[i + 1] && bs[i + 1].type === 'graph' ? bs[++i] : null;
        if (g && !g.key.length && !g.fns.length) g = Object.assign({}, g, { key: fnsInText(g.text).length ? fnsInText(g.text) : [b.fn] });
        items.push({ k: 'table', b: b, g: g, n: ++n }); continue;
      }
      if (b.type === 'graph') {
        var key = b.key.length ? b.key : b.fns.length ? [] : fnsInText(b.text);
        items.push({ k: 'graph', b: b, key: key, n: (key.length || !b.fns.length) ? ++n : 0 }); continue;
      }
      if (b.type === 'task' || b.type === 'fill' || b.type === 'lines') { items.push({ k: b.type, b: b, n: ++n }); continue; }
      items.push({ k: b.type, b: b });
    }
    // כמה גרפים לשרטוט ברצף -> רשת של שניים בשורה
    return items;
  }
  function dafQ(it, inner) { return '<section class="dp-q dp-xq">' + (it.n ? '<div class="dp-qh"><span class="dp-n">' + it.n + '</span>' + (it.b.text ? '<span class="dp-xt">' + tx(it.b.text) + '</span>' : '') + '</div>' : it.b.text ? '<p class="dp-xt">' + tx(it.b.text) + '</p>' : '') + inner + '</section>'; }
  function dafPaperHtml(doc, o) {
    var items = dafItems(doc), nq = items.filter(function (x) { return x.n; }).length, h = '<article class="dp-paper dp-xpaper st-' + o.style + (o.font ? ' big' : '') + '"' + (o.edit ? ' contenteditable="true" spellcheck="false"' : '') + '>';
    h += '<header class="dp-ph"><div class="dp-pt"><span class="dp-kind">Рабочий лист · Математика' + (doc.grade ? ' · Класс ' + esc(ruGrade(doc.grade)) : '') + '</span><h2>' + tx(doc.title) + '</h2>' + (o.title ? '<p class="dp-sub">' + esc(o.title) + '</p>' : '') +
      '<p class="dp-name">Имя: <span class="sb w"></span> Дата: <span class="sb"></span></p></div></header>';
    h += '<div class="dp-strip">' + (doc.minutes && o.time ? '<span>⏱ ≈' + doc.minutes + ' мин</span>' : '') + '<span>' + nq + ' зад.</span>' + (o.stars ? '<span class="dp-stars" aria-label="по звезде за каждое задание">' + items.filter(function (x) { return x.n; }).map(function () { return '☆'; }).join('') + '</span><span class="dp-strip-n">Раскрашивай звезду после каждого задания</span>' : '') + '</div>';
    if (doc.intro) h += '<p class="dp-xintro">' + tx(doc.intro) + '</p>';
    for (var i = 0; i < items.length; i++) {
      var it = items[i], b = it.b;
      if (it.k === 'part') h += '<h3 class="dp-xpart">' + tx(b.text || '') + '</h3>';
      else if (it.k === 'explain') h += '<div class="dp-xexp">' + (b.text ? '<p>' + tx(b.text) + '</p>' : '') + (b.math ? mline(b.math) : '') + '</div>';
      else if (it.k === 'note') h += '<div class="dp-xnote"><span aria-hidden="true">⚠️</span><div>' + (b.text ? '<p>' + tx(b.text) + '</p>' : '') + (b.math ? mline(b.math) : '') + '</div></div>';
      else if (it.k === 'task') h += dafQ(it, '<ol class="dp-xitems">' + b.items.map(function (x, j) {
        return '<li><span class="dp-xl">' + HEL[j % HEL.length] + '.</span><span class="dp-xiq">' + tx(x.q.replace(/_{3,}/g, '﹍')).replace(/﹍/g, '<span class="sb"></span>') + (b.n ? '' : (/_{3,}/.test(x.q) ? '' : ' <span class="sb w"></span>')) + '</span>' + (b.n ? '<div class="dp-xlines" style="height:' + b.n * 8.5 + 'mm"></div>' : '') + '</li>';
      }).join('') + '</ol>');
      else if (it.k === 'fill') h += dafQ(it, '<ol class="dp-xitems">' + b.items.map(function (x, j) {
        return '<li><span class="dp-xl">' + HEL[j % HEL.length] + '.</span><span class="dp-xiq">' + tx(x.q.replace(/_{2,}/g, '﹍')).replace(/﹍/g, '<span class="sb"></span>') + (/_{2,}/.test(x.q) ? '' : ' <span class="sb w"></span>') + '</span></li>';
      }).join('') + '</ol>');
      else if (it.k === 'lines') h += dafQ(it, '<div class="dp-xlines" style="height:' + b.n * 8.5 + 'mm"></div>');
      else if (it.k === 'table') h += dafQ(it, (it.g && it.g.text ? '<p class="dp-eg">' + tx(it.g.text) + '</p>' : '') + '<div class="dp-tw">' + dafTblHtml(b, false) + (it.g ? axesSvg(it.g, it.g.fns) : '') + '</div>');
      else if (it.k === 'graph') {
        // גרפים לשרטוט ברצף: שניים בשורה
        var run = [it]; while (items[i + 1] && items[i + 1].k === 'graph' && items[i + 1].n && it.n) run.push(items[++i]);
        if (run.length > 1) h += '<div class="dp-xgrid">' + run.map(function (r) { return dafQ(r, axesSvg(r.b, r.b.fns)); }).join('') + '</div>';
        else h += dafQ(it, axesSvg(b, b.fns));
      }
    }
    if (o.feel) h += '<section class="dp-feel"><b>Как мне работалось с листом?</b><span>😀 Всё понятно</span><span>🙂 Понятно почти всё</span><span>🤔 Нужно ещё объяснение</span><span class="dp-feel-q">Что мне ещё непонятно: <span class="sb w"></span></span></section>';
    h += '<footer class="dp-pf">Ошибка – это часть учёбы. Идём дальше 💪 &nbsp;·&nbsp; Лист из «Инструментов Гилада Рахамима», бесплатно: <bdi dir="ltr">hakelim.com/limudim/dapim</bdi></footer></article>';
    if (o.key) {
      h += '<article class="dp-paper dp-keyp dp-xpaper st-' + o.style + '"' + (o.edit ? ' contenteditable="true" spellcheck="false"' : '') + '><header class="dp-ph"><div class="dp-pt"><span class="dp-kind">Лист ответов для учителя</span><h2>' + tx(doc.title) + '</h2></div></header><ol class="dp-key dp-xkey">';
      items.forEach(function (it) {
        if (!it.n) return;
        var b = it.b, a = '';
        if (it.k === 'task' || it.k === 'fill') a = b.items.map(function (x, j) { return '<span class="dp-xka"><b>' + HEL[j % HEL.length] + '.</b> ' + (x.a ? tx(x.a) : '—') + '</span>'; }).join('');
        else if (it.k === 'table') a = dafTblHtml(b, true) + (it.g && it.g.key.length ? axesSvg(it.g, it.g.fns.concat(it.g.key)) : '');
        else if (it.k === 'graph') a = (it.key.length ? '<span class="dp-xka">' + it.key.map(function (f) { return '<bdi dir="ltr">' + fnShow(f) + '</bdi>'; }).join(' , ') + '</span>' : '') + axesSvg(b, b.fns.concat(it.key));
        else a = '<span class="dp-xka">открытый ответ</span>';
        h += '<li class="dp-xk' + (it.k === 'graph' || it.k === 'table' ? ' g' : '') + '"><b>' + it.n + '.</b> ' + a + '</li>';
      });
      h += '</ol></article>';
    }
    return h;
  }

  // =====================================================================
  //  הדף המודפס
  // =====================================================================
  var qrJobs = [];
  function qrSpot(url, size) { qrJobs.push([url, size]); return '<span class="dp-qr" data-qr="' + (qrJobs.length - 1) + '"></span>'; }
  function runQr(root) {
    if (!window.QRCode) return;
    root.querySelectorAll('[data-qr]').forEach(function (el) {
      var j = qrJobs[+el.dataset.qr]; if (!j || el.firstChild) return;
      try { new window.QRCode(el, { text: j[0], width: j[1], height: j[1], correctLevel: window.QRCode.CorrectLevel.L }); } catch (e) {}
    });
  }
  function learnHtml(it) {
    return '<section class="dp-learn' + (it.k === 'recap' ? ' recap' : '') + '"><h3>' + it.title + '</h3>' + it.steps.map(function (s) {
      return '<div class="dp-ls"><div class="dp-lm" dir="ltr">' + s.m + '</div>' + (it.k === 'recap' ? '' : '<p>' + s.t + '</p>') + '</div>';
    }).join('') + '</section>';
  }
  function qHead(it, o) {
    return '<div class="dp-qh"><span class="dp-n">' + (it.bonus ? '⭐' : it.n) + '</span>' +
      (it.bonus ? '<span class="dp-tag">Для самых быстрых: задача со звёздочкой</span>' : it.own ? '<span class="dp-tag">✍️ Вопрос от учителя</span>' : it.rev ? '<span class="dp-tag">🔁 Помнишь? ' + it.rev.name + '</span>' : (it.tp ? '<span class="dp-tag">' + it.tp.em + ' ' + it.tp.name + '</span>' : '') + (it.guided ? '<span class="dp-tag">Пример с подсказками по шагам</span>' : '')) +
      (o.time && it.min ? '<span class="dp-min">⏱ ≈' + it.min + ' мин</span>' : '') + '</div>';
  }
  function exPrint(it, o) {
    var p = it.p, h = '<section class="dp-q' + (it.rev ? ' rev' : '') + (it.bonus ? ' bonus' : '') + '">' + qHead(it, o) + '<div class="dp-ex" dir="ltr">' + p.ex + '</div>';
    var rest = p.steps;
    if (p.table) {
      var tb = p.table, f = function (x) { return tb.a * x * x + tb.b * x + tb.c; };
      h += '<div class="dp-tw">' + tblHtml(tb.xs, tb.xs.map(function (x, j) { return it.guided && j === 0 ? '<b>' + num(f(x)) + '</b>' : ''; }), 'fill') + gridSvg(tb) + '</div>';
      if (it.guided) h += '<p class="dp-eg">Образец: ' + p.steps[0].hint + '</p>';
      rest = p.steps.filter(function (s) { return s.tbl === undefined; });
    }
    if (it.guided || p.table) {
      h += '<ol class="dp-steps">' + rest.map(function (s) {
        return '<li><span class="sh" dir="ltr">' + s.show.replace(/<\/?mark>/g, '') + '</span><span class="sq">' + s.q + '</span>' +
          (s.opts ? '<span class="so">' + s.opts.map(function (x) { return '◯ ' + x; }).join(' &nbsp; ') + '</span>' : '<span class="sb"></span>') + '</li>';
      }).join('') + '</ol>';
    } else if (it.mc) {
      h += '<div class="dp-mc">' + p.steps[0].opts.map(function (x) { return '<span>◯ ' + x + '</span>'; }).join('') + '</div>';
    } else {
      h += '<div class="dp-work' + (o.grid ? ' grid' : '') + '" style="height:' + (it.own ? Math.min(60, 12 + it.min * 5) : Math.min(40, 10 + p.steps.length * 5)) + 'mm"></div><div class="dp-ans">Ответ: <span class="sb"></span></div>';
    }
    return h + '</section>';
  }
  function keyLine(it) {
    var p = it.p, a;
    if (p.table) a = 'y: ' + p.steps.filter(function (s) { return s.tbl !== undefined; }).map(fmtAns).join(' , ') + ' &nbsp;|&nbsp; ' + p.steps.filter(function (s) { return s.tbl === undefined; }).map(fmtAns).join(' · ');
    else if (it.guided) a = p.steps.map(function (s) { return fmtAns(s); }).join(' · ') + (p.fin ? ' &nbsp;⟵&nbsp; ' + p.fin : '');
    else a = p.fin || fmtAns(p.steps[p.steps.length - 1]);
    return '<li><b>' + (it.bonus ? '⭐' : it.n) + '.</b> <span dir="ltr">' + a + '</span></li>';
  }
  function paperHtml(sh, o) {
    qrJobs = [];
    var cfg = sh.cfg, t = sh.t, exs = sh.items.filter(function (x) { return x.k === 'ex'; }), revsIn = exs.filter(function (x) { return x.rev; });
    var h = '<article class="dp-paper st-' + o.style + (o.font ? ' big' : '') + '">';
    h += '<header class="dp-ph"><div class="dp-pt"><span class="dp-kind">' + KIND[cfg.k] + (sh.only ? '' : ' · Математика') + (o.grade ? ' · Класс ' + o.grade : '') + '</span><h2>' + sh.em + ' ' + (sh.only ? sh.name : t.name) + '</h2>' + (sh.ts.length > 1 ? '<p class="dp-sub"><b>Комбинированный лист</b>, вместе с темами: ' + sh.ts.slice(1).map(function (x) { return x.name; }).join(' · ') + '</p>' : '') + (o.title ? '<p class="dp-sub">' + esc(o.title) + '</p>' : '') +
      '<p class="dp-name">Имя: <span class="sb w"></span> Дата: <span class="sb"></span></p></div>' +
      (o.qr && (o.short || linkOf(cfg)).length < 700 ? '<div class="dp-qrw">' + qrSpot(o.short || linkOf(cfg), 84) + '<small>Цифровой лист:<br>подсказки, проверка и калькулятор</small></div>' : '') + '</header>';
    h += '<div class="dp-strip"><span>⏱ ≈' + sh.total + ' мин</span><span>' + sh.nq + ' вопр.</span>' + (o.stars ? '<span class="dp-stars" aria-label="по звезде за каждый вопрос">' + exs.map(function () { return '☆'; }).join('') + '</span><span class="dp-strip-n">Раскрашивай звезду после каждого вопроса</span>' : '') + '</div>';
    sh.items.forEach(function (it) { h += it.k === 'ex' ? exPrint(it, o) : learnHtml(it); });
    if (o.bonus && sh.bonus) h += exPrint(sh.bonus, o);
    h += '<div class="dp-endw">';
    if (cfg.a > 0 && revsIn.length) {
      h += '<section class="dp-hints"><h3>💡 Не получается вопрос «Помнишь?» – загляни в подсказку или отсканируй код и посмотри короткий урок</h3><div class="dp-hl">' + revsIn.map(function (it) {
        return '<div class="dp-hi">' + qrSpot(lessonUrl(it.rev), 60) + '<p><b>Вопрос ' + it.n + '</b><span class="flip">' + it.p.steps[0].hint + '</span></p></div>';
      }).join('') + '</div></section>';
    }
    if (o.feel) h += '<section class="dp-feel"><b>Как мне работалось с листом?</b><span>😀 Всё понятно</span><span>🙂 Понятно почти всё</span><span>🤔 Нужно ещё объяснение</span><span class="dp-feel-q">Что мне ещё непонятно: <span class="sb w"></span></span></section>';
    h += '<footer class="dp-pf">Ошибка – это часть учёбы. Идём дальше 💪 &nbsp;·&nbsp; Лист из «Инструментов Гилада Рахамима», бесплатно: <bdi dir="ltr">hakelim.com/limudim/dapim</bdi></footer></div></article>';
    if (o.key) {
      h += '<article class="dp-paper dp-keyp st-' + o.style + '"><header class="dp-ph"><div class="dp-pt"><span class="dp-kind">Лист ответов для учителя</span><h2>' + sh.em + ' ' + sh.name + '</h2><p class="dp-sub">' + KIND[cfg.k] + ' · ≈' + sh.total + ' мин · уровень ' + ['', 'базовый', 'обычный', 'повышенный'][cfg.lv] + (o.title ? ' · ' + esc(o.title) : '') + '</p></div></header><ol class="dp-key">' +
        exs.concat(o.bonus && sh.bonus ? [sh.bonus] : []).map(keyLine).join('') + '</ol><p class="dp-keyn">В примере с подсказками ответы идут по порядку шагов, а после стрелки – окончательный ответ.</p></article>';
    }
    return h;
  }

  // =====================================================================
  //  המסך של המורה
  // =====================================================================
  var CKEY = 'limudim-dapim-cfg';
  function initBuilder() {
    var shortT = 0, st = load(CKEY, {}), cur = null, kind = st.k === 'z' ? 'z' : 'h', seed = st.s || R(1000, 99999);
    var gs = $('dp-grade');
    gs.innerHTML = Object.keys(GRN).map(function (g) { return '<option value="' + g + '">Класс ' + GRN[g] + '</option>'; }).join('');
    gs.value = st.g || 9; $('dp-units').value = st.u || 4;
    ['min', 'lv', 'help', 'style', 'font'].forEach(function (k) { if (st[k] !== undefined) $('dp-' + k).value = st[k]; });
    if (st.title) $('dp-title').value = st.title;
    ['time', 'stars', 'bonus', 'feel', 'grid', 'qr'].forEach(function (k) { if (st['o' + k] === false) $('dp-o-' + k).checked = false; });
    if (st.key === false) $('dp-key').checked = false;
    function opt(t) { return '<option value="' + t.id + '">' + t.name + '</option>'; }
    // שלוש קבוצות לכל כיתה: השנה, שנה שעברה (לחזרה) ושנה הבאה (לתלמידים חזקים). "כל הנושאים" פותח את כל השאר
    function groups(g, u) {
      var now = T.filter(function (t) { return fits(t, g, u); });
      var prev = g > 2 ? T.filter(function (t) { return now.indexOf(t) < 0 && fits(t, g - 1, u); }) : [];
      var next = g < 12 ? T.filter(function (t) { return now.indexOf(t) < 0 && prev.indexOf(t) < 0 && fits(t, g + 1, g === 9 ? 4 : u); }) : []; // אחרי ט׳: הנושאים של י׳ ברמת 4 יח״ל, אליה מכוונת פריסת ט׳ הרגילה
      var near = now.concat(prev, next);
      return { now: now, prev: prev, next: next, near: near, rest: T.filter(function (t) { return near.indexOf(t) < 0; }) };
    }
    function fillTopics(keep) {
      var g = +gs.value, u = +$('dp-units').value; $('dp-units-w').hidden = g < 10;
      var G = groups(g, u), sel = $('dp-topic'), was = keep || sel.value, all = $('dp-all');
      if (keep && byId[keep] && G.near.indexOf(byId[keep]) < 0) all.checked = true; // דף שמור או קישור בנושא רחוק: לא מאבדים אותו
      var nowL = 'Темы: класс ' + GRN[g] + (g >= 10 ? ', ' + u + ' ед.' : '');
      sel.innerHTML = (G.now.length ? '<optgroup label="' + nowL + '">' + G.now.map(opt).join('') + '</optgroup>' : '') +
        (G.prev.length ? '<optgroup label="Класс ' + GRN[g - 1] + ', для повторения">' + G.prev.map(opt).join('') + '</optgroup>' : '') +
        (G.next.length ? '<optgroup label="Класс ' + GRN[g + 1] + ', для продвинутых">' + G.next.map(opt).join('') + '</optgroup>' : '') +
        (all.checked && G.rest.length ? '<optgroup label="Все остальные темы">' + G.rest.map(opt).join('') + '</optgroup>' : '');
      var shown = all.checked ? T : G.near;
      if (was && byId[was] && shown.indexOf(byId[was]) > -1 && (keep || all.checked || G.near.indexOf(byId[was]) > -1)) sel.value = was; else sel.value = (G.now[G.now.length - 1] || G.near[0] || T[0]).id;
      $('dp-topic-note').textContent = all.checked ? 'Показаны все темы (' + T.length + '): сначала за класс ' + GRN[g] + ', затем на год раньше и на год позже, а после них все остальные.' :
        'Показаны темы: класс ' + GRN[g] + ', по плану преподавания Министерства просвещения, а рядом – темы на год раньше (для повторения) и на год позже (для продвинутых). Нужна другая тема? Отметьте «Показать все темы».';
      offShow();
    }
    // מתחת לבחירת הנושא: מה כתוב עליו בפריסת משרד החינוך
    function offShow() {
      var n = $('dp-topic-off'), w = $('dp-topic-note');
      if (!n && w) { n = document.createElement('p'); n.id = 'dp-topic-off'; n.className = w.className; n.style.marginTop = '.25rem'; w.parentNode.insertBefore(n, w.nextSibling); }
      if (n) { var s = offNote($('dp-topic').value); n.textContent = s ? '📘 ' + s : ''; n.hidden = !s; }
    }
    function fillRevs(keep, keepX) {
      var g = +gs.value, tid = $('dp-topic').value, pre = PRE[tid] || [];
      var G = groups(g, +$('dp-units').value), allOn = $('dp-all').checked;
      var pool = T.filter(function (t) { return t.id !== tid && (allOn || G.near.indexOf(t) > -1 || pre.indexOf(t.id) > -1 || (keep && keep.indexOf(t.id) > -1) || (keepX && keepX.indexOf(t.id) > -1)); });
      [1, 2].forEach(function (k, j) { var s = $('dp-x' + k), was = keepX ? keepX[j] : s.value; s.innerHTML = '<option value="">нет</option>' + pool.map(opt).join(''); s.value = was && was !== tid && byId[was] ? was : ''; });
      [1, 2, 3].forEach(function (k, j) {
        var s = $('dp-r' + k);
        s.innerHTML = '<option value="">нет</option>' + pool.map(opt).join('');
        s.value = keep && keep[j] !== undefined ? keep[j] : (pre[j] || '');
      });
    }
    // שאלות משלי
    var ownQ = (st.own || []).slice(0, OWN_MAX).map(function (x) { return { t: String(x.t || ''), a: String(x.a || ''), m: +x.m || 3, o: Array.isArray(x.o) ? x.o : [] }; });
    if (st.only) $('dp-only').checked = true;
    function drawOwn() {
      $('dp-own').innerHTML = ownQ.map(function (x, j) {
        return '<div class="dp-ownq" data-j="' + j + '"><label>Вопрос ' + (j + 1) + '<textarea rows="2" maxlength="300" data-f="t" placeholder="Например: объясните своими словами, что такое вершина параболы">' + esc(x.t) + '</textarea></label><div class="dp-row"><label>Ответ (необязательно)<input type="text" maxlength="80" data-f="a" value="' + esc(x.a) + '" placeholder="Число проверится само в цифровом листе"></label><label>Сколько минут<select data-f="m">' +
          [1, 2, 3, 5, 8, 10, 15].map(function (m) { return '<option value="' + m + '"' + (m === x.m ? ' selected' : '') + '>' + m + ' мин</option>'; }).join('') + '</select></label></div><label>Неверные варианты для выбора (необязательно) <small>Впишите их здесь, и вопрос станет тестовым. Разделяйте знаком |</small><input type="text" maxlength="250" data-f="o" dir="auto" value="' + esc((x.o || []).join(' | ')) + '" placeholder="Например: 2/5 | 2/6 | 1/6"></label><button class="linkish" type="button" data-del>Удалить вопрос ✕</button></div>';
      }).join('');
      $('dp-own-add').hidden = ownQ.length >= OWN_MAX;
      $('dp-own-n').textContent = ownQ.length ? ownQ.length + ' моих вопр.' + (ownQ.length >= OWN_MAX ? ' (максимум)' : '') : '';
    }
    $('dp-own').addEventListener('input', function (e) {
      var w = e.target.closest('[data-j]'), f = e.target.dataset.f; if (!w || !f) return;
      ownQ[+w.dataset.j][f] = f === 'm' ? +e.target.value : f === 'o' ? e.target.value.split('|').map(function (z) { return z.trim(); }).filter(Boolean).slice(0, 4) : e.target.value; render();
    });
    $('dp-own').addEventListener('click', function (e) { var b = e.target.closest('[data-del]'); if (!b) return; ownQ.splice(+b.closest('[data-j]').dataset.j, 1); drawOwn(); render(); });
    $('dp-own-add').addEventListener('click', function () { ownQ.push({ t: '', a: '', m: 3, o: [] }); drawOwn(); var ta = $('dp-own').querySelector('[data-j="' + (ownQ.length - 1) + '"] textarea'); if (ta) ta.focus(); used('own_add'); });
    // שורה "שאלה | נכונה | שגויה..." -> שאלה אמריקאית של דקה
    function lineQ(l) { var z = String(l).split('|').map(function (x) { return x.trim(); }).filter(Boolean); return z.length < 2 ? null : { t: z[0], a: z[1], m: 1, o: z.slice(2, 5) }; }
    function addMany(list, how) {
      var room = OWN_MAX - ownQ.length, got = list.filter(Boolean).slice(0, Math.max(0, room));
      ownQ = ownQ.concat(got); drawOwn(); render(); used(how, { n: got.length });
      return got.length;
    }
    // מכיתה משחקת: דף המורה שם את השאלות ב-localStorage ופותח /limudim/dapim/?from=kita
    if (new URLSearchParams(location.search).get('from') === 'kita') {
      var imp = load('dapim-import', null);
      try { localStorage.removeItem('dapim-import'); } catch (e) {}
      if (imp && imp.q && imp.q.length) {
        ownQ = []; addMany(imp.q.map(function (x) { return { t: String(x.t || '').slice(0, 300), a: String(x.a || '').slice(0, 80), m: 1, o: (x.o || []).slice(0, 4) }; }), 'import_kita');
        $('dp-only').checked = true; $('dp-help').value = '1'; setKind('z');
        if (imp.title) $('dp-title').value = String(imp.title).slice(0, 40);
        $('dp-imp').hidden = false; $('dp-imp').textContent = '✓ Загружено ' + ownQ.length + ' вопр. из «Игры для класса»' + (imp.title ? ' ("' + imp.title + '")' : '') + '. Лист внизу готов к печати вместе с листом ответов для учителя. Можно добавить примеры из генератора: снимите галочку «Только мои вопросы».';
        history.replaceState(null, '', location.pathname);
      }
    }
    // 5 שאלות מוצעות לבחירה, מכל נושא: תרגילים מהמחולל, ובנושאים שיש להם בנק בכיתה משחקת (assets/kita-bank.json) גם שאלות אמריקאיות משם
    var bank = null, sug = [], BANK_OF = {}; // assets/kita-bank.json קיים רק בעברית, לכן ברוסית ההצעות רק מהמחולל
    function plain(h) { // שבר -> 3/4 (או (x+1)/2), חזקה -> ^, ואז טקסט
      var d = document.createElement('div'); d.innerHTML = String(h || '').replace(/<br\s*\/?>/gi, ' · ');
      [].slice.call(d.querySelectorAll('.fr')).reverse().forEach(function (f) { /* מהפנימי החוצה */ var p = f.children, w = function (s) { s = s.trim(); return /^[−-]?[\w.]+$/.test(s) ? s : '(' + s + ')'; }; if (p.length === 2) f.textContent = w(p[0].textContent) + '/' + w(p[1].textContent); });
      d.querySelectorAll('sub').forEach(function (s) { var t = s.textContent.trim(); s.textContent = /^\d+$/.test(t) ? t.replace(/\d/g, function (c) { return '₀₁₂₃₄₅₆₇₈₉'[c]; }) : '_' + t; });
      d.querySelectorAll('sup').forEach(function (s) { var t = s.textContent.trim(), m = { '2': '²', '3': '³' }[t]; s.textContent = m || '^' + (/^\w+$/.test(t) ? t : '(' + t + ')'); });
      return d.textContent.replace(/ /g, ' ').replace(/\s+/g, ' ').replace(/^ · | · $/g, '').trim(); }
    function genQ(tp, lv) { // תרגיל מהמחולל -> שאלה משלי (טקסט פשוט, תשובה מלאה לדף המורה)
      var p = tp.gen(lv), last = p.steps && p.steps[p.steps.length - 1];
      var a = plain(p.fin) || (last ? plain(String(last.a)) : '');
      var t = plain(p.ex); if (!/[а-яё]{2}|[֐-׿]/i.test(t)) t = 'Реши: ' + t; // 'Реши' רק לתרגיל בלי מילים
      return { t: t.slice(0, 300), a: a.slice(0, 80), m: Math.min(20, cost(p, false)), o: [] };
    }
    function bankTopics() { // אותה רשימה כמו בבחירת הנושא: השנה, שנה לפני, שנה אחרי (או הכול)
      var g = +gs.value, G = groups(g, +$('dp-units').value), list = $('dp-all').checked ? G.near.concat(G.rest) : G.near, cur = $('dp-bank-t').value || $('dp-topic').value;
      $('dp-bank-t').innerHTML = list.map(opt).join('');
      $('dp-bank-t').value = list.indexOf(byId[cur]) > -1 ? cur : list[0].id;
    }
    function suggest() {
      var tp = byId[$('dp-bank-t').value]; if (!tp) return;
      var lv = +$('dp-bank-lv').value, have = ownQ.map(function (x) { return x.t; }), out = [], seen = {}, i;
      var bt = bank && BANK_OF[tp.id] && bank.topics.filter(function (x) { return x.id === BANK_OF[tp.id]; })[0];
      if (bt) {
        var pool = bt.q.map(lineQ).filter(function (x) { return x && have.indexOf(x.t) < 0; });
        for (i = pool.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp; }
        pool.slice(0, 2).forEach(function (x) { x.src = 'bank'; out.push(x); seen[x.t] = 1; });
      }
      for (i = 0; out.length < 5 && i < 40; i++) { var q = genQ(tp, lv); if (q.t && !seen[q.t] && have.indexOf(q.t) < 0) { seen[q.t] = 1; out.push(q); } }
      sug = out;
      $('dp-sug').innerHTML = '<legend class="sr-only">Предлагаемые вопросы по теме: ' + esc(tp.name) + '</legend>' + sug.map(function (x, k) {
        return '<label class="dp-sq"><input type="checkbox" data-k="' + k + '" checked><span><span class="q" dir="ltr">' + '<b>' + (k + 1) + '.</b> <bdi>' + mwx(esc(x.t)) + '</bdi>' +(x.src ? '<span class="tg">Тест</span>' : '') + '</span>' +
          (x.a ? '<span class="a" dir="ltr">Ответ: ' + mwx(esc(x.a)) +'</span>' : '') + '</span></label>';
      }).join('');
      $('dp-bank-msg').textContent = 'Отмечены все 5 вопросов. Снимите галочки с неподходящих и нажмите «Добавить отмеченные в лист».';
    }
    $('dp-bank-open').addEventListener('click', function () {
      var b = this; b.disabled = true;
      function show() { $('dp-bank').hidden = false; b.hidden = true; bankTopics(); suggest(); $('dp-bank-t').focus(); used('suggest_open'); }
      fetch('/assets/kita-bank.json').then(function (r) { if (!r.ok) throw new Error('bank'); return r.json(); }).then(function (j) { bank = j; show(); }).catch(show); // בלי הבנק עדיין יש תרגילים מהמחולל
    });
    $('dp-bank-t').addEventListener('change', suggest);
    $('dp-bank-lv').addEventListener('change', suggest);
    $('dp-bank-more').addEventListener('click', function () { suggest(); used('suggest_more'); });
    $('dp-bank-allq').addEventListener('click', function () { var bx = $('dp-sug').querySelectorAll('input'), on = [].some.call(bx, function (x) { return !x.checked; }); bx.forEach(function (x) { x.checked = on; }); this.textContent = on ? 'Снять все галочки' : 'Отметить все'; });
    $('dp-bank-go').addEventListener('click', function () {
      var pick = [].filter.call($('dp-sug').querySelectorAll('input'), function (x) { return x.checked; }).map(function (x) { var s = sug[+x.dataset.k]; return { t: s.t, a: s.a, m: s.m, o: s.o || [] }; });
      if (!pick.length) { $('dp-bank-msg').textContent = 'Не отмечен ни один вопрос. Отметьте хотя бы один.'; return; }
      var n = addMany(pick, 'suggest_add'), tp = byId[$('dp-bank-t').value];
      if (!n) { $('dp-bank-msg').textContent = 'Нет места для новых вопросов (максимум ' + OWN_MAX + '). Уберите несколько и попробуйте снова.'; return; }
      suggest();
      $('dp-bank-msg').textContent = '✓ Добавлено ' + n + ' вопр. по теме: ' + tp.name + '. Они в конце листа, ответы – в листе учителя, а изменить их можно выше. Ниже – ещё 5 новых предложений.';
    });
    $('dp-only').addEventListener('change', render);

    // ---------------------------------------------------------------------
    //  "ספרו במילים שלכם": תיאור חופשי (כתוב או מוקלט) -> 3 דפים לבחירה. הכול בדפדפן, בלי שרת
    // ---------------------------------------------------------------------
    var SYN = { peulot: ['сдвиг', 'перенос график', 'отраж', 'растяжен', 'модул', 'преобразования функций'], regresia: ['регресси', 'корреляц', 'диаграмма рассеяния', 'линия регрессии'],
      'trig-yechida': ['единичная окружность', 'тригонометрические тождества', 'тригонометрические уравнения', 'тригонометрические функции'], thales: ['фалес', 'теорема фалеса', 'биссектрис'],
      'chatchei-charut': ['эллипс', 'гипербол', 'конические сечения', 'фокус', 'директрис'], bernoulli: ['бернулли', 'формула бернулли', 'биномиальное распределение'], 'tichnun-lineari': ['линейное программирование', 'задачи линейного программирования', 'максимальная прибыль'],
      'i-shivyon-ribui': ['квадратное неравенство', 'квадратные неравенства'],
      'hashvaat-shvarim': ['сравнение дробей', 'сокращени', 'приведение дроб', 'большая дробь', 'сокращение дробей'], shchiut: ['частот', 'относительная частота', 'мода', 'таблица частот'],
      grafim: ['чтение графиков', 'чтение графика', 'введение в функции', 'таблица значений', 'возрастание и убывание'], hafifa: ['равенств треугольников', 'признаки равенства треугольников', 'равные треугольники', 'равнобедрен', 'равнобедренный треугольник'],
      'gorem-meshutaf': ['общий множитель', 'вынесение общего множителя', 'разложение на множители'],
      mechuvanim: ['числа со знаком', 'со знаками', 'отрицательные числа', 'отрицательн', 'противоположное число', 'модуль числа'], zaviot: ['углы', 'угол', 'смежн', 'вертикальн', 'накрест лежащ', 'соответственн', 'сумма углов'],
      bituyim: ['алгебраические выражения', 'алгебраическое выражение', 'подстановк', 'подставить', 'переменн'], tzirim: ['система координат', 'координат', 'точки на плоскости', 'координаты точки', 'четверт'], 'kefel-mekutzar': ['сокращённое умножение', 'формулы сокращенного умножения', 'квадрат суммы', 'умножение многочленов'],
      'i-shivyon': ['неравенство', 'неравенства', 'неравенств', 'решение неравенств'], mechanim: ['уравнения с дробями', 'уравнение с дробями', 'знаменател', 'алгебраические дроби', 'дробные уравнения', 'область допустимых значений'],
      gufim: ['объём', 'параллелепипед', 'призм', 'цилиндр', 'конус', 'тела вращения и многогранники', 'площадь поверхности', 'куб'], merubaim: ['четырёхугольник', 'параллелограмм', 'ромб', 'четырехугольник', 'трапеци', 'дельтоид', 'квадрат'],
      igul: ['длина окружности', 'площадь круга', 'круг', 'число пи', 'радиус', 'диаметр'], meunach: ['в столбик', 'сложение в столбик', 'вычитание в столбик', 'умножение в столбик', 'заём из разряда', 'перевод разрядов'],
      kefel: ['таблица умножения', 'таблицу умножения', 'умножени'], hiluk: ['деление в столбик', 'делени'], seder: ['порядок действий'], shetach: ['площадь', 'периметр'], asroni: ['десятичн'],
      shvarim: ['сложение дробей', 'вычитание дробей', 'дроби', 'дробь', 'общий знаменатель'], 'kefel-shvarim': ['умножение дробей', 'деление дробей'], memutza: ['средн'], achuzim: ['процент', 'скидк'],
      yachas: ['отношени', 'пропорци'], histabrut: ['вероятност', 'кубик', 'монет'], pilug: ['скобк', 'подобные слагаем', 'распределительн', 'раскрытие скобок'], mishvaa: ['уравнение с неизвестным', 'уравнения', 'уравнени', 'неизвестн'],
      chezkot: ['степень', 'степени'], kav: ['линейная функция', 'угловой коэффициент', 'прямая', 'график'], pitagoras: ['пифагор', 'пифагор'], maarechet: ['система уравнений', 'два неизвестных', 'систем'],
      trinom: ['трёхчлен', 'разложить на множители', 'разложени'], shorashim: ['формула корней', 'квадратное уравнение', 'квадратн'], 'parabola-tavla': ['парабол', 'таблица значений'], parabola: ['парабол', 'квадратичная функция', 'вершин'],
      sidra: ['арифметическая прогрессия', 'последовательност'], handasit: ['геометрическая прогрессия'], merchak: ['расстояние между точками', 'середина отрезка'], trigo: ['тригонометри', 'тригонометр', 'синус', 'косинус', 'тангенс'],
      gdila: ['рост', 'убывани', 'сложные проценты'], stiya: ['медиан', 'мода', 'стандартное отклонение', 'статистик'], normalit: ['нормальн', 'распределени'], nigzeret: ['производная', 'производные', 'дифференцирован'], mashik: ['касательн'],
      kitzon: ['экстремум', 'максимум', 'минимум', 'исследование функции'], integral: ['интеграл'], maagal: ['уравнение окружности', 'окружност'], sinusim: ['теорема синусов', 'теорема косинусов'], tnua: ['задачи на движение', 'движени', 'работу и производительность'],
      merchav: ['тригонометрия в пространстве', 'параллелепипед'], rationalit: ['рациональн', 'асимптот'], 'shoresh-f': ['функция корня'], etz: ['условная вероятность', 'дерево вероятност'], 'trig-nigzeret': ['производная синуса'],
      vektor: ['вектор'], merukav: ['комплексн'], logaritm: ['логарифм', 'лог', 'показательн'], 'exp-ln': ['ln', 'e в степени'], piramida: ['пирамид'], dimyon: ['подоби', 'подобные треугольники'],
      'zaviot-maagal': ['углы в окружности', 'вписанный угол', 'центральный угол'], parametr: ['параметр'], induktzia: ['индукци'], 'nefach-sivuv': ['объём тела вращения', 'тело вращения'] };
    var HEB_NUM = { 'десять': 10, 'десяти': 10, 'пятнадцать': 15, 'пятнадцати': 15, 'четверть часа': 15, 'двадцать': 20, 'двадцати': 20, 'полчаса': 30, 'тридцать': 30, 'тридцати': 30, 'сорок': 45, 'сорока': 45, 'сорок пять': 45, 'сорока пяти': 45, 'полтора часа': 90, 'на час': 60, 'на один час': 60, 'шестьдесят': 60, 'шестидесяти': 60, 'девяносто': 90 };
    // כיתה במילים: "в седьмом классе", "для пятого класса"
    var ORD = [['одиннадцат', 11], ['двенадцат', 12], ['втор', 2], ['трет', 3], ['четверт', 4], ['пят', 5], ['шест', 6], ['седьм', 7], ['восьм', 8], ['девят', 9], ['десят', 10]];
    var CARD = { 'три': 3, 'трех': 3, 'четыре': 4, 'четырех': 4, 'пять': 5, 'пяти': 5 };
    function low(t) { return String(t || '').toLowerCase().replace(/ё/g, 'е'); }
    function reEsc(w) { return w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
    function has(s, list) { // תחילת מילה ("отстающ" תופס "отстающих"); ביטוי שלם תופס גם הטיות ("линейная функция" / "линейную функцию")
      return list.some(function (w) {
        w = low(w).trim();
        var st = '(^|[\\s,.;:!?()«»"\\-])';
        if (new RegExp(st + reEsc(w)).test(s)) return true;
        var parts = w.split(/\s+/), stems = parts.map(function (p) { var x = p.replace(/(ыми|ими|ого|его|ому|ему|ая|яя|ое|ее|ые|ие|ый|ий|ой|ую|юю|ом|ем|ам|ям|ах|ях|ов|ев|ей|ами|ями|а|я|о|е|ы|и|у|ю|ь|й)$/, ''); return x.length >= 4 ? reEsc(x) + '[а-я]{0,3}' : reEsc(p); });
        return (parts.length > 1 || stems[0] !== reEsc(w)) && new RegExp(st + stems.join('\\s+') + '(?![а-я])').test(s);
      });
    }
    function aiParse(raw) {
      var orig = ' ' + String(raw || '').replace(/\s+/g, ' ') + ' ', s = low(orig), r = { said: [] }, m, i;
      // כיתה: "7 класс", "в 7-м классе", "класс 7", "7а", "9-Б", "в седьмом классе"
      if ((m = s.match(/(?:^|[^\d.,а-я])(1[0-2]|[2-9])(?:\s*-?\s*(?:й|м|го|ом|ый|ой|х|ми|ым|их))?\s*(?:-\s*(?:1[0-2]|[2-9])\s*)?(?:класс|кл(?![а-я]))/)) || (m = s.match(/(?:^|[^а-я])класс(?:а|е|у|ы|ов|ах|ам)?\s*[:№]?\s*(1[0-2]|[2-9])(?![\d.,]\d|\d)/))) r.g = +m[1];
      var sec = orig.match(/(?:^|[^\d.,А-Яа-яЁё])((1[0-2]|[2-9])(?:-?[а-гА-Г]|\s?[«"][а-гА-Г][»"]))(?![А-Яа-яЁё\d])/); // 7а, 9-Б, 8 «В»
      if (!r.g && sec) r.g = +sec[2];
      for (i = 0; !r.g && i < ORD.length; i++) if (new RegExp('(^|[^а-я])' + ORD[i][0] + '(ий|ый|ой|ого|ому|ом|ым|ые|ых|ьего|ьему|ьем|ий|ьи|ьих)[ -]*(класс|кл(?![а-я]))').test(s)) r.g = ORD[i][1];
      if (!r.g && has(s, ['старшие классы', 'старших классов', 'старшеклассник', 'багрут'])) r.g = 11;
      // יחידות: "4 единицы", "на 5 ед.", "3-х единиц", "пять единиц"
      if ((m = s.match(/(?:^|[^\d.,])([345])(?:\s*-?\s*х)?\s*(?:ед(?![а-я])|единиц|юнит)/)) || (m = s.match(/(?:^|[^а-я])(три|трех|четыре|четырех|пять|пяти)\s+(?:единиц|юнит)/)) || (m = s.match(/(?:^|[^а-я])(трех|четырех|пяти)\s?-?единичн/))) { r.u = CARD[m[1]] || +m[1]; if (!r.g) r.g = 11; }
      // זמן: "20 минут", "15 мин", "двадцать минут", "полчаса"
      var mins = Object.keys(HEB_NUM).sort(function (a, b) { return b.length - a.length; });
      if ((m = s.match(/(\d{1,3})\s*-?\s*(?:ти\s*)?(?:мин|минут)/))) r.m = +m[1];
      else if (has(s, ['двойной урок', 'сдвоенный урок', 'два часа', 'два урока'])) r.m = 90;
      else mins.some(function (k) { var tail = /час/.test(k) ? '(?![а-я])' : '(-?ти)?\\s+мин'; if (new RegExp('(^|[^а-я])' + k + tail).test(s)) { r.m = HEB_NUM[k]; return true; } });
      if (!r.m && has(s, ['целый урок', 'весь урок', 'один урок', 'на урок'])) r.m = 45;
      if (r.m) r.m = [10, 15, 20, 30, 45, 60, 90].reduce(function (a, b) { return Math.abs(b - r.m) < Math.abs(a - r.m) ? b : a; });
      // סוג, רמה, עזרה
      if (has(s, ['повторени', 'повторить', 'перед контрольной', 'перед экзаменом', 'перед проверочной', 'для повторения', 'тренировк', 'потренир', 'проверочн', 'закреплени'])) r.k = 'z';
      if (has(s, ['новый материал', 'новая тема', 'новую тему', 'новой темы', 'нового материала', 'начинающ', 'познаком', 'объяснить', 'впервые', 'знакомств'])) r.k = 'h';
      if (has(s, ['отстающ', 'затрудня', 'слабый', 'слабых', 'слабого', 'слабому', 'слабым', 'слабые', 'легк', 'полегче', 'попроще', 'базов', 'простые', 'простых', 'простой уровень', 'дислекс', 'трудности в обучении'])) r.lv = 1;
      if (has(s, ['повышенн', 'со звездочкой', 'сложн', 'посложнее', 'трудные', 'сильн', 'отличник', 'продвинут', 'одарен', 'углубленн'])) r.lv = 3;
      if (has(s, ['много помощи', 'с помощью по шагам', 'шаг за шагом', 'по шагам', 'отстающ', 'затрудня', 'подсказк', 'трудности в обучении', 'дислекс'])) r.a = 2;
      if (has(s, ['без помощи', 'без подсказок', 'проверочн', 'мини-контрольн', 'самостоятельн', 'независим', 'без объяснений'])) r.a = 0;
      // עיצוב
      if (has(s, ['цветн', 'веселый', 'веселое', 'разноцветн'])) r.style = 'tzivoni';
      if (has(s, ['экономия чернил', 'экономии чернил', 'экономн', 'черно-бел', 'простой для печати'])) r.style = 'lavan';
      if (has(s, ['пергамент'])) r.style = 'klaf';
      if (has(s, ['оливков', 'зелен'])) r.style = 'zayit';
      if (has(s, ['крупный шрифт', 'крупным шрифтом', 'крупн', 'доступн', 'зрени', 'слабовид'])) r.font = 1;
      if (has(s, ['тест', 'с выбором ответа', 'выбор из вариантов', 'отметить ответ'])) r.mc = 1;
      if (has(s, ['текстов', 'текстовые задачи', 'сюжетн'])) r.words = 1;
      // כותרת: "заголовок: ...", "название ...", "озаглавить ..." – באותיות המקוריות; אחרת "7а"
      if ((m = orig.match(/(?:[Зз]аголовок|[Нн]азвание|[Оо]заглавить|[Сс]верху написать|[Нн]аписать сверху)\s*[:\-–—]?\s*([^,.\n]{2,30})/))) r.title = m[1].replace(/^[«"\s]+|[»"\s]+$/g, '');
      else if (sec) r.title = sec[1];
      // נושאים: ניקוד לכל נושא לפי מילים נרדפות ומילים מהשם; ביטוי ארוך גובר על קצר
      // מילים כלליות מתוך שמות הנושאים שלא מזהות נושא (אותיות קטנות, ё=е)
      var SKIPW = {};
      ('функция функции функцией уравнение уравнения уравнениями уравнениях точки точками площадь площади графиком график исследование параметром таблица значений значения углы углах оси: ' +
        'четырехугольники отрезки отрезка отрезками одним первой между сложение вычитание умножение деление умножения формула формулы теорема теоремы чтение область определения приведение ' +
        'пересечения расстояние числа чисел треугольников треугольнике треугольника прямоугольном прямой неизвестным квадратного степени геометрические геометрическая арифметическая место места ' +
        'производная производной длина середина вершина корнем корней корни расширенный формулами действий одинаковые').split(' ').forEach(function (w) { SKIPW[w] = 1; });
      var sc = T.map(function (t) {
        var n = 0, list = (SYN[t.id] || []).slice();
        low(t.name).split(/[\s:,()]+/).forEach(function (w) { if (w.length >= 5 && !SKIPW[w]) list.push(w); });
        list.forEach(function (w) { if (has(s, [w])) n = Math.max(n, w.split(' ').length * 2 + w.length / 10); });
        return { t: t, n: n };
      }).filter(function (x) { return x.n > 0; });
      var G = groups(r.g || +gs.value, r.u || +$('dp-units').value);
      sc.forEach(function (x) { if (G.now.indexOf(x.t) > -1) x.n += 0.6; else if (G.near.indexOf(x.t) > -1) x.n += 0.3; });
      sc.sort(function (a, b) { return b.n - a.n; });
      r.ts = [];
      sc.forEach(function (x) { if (r.ts.length < 3 && x.n >= sc[0].n - 2.5 && !r.ts.some(function (y) { return (SYN[y.id] || []).join() === (SYN[x.t.id] || []).join(); })) r.ts.push(x.t); });
      // שני נושאי פרבולה תמיד נתפסים יחד: משאירים את המתאים לכיתה
      var pb = r.ts.filter(function (t) { return t.id.indexOf('parabola') === 0; });
      if (pb.length === 2) { var gg = r.g || +gs.value, drop = byId[gg >= 10 && G.now.indexOf(byId.parabola) > -1 ? 'parabola-tavla' : 'parabola']; r.ts.splice(r.ts.indexOf(drop), 1); }
      // לא נאמרה כיתה: לוקחים את הכיתה שבה לומדים את הנושא (אלא אם הנושא כבר מתאים לכיתה שבחרו למעלה)
      if (!r.g && r.ts.length && G.near.indexOf(r.ts[0]) < 0) r.gAuto = Math.max(2, grOf(r.ts[0])[0]);
      if (r.gAuto >= 10 && !r.u) { var uu = [4, 5, 3].filter(function (k) { return fits(r.ts[0], r.gAuto, k); })[0]; if (uu) r.u = uu; }
      return r;
    }
    function aiCfgs(r) {
      var g = r.g || r.gAuto || +gs.value, u = r.u || +$('dp-units').value, G = groups(g, u), base;
      var ts = r.ts.length ? r.ts : [G.now[G.now.length - 1] || G.near[0]];
      base = { g: g, u: u, t: ts[0].id, x: ts.slice(1).map(function (t) { return t.id; }), k: r.k || 'h', m: r.m || 30, lv: r.lv || 2, a: r.a === undefined ? 1 : r.a, style: r.style, font: r.font, title: r.title, mc: r.mc };
      var easy = Object.assign({}, base, { lv: Math.max(1, base.lv - 1), a: 2, name: '🤝 Больше помощи', why: 'Для учеников, которым трудно: каждый пример разбит на маленькие шаги, уровень полегче.' });
      var hard = Object.assign({}, base, { lv: Math.min(3, base.lv + 1), a: base.a === 2 ? 1 : 0, name: '🚀 Больше вызова', why: 'Для сильного класса или проверочной: меньше помощи и примеры посложнее.' });
      if (base.x.length === 0) { // דף משולב עם נושא קרוב, לחזרה
        var near = (PRE[base.t] || []).filter(function (id) { return byId[id] && G.near.indexOf(byId[id]) > -1; })[0] || (PRE[base.t] || [])[0];
        if (near && base.lv >= 2) hard = Object.assign({}, base, { k: 'z', x: [near], a: Math.min(base.a, 1), name: '🔁 Смешанное повторение', why: 'Та же тема вместе с темой «' + byId[near].name + '». Подходит для повторения перед контрольной.' });
      }
      base.name = '🎯 Именно то, что вы просили'; base.why = 'Лист по вашему описанию.';
      [base, easy, hard].forEach(function (c) { if (c.a === 2 && c.lv === 3) c.lv = 2; });
      if (easy.lv === base.lv && easy.a === base.a) easy = Object.assign({}, base, { k: base.k === 'h' ? 'z' : 'h', name: base.k === 'h' ? '🔁 Как лист повторения' : '📘 Как лист новой темы', why: base.k === 'h' ? 'Та же тема в виде листа повторения: краткое напоминание вверху и тренировка с постепенным усложнением.' : 'Та же тема в виде листа новой темы: короткие объяснения и пример с подсказками.' });
      if (hard.lv === base.lv && hard.a === base.a && hard.k === base.k && hard.x.join() === base.x.join()) hard = Object.assign({}, base, { m: base.m >= 45 ? 20 : 45, name: base.m >= 45 ? '⏱ Короткая версия, 20 минут' : '⏱ Версия на целый урок, 45 минут', why: 'Тот же лист, другая длина.' });
      return [base, easy, hard];
    }
    var LVN = { 1: 'базовый', 2: 'обычный', 3: 'повышенный' }, HELPN = { 0: 'без помощи', 1: 'обычная помощь', 2: 'много помощи' };
    var aiLast = [];
    function aiShow() {
      var txt = $('dp-ai-t').value.trim(), out = $('dp-ai-res');
      if (txt.length < 3) { out.innerHTML = '<p class="dp-ai-heard">Напишите пару слов о нужном листе: класс, тему, сколько времени и какой у вас класс.</p>'; $('dp-ai-t').focus(); return; }
      var r = aiParse(txt), cs = aiCfgs(r); aiLast = cs;
      var exact = detailed(txt); aiReq++; dafLast();
      var heard = [];
      heard.push(r.g ? 'Класс ' + GRN[r.g] + (r.u ? ', ' + r.u + ' ед.' : '') : 'Класс не указан, поэтому взят класс ' + GRN[cs[0].g]);
      heard.push(r.ts.length ? 'Тема: ' + r.ts.map(function (t) { return t.name; }).join(' + ') : 'Тему распознать не удалось, поэтому выбрана: ' + byId[cs[0].t].name + ' (можно изменить ниже)');
      if (r.m) heard.push(r.m + ' мин'); if (r.k) heard.push(r.k === 'z' ? 'лист повторения' : 'лист новой темы');
      if (r.lv) heard.push('уровень ' + LVN[r.lv]); if (r.a !== undefined) heard.push(HELPN[r.a]);
      if (r.mc) heard.push('с тестовыми вопросами'); if (r.style) heard.push('оформление ' + $('dp-style').querySelector('[value="' + r.style + '"]').textContent);
      if (r.font) heard.push('крупный шрифт'); if (r.title) heard.push('заголовок: ' + r.title);
      out.innerHTML = '<p class="dp-ai-heard"><b>Что понятно из описания:</b> ' + heard.map(esc).join(' · ') + '</p><div class="dp-ai-opts">' + cs.map(function (c, j) {
        var tp = byId[c.t], ex = [];
        for (var i = 0; i < 6 && ex.length < 2; i++) { var q = seeded(c.lv * 1000 + i + j * 7, function () { return genQ(tp, c.lv); }); if (q.t && ex.indexOf(q.t) < 0) ex.push(q.t); }
        return '<div class="dp-ai-opt"><h3>' + c.name + '</h3><p class="why">' + esc(c.why) + '</p><div class="chips"><span>' + GRN[c.g] + '</span><span>' + esc([c.t].concat(c.x).map(function (id) { return byId[id].name; }).join(' + ')) + '</span><span>' + (c.k === 'z' ? 'повторение' : 'новая тема') + '</span><span>' + c.m + ' мин</span><span>' + LVN[c.lv] + '</span><span>' + HELPN[c.a] + '</span></div>' +
          '<p class="why">Пример из листа:</p><ol>' + ex.map(function (t) { return '<li dir="ltr">' + mwx(esc(t)) + '</li>'; }).join('') + '</ol>' +
          '<button class="btn ' + (j || exact ? 'btn-line' : 'btn-gold') + ' btn-sm" type="button" data-ai="' + j + '">✓ Выбрать этот лист</button></div>';
      }).join('') + '</div>';
      if (exact) { out.innerHTML = '<details class="dp-ai-more"><summary>Или: 3 готовых листа из генератора с разными примерами</summary>' + out.innerHTML + '</details>'; dafAsk(txt); }
      else out.innerHTML += '<p class="dp-ai-exact"><button class="btn btn-line btn-sm" type="button" data-daf>🪄 Составить точный лист по моему описанию, пункт за пунктом</button></p>';
      used('ai_suggest', { topic: cs[0].t, found: r.ts.length, exact: exact });
    }
    function aiApply(c) {
      dafOff();
      gs.value = c.g; $('dp-units').value = c.u;
      var G = groups(c.g, c.u); $('dp-all').checked = [c.t].concat(c.x).some(function (id) { return G.near.indexOf(byId[id]) < 0; });
      fillTopics(c.t); fillRevs(null, [c.x[0] || '', c.x[1] || '']);
      setKind(c.k); $('dp-min').value = c.m; $('dp-lv').value = c.lv; $('dp-help').value = c.a;
      if (c.style) $('dp-style').value = c.style; if (c.font) $('dp-font').value = c.font; if (c.title) $('dp-title').value = c.title.slice(0, 40);
      var done = function () { render(); var p = $('dp-paper'); if (p) p.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
      if (c.mc && BANK_OF[c.t]) { // שאלות אמריקאיות מהבנק, כשיש לנושא
        var go = function () { var bt = bank && bank.topics.filter(function (x) { return x.id === BANK_OF[c.t]; })[0]; if (bt) { var have = ownQ.map(function (x) { return x.t; }), pool = bt.q.map(lineQ).filter(function (x) { return x && have.indexOf(x.t) < 0; }).slice(0, 4); addMany(pool, 'ai_mc'); } done(); };
        if (bank) go(); else fetch('/assets/kita-bank.json').then(function (r) { return r.json(); }).then(function (j) { bank = j; go(); }).catch(done);
      } else done();
      used('ai_pick', { topic: c.t });
    }
    $('dp-ai-go').addEventListener('click', aiShow);
    $('dp-ai-t').addEventListener('keydown', function (e) { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); aiShow(); } });
    $('dp-ai-res').addEventListener('click', function (e) { var b = e.target.closest('[data-ai]'); if (b) aiApply(aiLast[+b.dataset.ai]); });
    // ---------- "דף לפי התיאור": תיאור מפורט -> השרת בונה את הדף מבלוקים ----------
    var POTER = (function () { try { var o = (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?localStorage.getItem('poter-api'):null); if (o) return o; } catch (e) {} return 'https://limudim-poter.gilad4049.workers.dev'; })();
    var DKEY = 'limudim-dapim-daf', aiDoc = null, aiOn = false, aiReq = 0, aiBase = '', aiHist = [], aiFixed = '';
    function detailed(s) { // תיאור של מבנה (מה קודם, מה מסבירים, אילו תרגילים) -> דף מדויק. בקשה קצרה וכללית -> המחולל הרגיל
      var mk = ['затем', 'после этого', 'потом', 'начинаем', 'в конце', 'итог', 'таблица значений', 'чертёж', 'начертить', 'объяснить', 'объяснени', 'пример', 'выделить', 'выделяем', 'сначала', 'часть ', 'пункт', 'шаг', 'машин', 'подставить', 'подставляем', 'дополнить', 'задани', 'упражнени', 'самостоятельное изучение'];
      var low = s.toLowerCase(), n = mk.filter(function (w) { return low.indexOf(w) > -1; }).length;
      return s.length >= 220 || n >= 3 || (s.length >= 110 && n >= 2);
    }
    function dafAsk(txt, fresh) {
      var id = ++aiReq, t0 = Date.now(), box = $('dp-ai-daf');
      box.innerHTML = '<div class="dp-ai-wait" role="status"><span class="dp-ai-spin" aria-hidden="true"></span><span>🪄 Составляем лист по вашему описанию, пункт за пунктом… <b id="dp-ai-sec">0</b> с<br><small>Обычно от полуминуты до минуты. Таблицы и графики вычисляются по самой функции, поэтому числа верные.</small></span></div>';
      var tick = setInterval(function () { var e = $('dp-ai-sec'); if (e && id === aiReq) e.textContent = Math.round((Date.now() - t0) / 1000); else clearInterval(tick); }, 1000);
      used('daf_ask', { len: txt.length, fresh: !!fresh });
      var ac = window.AbortController ? new AbortController() : null; setTimeout(function () { if (ac) ac.abort(); }, 210000); // השרת עונה עד כ-3 דקות; אחר כך מוותרים בנימוס
      fetch(POTER + '/daf', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: txt, grade: HE_GRN[+gs.value], fresh: fresh ? 1 : 0 }), signal: ac ? ac.signal : undefined })
        .then(function (r) { return r.text(); }).then(function (t) { return JSON.parse(t.trim()); })
        .then(function (d) {
          clearInterval(tick); if (id !== aiReq) return;
          if (!d || d.error || !d.blocks || !d.blocks.length) throw d || {};
          aiDoc = d; aiBase = txt; aiHist = []; aiFixed = ''; save(DKEY, { t: txt, d: d }); dafCard(d, true); dafOn();
          used('daf_ok', { blocks: d.blocks.length, sec: Math.round((Date.now() - t0) / 1000), cached: !!d.cached });
        })
        .catch(function (e) {
          clearInterval(tick); if (id !== aiReq) return;
          box.innerHTML = '<p class="dp-ai-heard dp-ai-err">' + (e && e.error === 'quota' ? 'Вы исчерпали сегодняшний лимит листов по описанию. Завтра можно снова, а пока здесь есть готовые листы из генератора.' : 'В этот раз составить лист не удалось (сервер перегружен). Попробуйте ещё раз через минуту или выберите один из готовых листов.') + ' <button class="linkish" type="button" data-daf>Попробовать снова</button></p>';
          var m = $('dp-ai-res').querySelector('details'); if (m) m.open = true;
          used('daf_fail', { why: (e && e.error) || 'net' });
        });
    }
    function dafCard(d, fresh) {
      var it = dafItems(d), c = function (f) { return it.filter(f).length; };
      var nt = c(function (x) { return x.k === 'table'; }), ng = c(function (x) { return x.k === 'graph' || (x.k === 'table' && x.g); }), nq = c(function (x) { return x.n; });
      var parts = d.blocks.filter(function (b) { return b.type === 'part'; });
      var chips = [d.grade ? 'Класс ' + esc(ruGrade(d.grade)) : '', d.minutes ? '≈' + d.minutes + ' мин' : '', nq + ' зад.', nt ? nt + ' табл. значений' : '', ng ? ng + ' сист. координат' : '', 'лист ответов'].filter(Boolean);
      $('dp-ai-daf').innerHTML = '<div class="dp-ai-opt dp-ai-mine"><h3>🎯 Лист по вашему описанию, пункт за пунктом</h3><p class="dp-ai-ttl">' + tx(d.title) + '</p><div class="chips">' + chips.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div>' +
        (parts.length ? '<ol>' + parts.map(function (b) { return '<li>' + tx(b.text) + '</li>'; }).join('') + '</ol>' : '') +
        '<p class="why">' + (fresh ? '✓ Лист готов, он ниже. ' : '') + 'Перед печатью можно нажать на любой текст в листе и исправить его.</p>' +
        '<div class="btns"><button class="btn btn-gold btn-sm" type="button" data-daf-see>👁 Посмотреть лист</button><button class="btn btn-line btn-sm" type="button" data-daf-again>🔄 Составить другой вариант</button></div>' +
        '<div class="dp-ai-fix">' + (aiFixed ? '<p class="dp-ai-done">✓ Лист обновлён по запросу: "' + esc(aiFixed) + '"</p>' : '') +
        '<label for="dp-ai-fix-t"><b>✏️ Хотите что-то изменить, добавить или уточнить? Напишите или надиктуйте своими словами</b></label>' +
        '<textarea id="dp-ai-fix-t" rows="3" maxlength="1500" placeholder="Например: добавь в конце ещё 2 задания на построение с минус x в квадрате, сократи объяснение про машину, а в итоге добавь строку об оси симметрии."></textarea>' +
        '<div class="btns"><button class="btn btn-gold btn-sm" type="button" data-daf-fix>✏️ Исправить лист</button><button class="btn btn-line btn-sm" type="button" data-daf-mic aria-pressed="false">🎤 Записать</button>' +
        (aiHist.length ? '<button class="btn btn-line btn-sm" type="button" data-daf-undo>↶ Вернуть прошлую версию</button>' : '') + '</div>' +
        '<p class="note" id="dp-ai-fix-note" aria-live="polite">Исправлять можно несколько раз, и всегда можно вернуться назад. Мелкую правку слова можно сделать прямо в листе, нажав на него (лучше в конце, после правок словами).</p></div></div>';
    }
    // תיקון במילים של המורה: הדף הנוכחי + מה לשנות -> השרת מחזיר את הדף המלא המעודכן
    function dafFix(change) {
      if (!aiDoc || change.length < 3) return;
      var id = ++aiReq, t0 = Date.now(), note = $('dp-ai-fix-note'), btn = $('dp-ai-daf').querySelector('[data-daf-fix]');
      btn.disabled = true; btn.textContent = 'Исправляем…';
      note.innerHTML = '<span class="dp-ai-wait"><span class="dp-ai-spin" aria-hidden="true"></span><span>✏️ Исправляем лист по вашей просьбе… <b id="dp-ai-sec">0</b> с <small>(обычно от полуминуты до минуты)</small></span></span>';
      var tick = setInterval(function () { var e = $('dp-ai-sec'); if (e && id === aiReq) e.textContent = Math.round((Date.now() - t0) / 1000); else clearInterval(tick); }, 1000);
      used('daf_fix', { len: change.length });
      var doc = { title: aiDoc.title, grade: aiDoc.grade, minutes: aiDoc.minutes, intro: aiDoc.intro, blocks: aiDoc.blocks };
      var ac = window.AbortController ? new AbortController() : null; setTimeout(function () { if (ac) ac.abort(); }, 210000);
      fetch(POTER + '/daf', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: aiBase || $('dp-ai-t').value.trim() || aiDoc.title, doc: doc, change: change }), signal: ac ? ac.signal : undefined })
        .then(function (r) { return r.text(); }).then(function (t) { return JSON.parse(t.trim()); })
        .then(function (d) {
          clearInterval(tick); if (id !== aiReq) return;
          if (!d || d.error || !d.blocks || !d.blocks.length) throw d || {};
          aiHist.push(aiDoc); if (aiHist.length > 10) aiHist.shift();
          aiDoc = d; aiFixed = change; save(DKEY, { t: aiBase, d: d }); dafCard(d); dafOn();
          used('daf_fix_ok', { blocks: d.blocks.length, sec: Math.round((Date.now() - t0) / 1000) });
        })
        .catch(function (e) {
          clearInterval(tick); if (id !== aiReq) return;
          btn.disabled = false; btn.textContent = '✏️ Исправить лист';
          note.innerHTML = '<span class="dp-ai-err">' + (e && e.error === 'quota' ? 'Вы исчерпали сегодняшний лимит исправлений. Завтра можно снова, а пока правьте прямо в листе.' : 'В этот раз исправить не удалось (сервер перегружен). Ваша просьба осталась в поле: нажмите ещё раз через минуту.') + '</span>';
          used('daf_fail', { why: (e && e.error) || 'net', fix: 1 });
        });
    }
    // הקלטה לתיבת התיקון (אותו זיהוי דיבור של הדפדפן)
    var fixRec = null;
    function fixMic(btn) {
      var SR = window.SpeechRecognition || window.webkitSpeechRecognition, ta = $('dp-ai-fix-t'), note = $('dp-ai-fix-note');
      if (!SR) { note.textContent = 'Этот браузер не записывает голос. Можно нажать на микрофон на клавиатуре телефона и говорить.'; ta.focus(); return; }
      if (fixRec) { try { fixRec.stop(); } catch (_) {} return; }
      var before = ta.value.trim(); fixRec = new SR(); fixRec.lang = 'ru-RU'; fixRec.interimResults = true; fixRec.continuous = true;
      btn.classList.add('on'); btn.setAttribute('aria-pressed', 'true'); btn.textContent = '⏹ Стоп'; note.textContent = '🎙️ Слушаю… Скажите, что изменить, и нажмите «Стоп».';
      fixRec.onresult = function (e) { var t = ''; for (var i = 0; i < e.results.length; i++) t += e.results[i][0].transcript + ' '; ta.value = (before ? before + ' ' : '') + t.trim(); };
      fixRec.onerror = function (e) { note.textContent = e.error === 'not-allowed' ? 'Разрешите браузеру доступ к микрофону и нажмите ещё раз.' : 'Запись остановлена. Можно нажать ещё раз или написать.'; };
      fixRec.onend = function () { fixRec = null; btn.classList.remove('on'); btn.setAttribute('aria-pressed', 'false'); btn.textContent = '🎤 Записать'; if (ta.value.trim().length > 3) note.textContent = '✓ Записано. Можно поправить текст и нажать «Исправить лист».'; };
      try { fixRec.start(); used('daf_fix_mic'); } catch (_) { fixRec = null; }
    }
    function dafOn() { aiOn = true; app.classList.add('dp-aimode'); render(); }
    function dafOff() { if (!aiOn) return; aiOn = false; app.classList.remove('dp-aimode'); }
    function renderDaf() {
      var o = { style: $('dp-style').value, font: +$('dp-font').value, title: $('dp-title').value.trim(), key: $('dp-key').checked, edit: true };
      ['time', 'stars', 'feel'].forEach(function (k) { o[k] = $('dp-o-' + k).checked; });
      $('dp-paper').innerHTML = dafPaperHtml(aiDoc, o);
      var nq = dafItems(aiDoc).filter(function (x) { return x.n; }).length;
      cur = { t: { id: 'daf', name: aiDoc.title }, name: aiDoc.title, only: true, cfg: { k: 'h', m: aiDoc.minutes || 0 }, daf: 1 };
      $('dp-sum').innerHTML = '<b>📝 Лист по вашему описанию: ' + tx(aiDoc.title) + '</b> · ' + nq + ' зад.' + (aiDoc.minutes ? ' · ≈' + aiDoc.minutes + ' мин' : '') +
        '<br><small>✏️ Можно нажать на любой текст в листе и исправить его. Отправьте классу кнопкой «PDF для группы в WhatsApp». Смена оформления или шрифта возвращает исходный текст.</small><br><button class="linkish" type="button" id="dp-ai-exit">↩ Вернуться к обычному генератору</button>';
      pdfReset();
    }
    $('dp-sum').addEventListener('click', function (e) { if (e.target.id === 'dp-ai-exit') { dafOff(); render(); used('daf_exit'); } });
    function dafClick(e) {
      var t = e.target.closest('[data-daf],[data-daf-see],[data-daf-again],[data-daf-open],[data-daf-fix],[data-daf-mic],[data-daf-undo]'); if (!t) return;
      if (t.hasAttribute('data-daf-fix')) { var ch = $('dp-ai-fix-t').value.trim(); if (ch.length < 3) { $('dp-ai-fix-note').textContent = 'Напишите или надиктуйте, что изменить в листе.'; $('dp-ai-fix-t').focus(); } else dafFix(ch); return; }
      if (t.hasAttribute('data-daf-mic')) { fixMic(t); return; }
      if (t.hasAttribute('data-daf-undo')) { if (aiHist.length) { aiDoc = aiHist.pop(); aiFixed = ''; save(DKEY, { t: aiBase, d: aiDoc }); dafCard(aiDoc); dafOn(); used('daf_undo'); } return; }
      if (t.hasAttribute('data-daf')) { var v = $('dp-ai-t').value.trim(); if (v.length > 3) dafAsk(v); }
      else if (t.hasAttribute('data-daf-again')) { var v2 = $('dp-ai-t').value.trim() || (load(DKEY, {}).t || ''); if (v2.length > 3) dafAsk(v2, true); }
      else if (t.hasAttribute('data-daf-open')) { var sv = load(DKEY, null); if (sv && sv.d) { aiDoc = sv.d; aiBase = sv.t || ''; aiHist = []; aiFixed = ''; if (!$('dp-ai-t').value.trim()) $('dp-ai-t').value = sv.t || ''; dafCard(sv.d); dafOn(); used('daf_reopen'); } }
      if (t.hasAttribute('data-daf-see') || t.hasAttribute('data-daf-open')) { var p = $('dp-paper'); if (p) p.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    }
    $('dp-ai-res').addEventListener('click', dafClick);
    $('dp-ai-daf').addEventListener('click', dafClick);
    $('dp-ai-daf').addEventListener('keydown', function (e) { if (e.target.id === 'dp-ai-fix-t' && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); var ch = e.target.value.trim(); if (ch.length > 2) dafFix(ch); } });
    function dafLast() { var sv = load(DKEY, null); $('dp-ai-daf').innerHTML = sv && sv.d && sv.d.title ? '<p class="dp-ai-last">Последний лист, составленный по описанию: <b>' + tx(sv.d.title) + '</b> <button class="linkish" type="button" data-daf-open>Открыть снова</button></p>' : ''; }
    dafLast();

    (function () { // הקלטה: זיהוי דיבור של הדפדפן (כרום, אדג׳, אנדרואיד, ספארי חדש)
      var SR = window.SpeechRecognition || window.webkitSpeechRecognition, btn = $('dp-ai-mic'), note = $('dp-ai-mic-note'), rec = null, before = '';
      if (!SR) { btn.addEventListener('click', function () { note.hidden = false; note.textContent = 'Этот браузер не записывает голос. Можно нажать на микрофон на клавиатуре телефона и говорить или открыть страницу в Chrome.'; $('dp-ai-t').focus(); }); return; }
      function stop() { if (rec) { try { rec.stop(); } catch (_) {} } }
      btn.addEventListener('click', function () {
        if (rec) { stop(); return; }
        rec = new SR(); rec.lang = 'ru-RU'; rec.interimResults = true; rec.continuous = true; before = $('dp-ai-t').value.trim();
        btn.classList.add('on'); btn.setAttribute('aria-pressed', 'true'); btn.textContent = '⏹ Остановить запись'; note.hidden = false; note.textContent = '🎙️ Слушаю… Говорите свободно и в конце нажмите «Стоп».';
        rec.onresult = function (e) { var t = ''; for (var i = 0; i < e.results.length; i++) t += e.results[i][0].transcript + ' '; $('dp-ai-t').value = (before ? before + ' ' : '') + t.trim(); };
        rec.onerror = function (e) { note.textContent = e.error === 'not-allowed' ? 'Разрешите браузеру доступ к микрофону и нажмите ещё раз.' : 'Запись остановлена. Можно нажать ещё раз или написать.'; };
        rec.onend = function () { rec = null; btn.classList.remove('on'); btn.setAttribute('aria-pressed', 'false'); btn.textContent = '🎤 Записать вместо набора'; if ($('dp-ai-t').value.trim().length > 3) { note.textContent = '✓ Записано. Можно поправить текст и нажать «Предложить мне листы».'; aiShow(); } };
        try { rec.start(); used('ai_mic'); } catch (_) { rec = null; }
      });
    })();
    drawOwn();
    var curMsg = '', curLink = '';
    function readCfg() {
      var r = [1, 2, 3].map(function (k) { return $('dp-r' + k).value; }).filter(function (x, j, a) { return x && a.indexOf(x) === j; });
      var xs = [1, 2].map(function (k) { return $('dp-x' + k).value; }).filter(function (x, j, a) { return x && x !== $('dp-topic').value && a.indexOf(x) === j; });
      return { t: $('dp-topic').value, x: xs, q: ownQ.filter(function (x) { return x.t.trim(); }), only: $('dp-only').checked && ownQ.some(function (x) { return x.t.trim(); }), k: kind, m: +$('dp-min').value, lv: +$('dp-lv').value, r: r, s: seed, a: +$('dp-help').value };
    }
    function render() {
      if (aiOn && aiDoc) { renderDaf(); return; }
      offShow();
      var cfg = readCfg(), sh = build(cfg); if (!sh) return; cur = sh;
      var o = { style: $('dp-style').value, font: +$('dp-font').value, title: $('dp-title').value.trim(), grade: GRN[+gs.value], key: $('dp-key').checked };
      ['time', 'stars', 'bonus', 'feel', 'grid', 'qr'].forEach(function (k) { o[k] = $('dp-o-' + k).checked; });
      var link = linkOf(cfg, o.title), pl = null, pend = false;
      if (true) { // תמיד קישור קצר: hakelim.com/k/#קוד (נעים בווטסאפ, וקוד הסריקה פשוט)
        pl = sheetPayload(cfg, o.title);
        var sk = shortGet(pl);
        if (sk) { o.short = SHORT + sk; link = o.short; }
        else { pend = !shortFail[hkey(pl)]; clearTimeout(shortT); shortT = setTimeout(function () { shortAsk(pl, render); }, 900); }
      }
      $('dp-paper').innerHTML = paperHtml(sh, o); runQr($('dp-paper'));
      var sum = '<b>' + KIND[cfg.k] + (sh.ts.length > 1 ? ' комбинированный' : '') + ': ' + sh.name + '</b> · ≈' + sh.total + ' мин · ' + sh.nq + ' вопр.' + (sh.nrev ? ', из них ' + sh.nrev + ' на повторение' : '');
      if (sh.dropped) sum += '<br><small>В выбранное время вошло напоминаний: ' + sh.nrev + ' из ' + (sh.nrev + sh.dropped) + '. В более длинный лист войдут все.</small>';
      if (o.short) sum += '<br><small>✓ Короткая ссылка на цифровой лист: <bdi dir="ltr">' + o.short.replace(/^https:\/\//, '') + '</bdi>' + (o.qr ? ', а код для сканирования напечатан вверху листа.' : '') + '</small>';
      else if (pend) sum += '<br><small>Создаём короткую ссылку на цифровой лист…</small>';
      else if (cfg.q.length && link.length >= 700 && o.qr) sum += '<br><small>Не удалось создать короткую ссылку, а с вашими вопросами ссылка слишком длинная для кода. Отправьте её классу в WhatsApp.</small>';
      if (sh.total > cfg.m + 1) sum += '<br><small>Самый короткий лист по этой теме занимает ≈' + sh.total + ' мин. Сократить можно вариантом «без помощи» или «Лист повторения».</small>';
      $('dp-sum').innerHTML = sum;
      $('dp-help-note').textContent = cfg.a === 0 ? 'Без помощи: нет объяснений, подсказок и пошаговых заданий. Подходит для короткой проверочной или проверки понимания.' : cfg.a === 2 ? 'Много помощи: каждый пример разбит на маленькие шаги, а в цифровом листе подсказки всегда доступны.' : '';
      $('dp-open').href = link;
      curMsg = 'Рабочий лист по математике: ' + sh.name + ' (' + KIND[cfg.k] + ', ≈' + sh.total + ' мин)\nРешайте здесь, с подсказками и калькулятором:\n' + link; curLink = link;
      $('dp-wa').href = 'https://wa.me/?text=' + encodeURIComponent(curMsg);
      pdfReset();
      $('dp-copy').dataset.link = link;
      var keep = { g: gs.value, u: $('dp-units').value, k: kind, s: seed, t: cfg.t, x: [$('dp-x1').value, $('dp-x2').value], own: ownQ, only: $('dp-only').checked, all: $('dp-all').checked, r: [1, 2, 3].map(function (k) { return $('dp-r' + k).value; }), title: o.title, key: o.key };
      ['min', 'lv', 'help', 'style', 'font'].forEach(function (k) { keep[k] = $('dp-' + k).value; });
      ['time', 'stars', 'bonus', 'feel', 'grid', 'qr'].forEach(function (k) { keep['o' + k] = o[k]; });
      save(CKEY, keep);
    }
    function setKind(k) { kind = k; app.querySelectorAll('[data-kind]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.kind === k ? 'true' : 'false'); }); }
    if (st.all) $('dp-all').checked = true;
    fillTopics(st.t || 'parabola-tavla'); fillRevs(st.r, st.x || ['', '']); setKind(kind); render();
    function regrade() { dafOff(); fillTopics(); fillRevs(); if (!$('dp-bank').hidden) { bankTopics(); suggest(); } render(); }
    gs.addEventListener('change', regrade);
    $('dp-units').addEventListener('change', regrade);
    $('dp-all').addEventListener('change', function () { regrade(); used('all_topics', { on: this.checked }); });
    $('dp-topic').addEventListener('change', function () { dafOff(); fillRevs(); render(); used('build', { topic: $('dp-topic').value }); });
    $('dp-form').addEventListener('change', function (e) { if (['dp-grade', 'dp-units', 'dp-topic'].indexOf(e.target.id) < 0 && !e.target.closest('#dp-own')) render(); });
    $('dp-title').addEventListener('input', render);
    $('dp-form').addEventListener('submit', function (e) { e.preventDefault(); });
    app.querySelectorAll('[data-kind]').forEach(function (b) { b.addEventListener('click', function () { dafOff(); setKind(b.dataset.kind); render(); }); });
    // הצעת שדרוג ובקשת כלי אישי: נשלחות לגילעד בווטסאפ
    [['dp-idea', 'Предложение по улучшению генератора рабочих листов'], ['dp-ishi', 'Запрос личного инструмента для учителя']].forEach(function (q) {
      var b = $(q[0] + '-wa'); if (!b) return;
      b.addEventListener('click', function () {
        var txt = $(q[0]).value.trim();
        b.href = 'https://wa.me/972584049049?text=' + encodeURIComponent('Здравствуйте, Гилад Рахамим, ' + q[1] + ':\n' + (txt || '...'));
        used(q[0] === 'dp-idea' ? 'idea' : 'personal_tool');
      });
    });
    $('dp-new').addEventListener('click', function () { dafOff(); seed = R(1000, 99999); render(); used('new'); });
    $('dp-print').addEventListener('click', function () { used('print', { topic: cur.t.id, kind: cur.cfg.k, min: cur.cfg.m }); window.print(); });
    $('dp-wa').addEventListener('click', function () { used('wa', { topic: cur.t.id }); });
    $('dp-open').addEventListener('click', function () { used('open_digital', { topic: cur.t.id }); });
    // ---------- PDF לקבוצת ווטסאפ / שיתוף מהטלפון ----------
    // שני שלבים: "להכין" (כמה שניות) ואז "לשלוח" – הדפדפן מרשה לפתוח שיתוף רק מיד אחרי לחיצה.
    var pdfFile = null, pdfUrl = '';
    function pdfReset() { pdfFile = null; if (pdfUrl) { URL.revokeObjectURL(pdfUrl); pdfUrl = ''; } $('dp-pdfbox').hidden = true; $('dp-pdf').disabled = false; $('dp-pdf').textContent = '📄 PDF для группы в WhatsApp'; }
    if (navigator.share) $('dp-share').hidden = false;
    $('dp-share').addEventListener('click', function () {
      used('share_link', { topic: cur.t.id });
      navigator.share({ title: 'Рабочий лист: ' + cur.name, text: curMsg }).catch(function () {});
    });
    $('dp-pdf').addEventListener('click', function () {
      var b = this; if (b.disabled) return;
      b.disabled = true; b.textContent = 'Готовим PDF…';
      makePdf(cur).then(function (blob) {
        var name = ('Рабочий лист - ' + (cur.only ? cur.name : cur.t.name)).replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60) + '.pdf';
        pdfFile = new File([blob], name, { type: 'application/pdf' });
        pdfUrl = URL.createObjectURL(blob);
        var dl = $('dp-pdf-dl'); dl.href = pdfUrl; dl.setAttribute('download', name);
        var can = false; try { can = !!(navigator.canShare && navigator.canShare({ files: [pdfFile] })); } catch (e) {}
        $('dp-pdf-share').hidden = !can; dl.hidden = false;
        $('dp-pdfmsg').innerHTML = '✓ PDF готов (' + Math.max(1, Math.round(blob.size / 1024)) + ' KB). ' + (can ? 'Нажмите «Отправить», выберите WhatsApp и группу. Вместе с файлом отправится короткая ссылка на цифровой лист.' : 'Скачайте его и в WhatsApp на компьютере перетащите файл в группу (или 📎 ← Документ).');
        $('dp-pdfbox').hidden = false; b.textContent = '✓ PDF готов';
        used('pdf_make', { topic: cur.t.id, kb: Math.round(blob.size / 1024) });
      }).catch(function () {
        b.disabled = false; b.textContent = '📄 PDF для группы в WhatsApp';
        $('dp-pdf-share').hidden = true; $('dp-pdf-dl').hidden = true;
        $('dp-pdfmsg').textContent = 'Не удалось сделать PDF в этом браузере. Нажмите «Распечатать» и выберите «Сохранить как PDF».';
        $('dp-pdfbox').hidden = false;
      });
    });
    $('dp-pdf-share').addEventListener('click', function () {
      if (!pdfFile) return;
      used('pdf_share', { topic: cur.t.id });
      navigator.share({ files: [pdfFile], text: curMsg }).catch(function (e) {
        if (e && e.name === 'AbortError') return;
        navigator.share({ files: [pdfFile] }).catch(function () {}); // יש אפליקציות שלא מקבלות טקסט יחד עם קובץ
      });
    });
    $('dp-pdf-dl').addEventListener('click', function () { used('pdf_download', { topic: cur.t.id }); });
    $('dp-copy').addEventListener('click', function () {
      var b = this, l = b.dataset.link, done = function () { b.textContent = '✓ Ссылка скопирована'; setTimeout(function () { b.textContent = '🔗 Скопировать ссылку'; }, 2000); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(l).then(done, function () { window.prompt('Ссылка на лист:', l); });
      else window.prompt('Ссылка на лист:', l);
      used('copy');
    });
  }

  // ---------- יצירת PDF בדפדפן: עותק של הדף ברוחב A4, תמונה, וחיתוך לעמודים בין שאלות ----------
  function loadJs(src) { return new Promise(function (ok, no) { var x = document.createElement('script'); x.src = src; x.onload = ok; x.onerror = no; setTimeout(no, 30000); document.head.appendChild(x); }); }
  function makePdf(sh) {
    var src = $('dp-paper').querySelector('.dp-paper'); if (!src) return Promise.reject(new Error('paper'));
    var W = 711, PH = 1039, MM = 188 / W; // תוכן העמוד: 188x275 מ"מ (שוליים 11 מ"מ, כמו בהדפסה)
    var host = document.createElement('div'); host.className = 'dp-pdfhost'; host.setAttribute('aria-hidden', 'true');
    var pap = src.cloneNode(true); host.appendChild(pap); document.body.appendChild(host);
    // קוד הסריקה: קנבס לא מועתק עם התוכן שלו – מחליפים בתמונה
    var srcC = src.querySelectorAll('canvas'), dstC = pap.querySelectorAll('canvas');
    for (var ci = 0; ci < dstC.length; ci++) { try { var im = new Image(); im.src = srcC[ci].toDataURL(); im.style.cssText = srcC[ci].style.cssText; dstC[ci].parentNode.replaceChild(im, dstC[ci]); } catch (e) {} }
    // תמונה בלי src (ה-img הריק של קוד הסריקה, לפני שהתמלא) מפילה את יצירת ה-PDF
    pap.querySelectorAll('img:not([src]), img[src=""]').forEach(function (x) { x.remove(); });
    var libs = [window.htmlToImage ? 0 : loadJs('/assets/vendor/html-to-image/html-to-image-1.11.11.js'), window.jspdf ? 0 : loadJs('/assets/vendor/jspdf/jspdf-2.5.1.umd.min.js')];
    return Promise.all(libs).then(function () { return document.fonts ? document.fonts.ready : 0; }).then(function () {
      var top0 = pap.getBoundingClientRect().top, H = Math.ceil(pap.scrollHeight);
      var cand = [], force = [];
      pap.querySelectorAll(':scope > *, .dp-q, .dp-learn, .dp-ls, .dp-key li, .dp-keyp > *, .dp-endw > *').forEach(function (el) {
        var y = Math.round(el.getBoundingClientRect().top - top0); if (y > 0) cand.push(y);
        if (el.classList.contains('dp-keyp')) force.push(y);
      });
      // לא חותכים מיד מתחת לכותרת של תיבה (כותרת לבד בתחתית העמוד)
      var heads = []; pap.querySelectorAll('.dp-learn, .dp-q, .dp-keyp').forEach(function (el) { heads.push(Math.round(el.getBoundingClientRect().top - top0)); });
      cand = cand.filter(function (y) { return !heads.some(function (h) { return y - h > 0 && y - h < 110; }); });
      cand.sort(function (a, b) { return a - b; });
      var cuts = [0], at = 0;
      while (true) {
        var lim = at + PH, f = force.filter(function (y) { return y > at + 40 && y <= lim && y < H; })[0];
        if (!f && H - at <= PH) break;
        var c = f || cand.filter(function (y) { return y > at + PH * 0.35 && y <= lim; }).pop() || lim;
        cuts.push(c); at = c;
      }
      cuts.push(H);
      var r = Math.min(1.5, Math.sqrt(14e6 / (W * H))); // 1.5 = כ-145 נקודות לאינץ' על A4: חד בהדפסה, קובץ קל לווטסאפ
      return window.htmlToImage.getFontEmbedCSS(pap).catch(function () { return ''; }).then(function (fc) {
        return window.htmlToImage.toCanvas(pap, { width: W, height: H, pixelRatio: r, backgroundColor: '#ffffff', fontEmbedCSS: fc || undefined, cacheBust: false });
      }).then(function (cv) {
        var doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true }), pages = 0;
        for (var i = 0; i + 1 < cuts.length; i++) {
          var h = cuts[i + 1] - cuts[i]; if (h < 4) continue;
          var pc = document.createElement('canvas'); pc.width = Math.round(W * r); pc.height = Math.round(h * r);
          var g = pc.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, pc.width, pc.height);
          g.drawImage(cv, 0, Math.round(cuts[i] * r), pc.width, pc.height, 0, 0, pc.width, pc.height);
          if (pages++) doc.addPage('a4', 'p');
          doc.addImage(pc.toDataURL('image/jpeg', 0.72), 'JPEG', 11, 11, 188, h * MM);
        }
        window.__dpPdfCuts = cuts;
        return doc.output('blob');
      });
    }).then(function (b) { host.parentNode.removeChild(host); return b; }, function (e) { if (host.parentNode) host.parentNode.removeChild(host); throw e; });
  }

  // =====================================================================
  //  הדף הדיגיטלי (המסך של התלמידים)
  // =====================================================================
  function initDigital(cfg, title) {
    var sh = build(cfg); if (!sh) return false;
    document.body.classList.add('dp-student');
    $('dp-build').hidden = true; $('dp-paper').hidden = true; $('dp-foot').hidden = true; $('dp-hero').hidden = true;
    var root = $('dp-digital'); root.hidden = false;
    var items = sh.items.concat(sh.bonus ? [sh.bonus] : []), exs = items.filter(function (x) { return x.k === 'ex'; });
    var SKEY = 'limudim-dapim-s:' + encode(cfg) + (cfg.q && cfg.q.length ? '|' + ownEnc(cfg.q).slice(-16) : ''), S = load(SKEY, null) || { log: {}, t0: Date.now(), hints: 0, name: '', free: {} };
    S.free = S.free || {};
    var tries = {}, hintOpen = {};
    function logOf(ix) { return S.log[ix] || (S.log[ix] = []); }
    function isDone(it, ix) { var l = logOf(ix); return it.p.steps.every(function (s, j) { return l[j] !== undefined && l[j] !== null; }); }
    function tblDone(it, ix) { var l = logOf(ix); return it.p.steps.every(function (s, j) { return s.tbl === undefined || (l[j] !== undefined && l[j] !== null); }); }
    function curStep(it, ix) { var l = logOf(ix); for (var j = 0; j < it.p.steps.length; j++) if (it.p.steps[j].tbl === undefined && (l[j] === undefined || l[j] === null)) return j; return -1; }
    function mark(l) { return l === 1 ? '<span class="ok1">✓</span>' : l === 2 ? '<span class="ok2">✓</span>' : '<span class="ok0">✗</span>'; }

    var h = '<header class="dg-top"><span class="pill">' + KIND[cfg.k] + ' · ≈' + sh.total + ' мин</span><h1>' + sh.em + ' ' + sh.name + '</h1>' + (title ? '<p class="sub">' + esc(title) + '</p>' : '') +
      '<p class="note">Решай шаг за шагом. ' + (cfg.a ? 'Ошибка – это часть учёбы: после ошибки ты получишь подсказку. ' : '') + 'Прогресс сохраняется на этом устройстве, можно вернуться и продолжить.</p></header>' +
      '<div class="dg-bar" id="dg-bar"><div class="dg-prog"><i id="dg-fill"></i></div><span id="dg-cnt"></span><span id="dg-time"></span><button class="btn btn-line btn-sm" type="button" id="dg-calc">🧮 Калькулятор</button></div>';
    items.forEach(function (it, ix) {
      if (it.k !== 'ex') {
        h += '<section class="panel dg-learn"><h2>' + it.title + '</h2>' + it.steps.map(function (s) { return '<div class="dg-ls"><div class="dg-lm" dir="ltr">' + s.m + '</div>' + (it.k === 'recap' ? '' : '<p>' + s.t + '</p>') + '</div>'; }).join('') +
          (it.k !== 'recap' && window.speechSynthesis ? '<div class="btns"><button class="linkish" type="button" data-say="' + ix + '">🔊 Прочитать объяснение вслух</button></div>' : '') + '</section>';
      } else h += '<section class="panel dg-q' + (it.rev ? ' rev' : '') + (it.bonus ? ' bonus' : '') + '" id="dg-q' + ix + '" data-ix="' + ix + '"></section>';
    });
    h += '<section class="panel dg-end" id="dg-end"></section><p class="disclaimer">Лист из <a class="gold" href="/limudim/dapim/">генератора рабочих листов</a> · <a class="gold" href="/limudim/">инструменты для учёбы</a> · бесплатно · без регистрации</p>';
    root.innerHTML = h;

    function renderQ(ix, focus) {
      var it = items[ix], p = it.p, l = logOf(ix), el = $('dg-q' + ix), done = isDone(it, ix), j = curStep(it, ix);
      var s = '<div class="dp-qh"><span class="dp-n">' + (it.bonus ? '⭐' : it.n) + '</span>' + (it.bonus ? '<span class="dp-tag">Для самых быстрых: задача со звёздочкой (необязательно)</span>' : it.own ? '<span class="dp-tag">✍️ Вопрос от учителя</span>' : it.rev ? '<span class="dp-tag">🔁 Помнишь? ' + it.rev.name + '</span>' : it.tp ? '<span class="dp-tag">' + it.tp.em + ' ' + it.tp.name + '</span>' : '') +
        (it.min ? '<span class="dp-min">⏱ ≈' + it.min + ' мин</span>' : '') + (done ? '<span class="dg-ok">✓ Готово</span>' : '') + '</div><div class="mx-ex" dir="ltr">' + p.ex + '</div>';
      if (p.table) {
        var tb = p.table, shown = [];
        s += '<div class="dg-tw"><div class="dg-ts"><table class="dp-tbl dg-tbl" dir="ltr"><tr><th>x</th>' + tb.xs.map(function (x) { return '<td>' + num(x) + '</td>'; }).join('') + '</tr><tr><th>y</th>' + p.steps.map(function (st, k) {
          if (st.tbl === undefined) return '';
          if (l[k] !== undefined && l[k] !== null) { shown.push(st.tbl); return '<td class="f' + l[k] + '">' + fmtAns(st) + '</td>'; }
          return '<td><input type="text" inputmode="text" dir="ltr" data-cell="' + k + '" aria-label="y, когда x равен ' + tb.xs[st.tbl] + '"></td>';
        }).join('') + '</tr></table></div>' + gridSvg(tb, shown, tblDone(it, ix), done) + '</div>';
        s += '<p class="mx-fb" id="dg-tfb' + ix + '" aria-live="polite">' + (tblDone(it, ix) ? 'Таблица заполнена, и точки соединены в параболу. Теперь вопросы.' : 'Впиши y в каждую клетку и нажми Enter. Каждая верная точка появится на графике.') + '</p><p class="mx-hint" id="dg-thint' + ix + '" hidden></p>';
      }
      s += '<ol class="mx-done">' + p.steps.map(function (st, k) {
        if (st.tbl !== undefined || l[k] === undefined || l[k] === null) return '';
        return '<li class="' + (l[k] === 1 ? '' : 'shown') + '"><div dir="ltr">' + st.show.replace(/<\/?mark>/g, '') + '</div><span>' + (st.free ? esc(S.free[ix] || '') + ' ✓' : l[k] === 0 && cfg.a === 0 ? '✗' : fmtAns(st) + ' ' + (l[k] === 0 ? '' : '✓')) + '</span></li>';
      }).join('') + '</ol>';
      if (j > -1 && (!p.table || tblDone(it, ix))) {
        var st = p.steps[j], key = ix + ':' + j, nSeq = p.steps.filter(function (x) { return x.tbl === undefined; }).length, at = p.steps.slice(0, j + 1).filter(function (x) { return x.tbl === undefined; }).length;
        s += '<div class="mx-cur" dir="ltr">' + st.show + '</div><form class="mx-form" data-step="' + j + '" novalidate autocomplete="off"><label for="dg-in' + ix + '"><span class="pill">Шаг ' + at + ' из ' + nSeq + '</span> ' + st.q + '</label>';
        if (st.free) s += '<div class="dg-free"><textarea id="dg-in' + ix + '" rows="3" maxlength="400" dir="auto"></textarea><button class="btn btn-gold" type="submit">Ответ написан</button></div>';
        else if (st.opts) s += '<div class="dg-opts">' + st.opts.map(function (o, k) { return '<button class="btn btn-line" type="button" data-opt="' + k + '">' + o + '</button>'; }).join('') + '</div>';
        else s += '<div class="mx-row"><input id="dg-in' + ix + '" type="text" inputmode="text" dir="ltr" enterkeyhint="done"><button class="btn btn-gold" type="submit">Проверить</button></div>';
        s += '<p class="mx-fb" aria-live="polite"></p>' + (cfg.a && st.hint ? '<p class="mx-hint"' + (hintOpen[key] ? '' : ' hidden') + '>💡 ' + st.hint + '</p><div class="btns"><button class="linkish" type="button" data-hint>💡 Подсказка</button>' + (it.rev ? '<a class="linkish" href="' + lessonUrl(it.rev).replace('https://hakelim.com', '') + '" target="_blank" rel="noopener">📺 Короткий урок по теме</a>' : '') + '</div>' : '') + '</form>';
      } else if (done && p.fin) s += '<p class="mx-fin" dir="ltr">' + p.fin + '</p>';
      el.innerHTML = s; el.classList.toggle('done', done);
      if (focus) { var inp = el.querySelector('input'); if (inp) try { inp.focus({ preventScroll: true }); } catch (e) {} }
    }
    function check(st, raw) { // 1 נכון, 0 לא, -1 לא מספר, 2 צריך לצמצם
      var v = parseVal(raw); if (isNaN(v)) return -1;
      var tol = st.tol || 1e-6;
      if (!st.tol && Math.abs(Math.round(st.a * 1000) / 1000 - st.a) > 1e-9 && /[.,]\d{2,}/.test(raw)) tol = 0.0051;
      if (Math.abs(v - st.a) > tol) return 0;
      if (st.fr && raw.indexOf('/') > -1) { var q = raw.replace(/\s/g, '').replace(/[−–]/g, '-').split('/'); if (gcd(+q[0], +q[1]) !== 1) return 2; }
      return 1;
    }
    function answer(ix, j, res, fbEl, hintEl) { // res: true נכון / false לא נכון. מחזיר true אם הצעד נסגר
      var key = ix + ':' + j, st = items[ix].p.steps[j], l = logOf(ix);
      if (res) { l[j] = tries[key] || hintOpen[key] ? 2 : 1; }
      else {
        tries[key] = (tries[key] || 0) + 1;
        if (tries[key] < 2) {
          fbEl.textContent = cfg.a ? 'Пока нет. Ниже есть подсказка, попробуй ещё раз.' : 'Пока нет. Есть ещё одна попытка.'; fbEl.className = 'mx-fb no';
          if (cfg.a && hintEl) { hintEl.hidden = false; hintEl.innerHTML = '💡 ' + st.hint; if (!hintOpen[key]) { hintOpen[key] = 1; S.hints++; } }
          return false;
        }
        l[j] = 0;
      }
      save(SKEY, S); return true;
    }
    root.addEventListener('submit', function (e) {
      var f = e.target.closest('form[data-step]'); if (!f) return; e.preventDefault();
      var ix = +f.closest('[data-ix]').dataset.ix, j = +f.dataset.step, st = items[ix].p.steps[j], inp = f.querySelector('input,textarea'), fb = f.querySelector('.mx-fb');
      if (st.free) { if (!inp.value.trim()) { fb.textContent = 'Напиши ответ в поле и нажми «Ответ написан».'; return; } S.free[ix] = inp.value.trim(); logOf(ix)[j] = 3; save(SKEY, S); renderQ(ix, false); progress(); return; }
      if (!inp.value.trim()) { fb.textContent = 'Напиши число в поле и нажми «Проверить».'; return; }
      var c = check(st, inp.value);
      if (c === -1) { fb.textContent = 'Не получается прочитать число. Напиши, например: 12, ‎-3, 2.5 или 3/4.'; fb.className = 'mx-fb no'; return; }
      if (c === 2) { fb.textContent = 'Верно, но дробь можно ещё сократить.'; fb.className = 'mx-fb no'; return; }
      if (answer(ix, j, c === 1, fb, f.querySelector('.mx-hint'))) { renderQ(ix, true); progress(); } else inp.select();
    });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-opt]'), f;
      if (b) { f = b.closest('form'); var ix = +f.closest('[data-ix]').dataset.ix, j = +f.dataset.step; if (answer(ix, j, +b.dataset.opt === items[ix].p.steps[j].a, f.querySelector('.mx-fb'), f.querySelector('.mx-hint'))) { renderQ(ix, true); progress(); } return; }
      b = e.target.closest('[data-hint]');
      if (b) { f = b.closest('form'); var key = f.closest('[data-ix]').dataset.ix + ':' + f.dataset.step; if (!hintOpen[key]) { hintOpen[key] = 1; S.hints++; save(SKEY, S); } f.querySelector('.mx-hint').hidden = false; return; }
      b = e.target.closest('[data-say]');
      if (b) { try { var u = new SpeechSynthesisUtterance(items[+b.dataset.say].steps.map(function (s) { return s.t; }).join(' ')); u.lang = 'ru-RU'; u.rate = 0.95; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (er) {} }
    });
    function cell(inp) {
      if (!inp.value.trim()) return;
      var ix = +inp.closest('[data-ix]').dataset.ix, j = +inp.dataset.cell, st = items[ix].p.steps[j], c = check(st, inp.value), fb = $('dg-tfb' + ix);
      if (c === -1) { fb.textContent = 'Не получается прочитать число. Напиши, например: 3 или ‎-1.'; fb.className = 'mx-fb no'; return; }
      if (answer(ix, j, c === 1, fb, $('dg-thint' + ix))) {
        var nextJ = null; items[ix].p.steps.some(function (s2, k) { if (s2.tbl !== undefined && k > j && (logOf(ix)[k] === undefined || logOf(ix)[k] === null)) { nextJ = k; return true; } });
        renderQ(ix, false); progress();
        var nx = nextJ !== null ? $('dg-q' + ix).querySelector('[data-cell="' + nextJ + '"]') : $('dg-q' + ix).querySelector('input');
        if (nx) try { nx.focus({ preventScroll: true }); } catch (e) {}
      } else { inp.classList.add('no'); inp.select(); }
    }
    root.addEventListener('change', function (e) { if (e.target.dataset && e.target.dataset.cell !== undefined) cell(e.target); });
    root.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.dataset && e.target.dataset.cell !== undefined) { e.preventDefault(); cell(e.target); } });

    var must = exs.filter(function (x) { return !x.bonus; });
    function stats() {
      var doneQ = 0, first = 0, all = 0, hard = [];
      items.forEach(function (it, ix) {
        if (it.k !== 'ex' || it.bonus) return;
        var l = logOf(ix), bad = 0; if (isDone(it, ix)) doneQ++;
        it.p.steps.forEach(function (s, j) { if (s.free) return; all++; if (l[j] === 1) first++; else if (l[j] === 0 || l[j] === 2) bad++; });
        if (bad >= 2) hard.push(it.n);
      });
      return { doneQ: doneQ, first: first, all: all, hard: hard, min: Math.max(1, Math.round((Date.now() - S.t0) / 60000)) };
    }
    var finished = false;
    function progress() {
      var z = stats(), doneSteps = 0;
      items.forEach(function (it, ix) { if (it.k === 'ex' && !it.bonus) logOf(ix).forEach(function (v) { if (v !== undefined && v !== null) doneSteps++; }); });
      $('dg-fill').style.width = Math.round(z.doneQ / must.length * 100) + '%';
      $('dg-cnt').textContent = z.doneQ + ' из ' + must.length + ' вопр.';
      $('dg-time').textContent = '⏱ ' + z.min + ' мин из ≈' + sh.total;
      var allDone = z.doneQ === must.length;
      var txt = 'Рабочий лист: ' + sh.name + ' (' + KIND[cfg.k] + ')\n' + (S.name ? 'Имя: ' + S.name + '\n' : '') + 'Сделано вопросов: ' + z.doneQ + ' из ' + must.length + '\nВерных шагов с первой попытки: ' + z.first + ' из ' + z.all + '\n' + (cfg.a ? 'Подсказок: ' + S.hints + '\n' : '') + 'Время: ≈' + z.min + ' мин' + (z.hard.length ? '\nВопросы, которые дались трудно: ' + z.hard.join(', ') : '') + items.map(function (it, ix) { return it.own && S.free[ix] ? '\nВопрос ' + it.n + ' (от учителя): ' + S.free[ix] : ''; }).join('');
      $('dg-end').innerHTML = '<h2>' + (allDone ? '🎉 Лист пройден, отличная работа!' : 'В завершение') + '</h2><p>' + (allDone ? 'Верно с первой попытки (шагов): <b>' + z.first + ' из ' + z.all + '</b> · время: ≈' + z.min + ' мин.' + (z.hard.length ? ' Стоит повторить вопросы: ' + z.hard.join(', ') + '.' : '') : 'Сводку можно отправить учителю и на середине: пока сделано ' + z.doneQ + ' из ' + must.length + ' вопр.') + '</p>' +
        '<label>Моё имя (отправляется только в твоём сообщении учителю)<input type="text" id="dg-name" maxlength="30" value="' + esc(S.name || '') + '"></label>' +
        '<div class="btns"><a class="btn btn-gold" id="dg-wa" href="https://wa.me/?text=' + encodeURIComponent(txt) + '" target="_blank" rel="noopener">📲 Отправить сводку учителю в WhatsApp</a><button class="btn btn-line btn-sm" type="button" id="dg-copy">Скопировать сводку</button></div>';
      $('dg-name').addEventListener('change', function () { S.name = this.value.trim(); save(SKEY, S); progress(); });
      $('dg-wa').addEventListener('click', function () { used('student_wa', { topic: sh.t.id }); });
      $('dg-copy').addEventListener('click', function () { var b = this; if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { b.textContent = '✓ Скопировано'; }); });
      if (allDone && !finished) { finished = true; used('student_finish', { topic: sh.t.id, kind: cfg.k }); }
    }
    items.forEach(function (it, ix) { if (it.k === 'ex') renderQ(ix, false); });
    progress(); save(SKEY, S);
    setInterval(function () { var z = stats(); $('dg-time').textContent = '⏱ ' + z.min + ' мин из ≈' + sh.total; }, 20000);
    $('dg-calc').addEventListener('click', function () { calc.open(this); });
    used('student_open', { topic: sh.t.id, kind: cfg.k });
    return true;
  }

  // =====================================================================
  //  מחשבון פשוט: ארבע פעולות, ריבוע, שורש וסוגריים. לא פותר משוואות.
  // =====================================================================
  var calc = (function () {
    var box = $('dc-box'), expr = '', from = null, justDone = false;
    var KEYS = ['7', '8', '9', '÷', '⌫', '4', '5', '6', '×', '(', '1', '2', '3', '−', ')', '0', '.', '±', '+', 'x²', 'C', '√', '='];
    var NAMES = { '÷': 'разделить на', '×': 'умножить на', '−': 'минус', '+': 'плюс', '⌫': 'стереть символ', 'C': 'очистить', '±': 'плюс-минус', 'x²': 'в квадрате', '√': 'корень', '=': 'равно', '(': 'открыть скобку', ')': 'закрыть скобку', '.': 'точка' };
    $('dc-keys').innerHTML = KEYS.map(function (k) { return '<button type="button" data-k="' + k + '"' + (NAMES[k] ? ' aria-label="' + NAMES[k] + '"' : '') + ' class="' + (k === '=' ? 'eq' : /[0-9.]/.test(k) ? 'n' : 'op') + '">' + k + '</button>'; }).join('');
    function ev(s) {
      var i = 0;
      function expr0() { var v = term(); while (s[i] === '+' || s[i] === '−') { var o = s[i++], r = term(); v = o === '+' ? v + r : v - r; } return v; }
      function term() { var v = fact(); while (s[i] === '×' || s[i] === '÷' || s[i] === '(') { if (s[i] === '(') { v *= fact(); continue; } var o = s[i++], r = fact(); v = o === '×' ? v * r : v / r; } return v; }
      function fact() { if (s[i] === '−') { i++; return -fact(); } var v; if (s[i] === '√') { i++; v = Math.sqrt(base()); } else v = base(); while (s[i] === '²') { i++; v = v * v; } return v; }
      function base() { if (s[i] === '(') { i++; var v = expr0(); if (s[i] === ')') i++; return v; } var m = /^\d*\.?\d+/.exec(s.slice(i)); if (!m) throw new Error('x'); i += m[0].length; return +m[0]; }
      var v = expr0(); if (i < s.length) throw new Error('x'); return v;
    }
    function show(res) { $('dc-expr').textContent = expr || '0'; if (res !== undefined) $('dc-res').textContent = res; }
    function press(k) {
      if (k === 'C') { expr = ''; show(''); return; }
      if (k === '⌫') { expr = expr.slice(0, -1); show(''); return; }
      if (k === '=') {
        if (!expr) return;
        try { var v = ev(expr); if (!isFinite(v)) throw new Error('x'); v = +v.toPrecision(10); $('dc-res').textContent = '= ' + num(v); expr = String(v).replace('-', '−'); justDone = true; $('dc-expr').textContent = expr; used('calc'); }
        catch (e) { $('dc-res').textContent = 'Пример записан не полностью. Проверь скобки и знаки.'; }
        return;
      }
      if (justDone && /[0-9.(√]/.test(k)) expr = '';
      justDone = false;
      if (k === 'x²') expr += '²';
      else if (k === '±') expr = expr.charAt(0) === '−' ? expr.slice(1) : '−' + expr;
      else expr += k;
      show('');
    }
    $('dc-keys').addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (b) press(b.dataset.k); });
    box.addEventListener('keydown', function (e) {
      var map = { '*': '×', '/': '÷', '-': '−', 'Enter': '=', 'Backspace': '⌫', 'Delete': 'C' }, k = map[e.key] || e.key;
      if (e.key === 'Escape') { close(); return; }
      if (KEYS.indexOf(k) > -1 && k !== 'C' || k === 'C' && e.key === 'Delete') { e.preventDefault(); press(k); }
    });
    function close() { box.hidden = true; if (from) from.focus(); }
    $('dc-x').addEventListener('click', close);
    show('');
    return { open: function (f) { from = f; box.hidden = false; box.querySelector('[data-k="7"]').focus(); }, ev: ev };
  })();

  // ---------- התחלה ----------
  var qs = new URLSearchParams(location.search), d = qs.get('d'), cfg0 = d ? decode(d) : null;
  if (cfg0) cfg0.q = ownDec(qs.get('q'));
  var kq = (qs.get('k') || '').replace(/[^0-9A-Za-z]/g, '');
  if (!cfg0 && kq.length === 8) {
    document.body.classList.add('dp-student');
    $('dp-build').hidden = true; $('dp-paper').hidden = true; $('dp-foot').hidden = true; $('dp-hero').hidden = true;
    var dg = $('dp-digital'); dg.hidden = false; dg.innerHTML = '<section class="panel"><p>Открываем рабочий лист…</p></section>';
    fetch(SAPI + '/s/' + kq).then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); }).then(function (j) {
      var o = JSON.parse(unb64u(j.d)), c = decode(o.d); if (!c) throw new Error('d');
      c.q = ownDec(o.q || '');
      if (!initDigital(c, String(o.c || '').slice(0, 40))) throw new Error('build');
    }).catch(function () {
      dg.innerHTML = '<section class="panel"><h2>Не удалось открыть лист</h2><p>Возможно, сейчас нет интернета или ссылка скопирована не полностью. Попробуй ещё раз чуть позже или попроси учителя прислать ссылку снова.</p><div class="btns"><a class="btn btn-gold" href="' + location.href.replace(/"/g, '') + '">Попробовать снова</a></div></section>';
    });
  } else if (!(cfg0 && initDigital(cfg0, (qs.get('c') || '').slice(0, 40)))) initBuilder();
  window.__dp = { sheetPayload: sheetPayload, unb64u: unb64u, ownEnc: ownEnc, ownDec: ownDec, linkOf: linkOf, T: T, build: build, decode: decode, encode: encode, paperHtml: paperHtml, calcEv: calc.ev, fmtAns: fmtAns, GR: GR, PRE: PRE, fits: fits }; // לבדיקות
})();
