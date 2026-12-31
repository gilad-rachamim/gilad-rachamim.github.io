// מחשבון אחוזים (/kesef/achuzim/) – חמישה חישובים, הכול בטלפון, בלי שרת. נשמר רק ב-localStorage במפתח kesef-achuzim.
// 1 כמה זה X% מ-N · 2 X הוא כמה אחוז מ-N · 3 שינוי באחוזים מ-A ל-B · 4 להוסיף/להוריד X% · 5 מחיר לפני הנחה.
// כל מספר עובר דרך num(): ריק = null, לא מספר = NaN. התוצאה ב-innerHTML בנויה רק ממספרים מעוצבים, לא מטקסט של המשתמש.
// מדידה: window.toolUsed(tool, {action}) מ-kelim.js – m1..m5 / copy / wa / reset, פעם אחת לכל פעולה בביקור.
(function () {
  'use strict';
  var root = document.getElementById('achuzim');
  if (!root) return;
  var $ = function (id) { return document.getElementById(id); };
  var KEY = 'kesef-achuzim';
  var TOOL = document.body.getAttribute('data-tool') || 'achuzim';
  // שפת הדף (13.12.2026): אותו סקריפט לכל השפות. בצרפתית וברוסית הפסיק הוא נקודה עשרונית.
  var L = (document.documentElement.lang || 'he').slice(0, 2);
  function t(d) { return d[L] !== undefined ? d[L] : d.he; }
  var COMMA = L === 'fr' || L === 'ru';
  var LOC = L === 'fr' ? 'fr-FR' : L === 'ru' ? 'ru-RU' : 'en-US';
  var PC = L === 'fr' ? '\u00a0%' : '%';
  var LINK = 'https://hakelim.com/kesef/achuzim/' + (L === 'he' ? '' : L + '/');
  var DEF = { a1p: '12', a1n: '250', a2x: '30', a2n: '250', a3a: '250', a3b: '280', a4n: '250', a4p: '18', a4d: 'add', a5f: '280', a5p: '20' };
  var IDS = { a1p: 'a1-p', a1n: 'a1-n', a2x: 'a2-x', a2n: 'a2-n', a3a: 'a3-a', a3b: 'a3-b', a4n: 'a4-n', a4p: 'a4-p', a5f: 'a5-f', a5p: 'a5-p' };

  function load() { try { var v = localStorage.getItem(KEY); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function store() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  var sent = {};
  function used(a) { if (sent[a]) return; sent[a] = 1; if (window.toolUsed) window.toolUsed(TOOL, { action: a }); }

  // "1,250.5" / "-12" / "12%" / "₪ 300" / "−5" → מספר. ריק → null. לא מספר → NaN.
  function num(v) {
    var s = String(v == null ? '' : v).trim().replace(/[−–‒]/g, '-').replace(/[,\s ₪%‎‏]/g, '');
    if (COMMA && String(v == null ? '' : v).lastIndexOf(',') > String(v == null ? '' : v).lastIndexOf('.')) s = String(v).trim().replace(/[−–‒]/g, '-').replace(/[.\s ₪%‎‏]/g, '').replace(',', '.');
    if (s === '') return null;
    if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return NaN;
    return Number(s);
  }
  // מספר לתצוגה: עד 4 ספרות אחרי הנקודה (6 למספרים קטנים מ-1), פסיק בין אלפים, מינוס רגיל
  function fmt(n) {
    if (!isFinite(n)) return '—';
    n = Number(n.toPrecision(12));
    if (Object.is(n, -0) || Math.abs(n) < 1e-12) n = 0;
    var a = Math.abs(n), d = a >= 1 || a === 0 ? 4 : 6;
    var s = a.toLocaleString(LOC, { maximumFractionDigits: d });
    if (s === '0' && a > 0) s = a.toExponential(2);
    return (n < 0 ? '-' : '') + s;
  }
  function par(n) { return n < 0 ? '(' + fmt(n) + ')' : fmt(n); }
  function b(s) { return '<bdi>' + s + '</bdi>'; }
  function way(ex) { return '<span class="t">' + t({ he: 'O método:', en: 'Working:', fr: 'Calcul\u00a0:', ru: 'Решение:' }) + '</span><span class="ex">' + ex + '</span>'; }

  var saved = load();
  var st = Object.assign({}, DEF, saved || {});
  // ערכים שנשמרו בדף עם פסיק עשרוני (fr/ru) ונטענים בדף עם נקודה, או להפך
  if (saved && (saved.f === 'comma') !== COMMA) Object.keys(IDS).forEach(function (k) {
    st[k] = COMMA ? String(st[k]).replace(/,/g, '').replace('.', ',') : String(st[k]).replace(/\s/g, '').replace(',', '.');
  });
  if (COMMA) st.f = 'comma'; else delete st.f;
  // דף נחיתה (למשל /kesef/achuzim/hanacha/) יכול לבקש כיוון התחלתי: data-a4d="sub" = להוריד אחוז (הנחה)
  if (!saved && root.getAttribute('data-a4d')) st.a4d = root.getAttribute('data-a4d');
  var texts = {};

  function show(k, o) {
    var res = $('a' + k + '-r'), box = res.parentNode;
    box.classList.toggle('empty', !!o.msg);
    res.className = 'big' + (o.cls ? ' ' + o.cls : '');
    res.textContent = o.msg || o.big;
    $('a' + k + '-m').innerHTML = o.more || '';
    $('a' + k + '-w').innerHTML = o.way ? way(o.way) : '';
    texts[k] = o.msg ? '' : o.text;
    var wa = root.querySelector('[data-az-wa="' + k + '"]');
    wa.href = 'https://wa.me/?text=' + encodeURIComponent((texts[k] ? texts[k] + '\n\n' : '') + t({ he: 'Calculadora de porcentagem grátis, sem cadastro:\n', en: 'Free percentage calculator, no sign-up:\n', fr: 'Calculatrice de pourcentage gratuite, sans inscription\u00a0:\n', ru: 'Бесплатный калькулятор процентов без регистрации:\n' }) + LINK);
    root.querySelector('[data-az-copy="' + k + '"]').disabled = !texts[k];
  }
  function bad(a, bb) {
    if (a === null || bb === null) return t({ he: 'Preencha os dois números', en: 'Fill in both numbers', fr: 'Remplissez les deux nombres', ru: 'Введите оба числа' });
    if (isNaN(a) || isNaN(bb)) return t({ he: 'Você só pode digitar números', en: 'Numbers only, please', fr: 'Saisissez uniquement des nombres', ru: 'Можно вводить только числа' });
    return '';
  }

  // 1 כמה זה P% מ-N
  function m1() {
    var p = num(st.a1p), n = num(st.a1n), e = bad(p, n);
    if (e) return show(1, { msg: e });
    var r = n * p / 100;
    show(1, {
      big: fmt(r),
      more: t({ he: 'Se você somar: ', en: 'If you add it: ', fr: 'Si on l’ajoute\u00a0: ', ru: 'Если прибавить: ' }) + '<b>' + b(fmt(n + r)) + '</b> · ' + t({ he: 'Se você subtrair: ', en: 'If you take it off: ', fr: 'Si on le retire\u00a0: ', ru: 'Если вычесть: ' }) + '<b>' + b(fmt(n - r)) + '</b>',
      way: fmt(n) + ' × ' + par(p) + ' ÷ 100 = ' + fmt(n) + ' × ' + par(p / 100) + ' = ' + fmt(r),
      text: fmt(p) + t({ he: '% de ', en: '% of ', fr: '\u00a0% de ', ru: '% от ' }) + fmt(n) + ' = ' + fmt(r)
    });
  }
  // 2 X הוא כמה אחוז מ-N
  function m2() {
    var x = num(st.a2x), n = num(st.a2n), e = bad(x, n);
    if (e) return show(2, { msg: e });
    if (n === 0) return show(2, { msg: t({ he: 'Não é possível calcular uma porcentagem de zero', en: 'You can’t take a percentage of zero', fr: 'Impossible de calculer un pourcentage de zéro', ru: 'Нельзя посчитать процент от нуля' }) });
    var r = x / n * 100;
    show(2, {
      big: fmt(r) + PC,
      more: r >= 0 && r <= 100 ? t({ he: 'E o resto: ', en: 'The rest: ', fr: 'Le reste\u00a0: ', ru: 'Остаток: ' }) + b(fmt(100 - r) + PC) + ' (' + b(fmt(n - x)) + ')' : (r > 100 ? t({ he: 'Mais que o total: ×', en: 'More than the whole: × ', fr: 'Plus que le total\u00a0: × ', ru: 'Больше целого: × ' }) + b(fmt(Math.round(x / n * 1000) / 1000)) : ''),
      way: (fmt(x) + ' ÷ ' + par(n) + ' × 100 = ' + fmt(r) + PC),
      text: fmt(x) + t({ he: ' é ', en: ' is ', fr: ' représente ', ru: ' — это ' }) + fmt(r) + t({ he: '% de ', en: '% of ', fr: '\u00a0% de ', ru: '% от ' }) + fmt(n)
    });
  }
  // 3 שינוי באחוזים מ-A ל-B (מחלקים בערך המוחלט של A, כדי שכיוון השינוי יהיה נכון גם במספרים שליליים)
  function m3() {
    var a = num(st.a3a), c = num(st.a3b), e = bad(a, c);
    if (e) return show(3, { msg: e });
    if (a === 0) return show(3, { msg: t({ he: 'Não é possível calcular a variação percentual a partir de zero', en: 'A percentage change from zero can’t be calculated', fr: 'Impossible de calculer une variation à partir de zéro', ru: 'Нельзя посчитать изменение в процентах от нуля' }) });
    var r = (c - a) / Math.abs(a) * 100, rr = Number(r.toPrecision(12)), diff = c - a;
    var same = t({ he: 'Sem mudança', en: 'No change', fr: 'Aucune variation', ru: 'Без изменений' });
    var word = rr > 0 ? t({ he: 'Aumento', en: 'Increase', fr: 'Hausse', ru: 'Рост' }) : rr < 0 ? t({ he: 'yeridah (descida)', en: 'Decrease', fr: 'Baisse', ru: 'Снижение' }) : same;
    show(3, {
      big: (rr > 0 ? '+' : '') + fmt(r) + PC,
      cls: rr > 0 ? 'up' : rr < 0 ? 'down' : '',
      more: rr === 0 ? same : '<b>' + word + t({ he: ' de ', en: ' of ', fr: ' de ', ru: ' на ' }) + b(fmt(Math.abs(r)) + PC) + '</b> · ' + t({ he: 'Diferença: ', en: 'Difference: ', fr: 'Écart\u00a0: ', ru: 'Разница: ' }) + b((diff > 0 ? '+' : '') + fmt(diff)) + (a > 0 && c > a ? t({ he: ' · ×', en: ' · × ', fr: ' · × ', ru: ' · × ' }) + b(fmt(Math.round(c / a * 1000) / 1000)) : ''),
      way: ('(' + fmt(c) + ' − ' + par(a) + ') ÷ ' + fmt(Math.abs(a)) + ' × 100 = ' + fmt(r) + PC),
      text: t({ he: 'Variação em relação a ', en: 'Change from ', fr: 'Variation de ', ru: 'Изменение с ' }) + fmt(a) + t({ he: ' Para ', en: ' to ', fr: ' à ', ru: ' до ' }) + fmt(c) + t({ he: ': ', en: ': ', fr: '\u00a0: ', ru: ': ' }) + (rr === 0 ? same : word + t({ he: ' de ', en: ' of ', fr: ' de ', ru: ' на ' }) + fmt(Math.abs(r)) + PC)
    });
  }
  // 4 להוסיף או להוריד P% מ-N
  function m4() {
    var add = st.a4d !== 'sub', n = num(st.a4n), p = num(st.a4p), e = bad(n, p);
    $('a4-sign').textContent = add ? t({ he: 'mais', en: 'plus', fr: 'plus', ru: 'плюс' }) : t({ he: 'Menos', en: 'minus', fr: 'moins', ru: 'минус' });
    Array.prototype.forEach.call(root.querySelectorAll('#a4-chips button'), function (x) { x.setAttribute('aria-pressed', p !== null && Number(x.getAttribute('data-p')) === p ? 'true' : 'false'); });
    $('a4-l').textContent = add ? (p === 18 ? t({ he: 'Preço com imposto incluído', en: 'Price with VAT', fr: 'Prix TTC (avec TVA)', ru: 'Цена с НДС' }) : t({ he: 'Depois de somar', en: 'After adding', fr: 'Après ajout', ru: 'После прибавления' })) : t({ he: 'Preço depois do desconto', en: 'Price after the discount', fr: 'Prix après remise', ru: 'Цена со скидкой' });
    if (e) return show(4, { msg: e });
    var f = add ? 1 + p / 100 : 1 - p / 100, r = n * f, amt = n * p / 100;
    show(4, {
      big: fmt(r),
      more: add ? (p === 18 ? t({ he: 'Imposto: ', en: 'VAT: ', fr: 'TVA\u00a0: ', ru: 'НДС: ' }) : t({ he: 'Valor somado: ', en: 'Added: ', fr: 'Montant ajouté\u00a0: ', ru: 'Надбавка: ' })) + '<b>' + b(fmt(amt)) + '</b>' : t({ he: 'Desconto: ', en: 'You save: ', fr: 'Remise\u00a0: ', ru: 'Скидка: ' }) + '<b>' + b(fmt(amt)) + '</b>' + (p > 100 ? t({ he: ' (mais que o preço total)', en: ' (more than the whole price)', fr: ' (plus que le prix entier)', ru: ' (больше всей цены)' }) : ''),
      way: (fmt(n) + ' × (1 ' + (add ? '+' : '−') + ' ' + fmt(p / 100) + ') = ' + fmt(n) + ' × ' + fmt(f) + ' = ' + fmt(r)),
      text: fmt(n) + (add ? t({ he: ' mais ', en: ' plus ', fr: ' plus ', ru: ' плюс ' }) : t({ he: ' menos ', en: ' minus ', fr: ' moins ', ru: ' минус ' })) + fmt(p) + PC + (add && p === 18 ? t({ he: ' (imposto)', en: ' (VAT)', fr: ' (TVA)', ru: ' (НДС)' }) : !add ? t({ he: ' (desconto)', en: ' (discount)', fr: ' (remise)', ru: ' (скидка)' }) : '') + ' = ' + fmt(r)
    });
  }
  // 5 מחיר לפני הנחה: F אחרי P% הנחה
  function m5() {
    var f = num(st.a5f), p = num(st.a5p), e = bad(f, p);
    if (e) return show(5, { msg: e });
    if (p >= 100) return show(5, { msg: t({ he: 'A porcentagem de desconto deve ser menor que 100', en: 'The discount must be less than 100%', fr: 'La remise doit être inférieure à 100\u00a0%', ru: 'Скидка должна быть меньше 100%' }) });
    var k = 1 - p / 100, r = f / k;
    show(5, {
      big: fmt(r),
      more: (p >= 0 ? t({ he: 'O desconto foi: ', en: 'The discount was: ', fr: 'La remise était de\u00a0: ', ru: 'Скидка составила: ' }) : t({ he: 'O valor somado foi: ', en: 'The amount added was: ', fr: 'Le montant ajouté était de\u00a0: ', ru: 'Надбавка составила: ' })) + '<b>' + b(fmt(Math.abs(r - f))) + '</b>',
      way: (fmt(f) + ' ÷ (1 − ' + par(p / 100) + ') = ' + fmt(f) + ' ÷ ' + fmt(k) + ' = ' + fmt(r)),
      text: t({ he: 'Eu paguei ', en: 'I paid ', fr: 'J’ai payé ', ru: 'Я заплатил(а) ' }) + fmt(f) + t({ he: ' depois de um desconto de ', en: ' after a discount of ', fr: ' après une remise de ', ru: ' после скидки ' }) + fmt(p) + PC + t({ he: '. Preço original: ', en: '. Original price: ', fr: '. Prix initial\u00a0: ', ru: '. Цена до скидки: ' }) + fmt(r)
    });
  }
  var MODES = [null, m1, m2, m3, m4, m5];
  function all() { for (var i = 1; i <= 5; i++) MODES[i](); }

  Object.keys(IDS).forEach(function (k) {
    var el = $(IDS[k]); el.value = st[k];
    var m = Number(k.charAt(1));
    el.addEventListener('input', function () { st[k] = el.value; store(); used('m' + m); MODES[m](); });
  });
  var segBtns = root.querySelectorAll('#a4-d button');
  function markSeg() { Array.prototype.forEach.call(segBtns, function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-v') === st.a4d ? 'true' : 'false'); }); }
  Array.prototype.forEach.call(segBtns, function (x) {
    x.addEventListener('click', function () { st.a4d = x.getAttribute('data-v'); markSeg(); store(); used('m4'); m4(); });
  });
  markSeg();
  root.querySelector('#a4-chips').addEventListener('click', function (ev) {
    var c = ev.target.closest('button[data-p]'); if (!c) return;
    st.a4p = c.getAttribute('data-p'); $('a4-p').value = st.a4p; store(); used('m4'); m4();
  });
  root.addEventListener('click', function (ev) {
    var cp = ev.target.closest('[data-az-copy]');
    if (cp) {
      var txt = texts[cp.getAttribute('data-az-copy')]; if (!txt) return;
      used('copy');
      if (window.kelimCopy) window.kelimCopy(txt, cp, t({ he: 'Copiado ✓', en: 'Copied ✓', fr: 'Copié ✓', ru: 'Скопировано ✓' }));
      else if (navigator.clipboard) navigator.clipboard.writeText(txt);
      return;
    }
    if (ev.target.closest('[data-az-wa]')) used('wa');
  });
  $('az-reset').addEventListener('click', function () {
    st = Object.assign({}, DEF, COMMA ? { f: 'comma' } : {}); store(); used('reset');
    Object.keys(IDS).forEach(function (k) { $(IDS[k]).value = st[k]; });
    markSeg(); all();
  });
  all();
})();
