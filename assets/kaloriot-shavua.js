/* תקציב קלוריות שבועי: יותר בשבת ובחג, פחות בחול, אותו סך שבועי, ובלי לרדת מהמינימום הבטוח.
   אותה נוסחה כמו ב-briut-cheshbon.js (מיפלין-סנט ג'ור). הכול בדפדפן. */
(function (root) {
  'use strict';
  var ES = typeof document !== 'undefined' && (document.documentElement.lang || '').slice(0, 2) === 'es';
  function r10(x) { return Math.round(x / 10) * 10; }
  // o: {sex,age,h,w,act,goal:'keep'|'lose'|'gain',extra,chag}
  function plan(o) {
    if (!(o.age >= 18 && o.age < 100 && o.h > 120 && o.h < 230 && o.w > 35 && o.w < 300)) return null;
    var tdee = (10 * o.w + 6.25 * o.h - 5 * o.age + (o.sex === 'f' ? -161 : 5)) * o.act;
    var min = o.sex === 'f' ? 1200 : 1500;
    var day = r10(Math.max(min, o.goal === 'lose' ? tdee - 500 : o.goal === 'gain' ? tdee + 300 : tdee));
    var n = 1 + Math.max(0, Math.min(3, Math.round(o.chag || 0)));
    var want = Math.max(0, Math.min(1500, r10(o.extra || 0)));
    // התוספת המרבית שעוד משאירה את ימי החול מעל המינימום (מעוגל כלפי מטה לעשרות)
    var max = Math.floor((day - min) * (7 - n) / n / 10) * 10;
    var extra = Math.min(want, max);
    var special = day + extra;
    var chol = Math.max(min, r10((day * 7 - special * n) / (7 - n)));
    return { day: day, week: day * 7, min: min, n: n, special: special, chol: chol, extra: extra, cut: extra < want };
  }
  // חלוקת יום שבת או חג לסעודות (דוגמה בלבד)
  function meals(total) {
    var p = ES ? [['Comida de la noche', 0.35], ['Comida de la mañana o del mediodía', 0.35], ['Tercera comida (seudá shlishit)', 0.2], ['Kidush y refrigerios', 0.1]]
      : [['סעודת הלילה', 0.35], ['סעודת הבוקר/הצהריים', 0.35], ['סעודה שלישית', 0.2], ['קידוש ונשנושים', 0.1]];
    var used = 0;
    return p.map(function (x, i) { var v = i === p.length - 1 ? total - used : r10(total * x[1]); used += v; return [x[0], v]; });
  }

  if (typeof module === 'object' && module.exports) { module.exports = { plan: plan, meals: meals }; return; }

  var $ = function (id) { return document.getElementById(id); };
  var out = $('ks-res'), H = root.HKResult;
  if (!out || !$('kl-sex')) return;
  function num(id) { var v = parseFloat(String($(id).value).replace(',', '.')); return isFinite(v) ? v : NaN; }
  function f(x) { return x.toLocaleString(ES ? 'es-419' : 'he-IL'); }
  var IDS = ['ks-goal', 'ks-extra', 'ks-chag'], KEY = 'briut-kaloriot-shavua';
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) IDS.forEach(function (i) { if (sv[i] != null) $(i).value = sv[i]; }); } catch (e) {}

  var last = null;
  function draw() {
    var p = plan({ sex: $('kl-sex').value, age: num('kl-age'), h: num('kl-h'), w: num('kl-w'), act: num('kl-act'),
      goal: $('ks-goal').value, extra: num('ks-extra') || 0, chag: num('ks-chag') });
    last = p;
    if (!p) { out.innerHTML = '<p class="note">' + (ES ? 'Escriba arriba la edad (desde 18), la estatura y el peso, y el presupuesto semanal aparecerá aquí.' : 'כתבו למעלה גיל (מ-18), גובה ומשקל, והתקציב השבועי יופיע כאן.') + '</p>'; $('ks-bar').textContent = ''; return; }
    var names = p.n > 1 ? 'שבת וכל יום חג' : 'שבת';
    var L = ES ? {
      chol: 'En un día de semana', cal: 'calorías', days: 'días', special: p.n > 1 ? 'En Shabat y en cada día de fiesta' : 'En Shabat', one: 'un día',
      total: 'Total de la semana: aproximadamente ', same: ', igual que ', daily: ' cada día.',
      cut: p.extra ? 'Redujimos el extra a ' + f(p.extra) : 'Aquí no hay margen para un extra',
      keep: ', para que los días de semana no bajen de ' + f(p.min) + ' calorías.', diet: ' Conviene consultar con un nutricionista.',
      ex: 'Ejemplo de cómo repartir un día de Shabat o de fiesta', approx: ': aproximadamente '
    } : {
      chol: 'ביום חול', cal: 'קלוריות', days: 'ימים', special: 'ב' + names, one: 'יום אחד',
      total: 'סך הכול בשבוע: בערך ', same: ' – כמו ', daily: ' בכל יום.',
      cut: p.extra ? 'הקטנו את התוספת ל-' + f(p.extra) : 'אין כאן מקום לתוספת',
      keep: ', כדי שימי החול לא יירדו מתחת ל-' + f(p.min) + ' קלוריות.', diet: ' כדאי לדבר עם דיאטנית.',
      ex: 'דוגמה לחלוקה של יום שבת או חג', approx: ': בערך '
    };
    out.innerHTML = '<div style="border:1px solid var(--line);background:var(--bg-2);border-radius:14px;padding:.9rem 1rem;margin-top:.8rem;color:var(--body)">' +
      '<p style="margin:0">' + L.chol + ': <strong style="color:var(--parchment);font-size:1.3rem">' + f(p.chol) + '</strong> ' + L.cal + ' (' + (7 - p.n) + ' ' + L.days + ')</p>' +
      '<p style="margin:.3rem 0">' + L.special + ': <strong style="color:var(--parchment);font-size:1.3rem">' + f(p.special) + '</strong> ' + L.cal + ' (' + (p.n > 1 ? p.n + ' ' + L.days : L.one) + ')</p>' +
      '<p style="margin:0">' + L.total + f(p.week) + L.same + f(p.day) + L.daily + '</p>' +
      (p.cut ? '<p style="margin:.5rem 0 0"><strong>' + L.cut + '</strong>' + L.keep + (p.extra ? '' : L.diet) + '</p>' : '') +
      '<h3 style="margin:.8rem 0 .3rem;font-family:var(--serif);color:var(--parchment)">' + L.ex + '</h3><ul style="margin:0;padding-inline-start:1.2rem;line-height:1.8">' +
      meals(p.special).map(function (m) { return '<li>' + m[0] + L.approx + f(m[1]) + '</li>'; }).join('') + '</ul></div>';
    if (H) H.bar($('ks-bar'), {
      id: 'kaloriot-shavua', tool: 'briut_kaloriot', title: ES ? 'Mi presupuesto semanal de calorías' : 'תקציב הקלוריות השבועי שלי', text: text,
      sheet: function () { var d = document.createElement('div'); d.style.whiteSpace = 'pre-line'; d.textContent = text(); return d; }
    });
  }
  function text() {
    var p = last;
    if (ES) return 'Mi presupuesto semanal de calorías\nDía de semana: ' + f(p.chol) + ' (' + (7 - p.n) + ' días)\nShabat y fiestas: ' + f(p.special) + ' (' + p.n + ')\nPor semana: aproximadamente ' + f(p.week) +
      '\n' + meals(p.special).map(function (m) { return m[0] + ': ' + f(m[1]); }).join('\n') + '\nEs solo una estimación, no es consejo médico.\nhttps://hakelim.com/kelim/briut/kaloriot/es/';
    return 'תקציב הקלוריות השבועי שלי\nיום חול: ' + f(p.chol) + ' (' + (7 - p.n) + ' ימים)\nשבת וחג: ' + f(p.special) + ' (' + p.n + ')\nבשבוע: בערך ' + f(p.week) +
      '\n' + meals(p.special).map(function (m) { return m[0] + ': ' + f(m[1]); }).join('\n') + '\nהערכה בלבד, לא ייעוץ רפואי.\nhttps://hakelim.com/kelim/briut/kaloriot/';
  }
  function change() {
    draw();
    try { var o = {}; IDS.forEach(function (i) { o[i] = $(i).value; }); localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
  }
  IDS.forEach(function (i) { $(i).addEventListener('input', change); });
  ['kl-sex', 'kl-age', 'kl-h', 'kl-w', 'kl-act'].forEach(function (i) { $(i).addEventListener('input', draw); });
  draw();
})(typeof window !== 'undefined' ? window : this);
