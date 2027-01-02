/* תקציב קלוריות שבועי: יותר בשבת ובחג, פחות בחול, אותו סך שבועי, ובלי לרדת מהמינימום הבטוח.
   אותה נוסחה כמו ב-briut-cheshbon.js (מיפלין-סנט ג'ור). הכול בדפדפן. */
(function (root) {
  'use strict';
  var ES = typeof document !== 'undefined' && (document.documentElement.lang || '').slice(0, 2) === 'es';
  // en / fr / ru: אותן מחרוזות בשפת הדף
  var LANG = typeof document !== 'undefined' ? (document.documentElement.lang || '').slice(0, 2) : '';
  var TR = {
    en: { loc: 'en-GB', meals: ['Night meal', 'Morning or midday meal', 'Third meal (seudah shlishit)', 'Kiddush and snacks'],
      empty: 'Enter your age (18 or over), height and weight above, and the weekly budget will appear here.',
      L: function (p, f) { return { chol: 'On a weekday', cal: 'calories', days: 'days', special: p.n > 1 ? 'On Shabbat and each holiday day' : 'On Shabbat', one: 'one day',
        total: 'Weekly total: about ', same: ', the same as ', daily: ' every day.', cut: p.extra ? 'We reduced the extra to ' + f(p.extra) : 'There is no room here for an extra',
        keep: ', so that weekdays do not fall below ' + f(p.min) + ' calories.', diet: ' It is worth talking to a dietitian.', ex: 'An example of how to divide a Shabbat or holiday day', approx: ': about ' }; },
      title: 'My weekly calorie budget',
      text: function (p, f, m) { return 'My weekly calorie budget\nWeekday: ' + f(p.chol) + ' (' + (7 - p.n) + ' days)\nShabbat and holidays: ' + f(p.special) + ' (' + p.n + ')\nPer week: about ' + f(p.week) + '\n' + m + '\nAn estimate only, not medical advice.\nhttps://hakelim.com/kelim/briut/kaloriot/en/'; } },
    fr: { loc: 'fr-FR', meals: ['Repas du soir', 'Repas du matin ou de midi', 'Troisième repas (séouda chlichit)', 'Kiddouch et grignotages'],
      empty: 'Indiquez ci-dessus l’âge (à partir de 18 ans), la taille et le poids : le budget de la semaine s’affichera ici.',
      L: function (p, f) { return { chol: 'Un jour de semaine', cal: 'calories', days: 'jours', special: p.n > 1 ? 'Le Chabbat et chaque jour de fête' : 'Le Chabbat', one: 'un jour',
        total: 'Total de la semaine : environ ', same: ', soit comme ', daily: ' chaque jour.', cut: p.extra ? 'Nous avons réduit le supplément à ' + f(p.extra) : 'Il n’y a pas de place ici pour un supplément',
        keep: ', pour que les jours de semaine ne descendent pas sous ' + f(p.min) + ' calories.', diet: ' Il est conseillé d’en parler à un diététicien.', ex: 'Exemple de répartition d’un jour de Chabbat ou de fête', approx: ' : environ ' }; },
      title: 'Mon budget calories de la semaine',
      text: function (p, f, m) { return 'Mon budget calories de la semaine\nJour de semaine : ' + f(p.chol) + ' (' + (7 - p.n) + ' jours)\nChabbat et fêtes : ' + f(p.special) + ' (' + p.n + ')\nPar semaine : environ ' + f(p.week) + '\n' + m + '\nSimple estimation, pas un avis médical.\nhttps://hakelim.com/kelim/briut/kaloriot/fr/'; } },
    ru: { loc: 'ru-RU', meals: ['Вечерняя трапеза', 'Утренняя или дневная трапеза', 'Третья трапеза (сеуда шлишит)', 'Кидуш и перекусы'],
      empty: 'Введите выше возраст (от 18 лет), рост и вес — и здесь появится недельный бюджет.',
      L: function (p, f) { return { chol: 'В будний день', cal: 'калорий', days: 'дн.', special: p.n > 1 ? 'В Шаббат и в каждый праздничный день' : 'В Шаббат', one: 'один день',
        total: 'Всего за неделю: около ', same: ' — как ', daily: ' каждый день.', cut: p.extra ? 'Мы уменьшили добавку до ' + f(p.extra) : 'Здесь нет места для добавки',
        keep: ', чтобы в будни не опускаться ниже ' + f(p.min) + ' калорий.', diet: ' Стоит поговорить с диетологом.', ex: 'Пример распределения дня Шаббата или праздника', approx: ': около ' }; },
      title: 'Мой недельный бюджет калорий',
      text: function (p, f, m) { return 'Мой недельный бюджет калорий\nБудний день: ' + f(p.chol) + ' (' + (7 - p.n) + ' дн.)\nШаббат и праздники: ' + f(p.special) + ' (' + p.n + ')\nЗа неделю: около ' + f(p.week) + '\n' + m + '\nТолько оценка, не медицинский совет.\nhttps://hakelim.com/kelim/briut/kaloriot/ru/'; } }
  }[LANG];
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
    var p = TR ? [[TR.meals[0], 0.35], [TR.meals[1], 0.35], [TR.meals[2], 0.2], [TR.meals[3], 0.1]]
      : ES ? [['Comida de la noche', 0.35], ['Comida de la mañana o del mediodía', 0.35], ['Tercera comida (seudá shlishit)', 0.2], ['Kidush y refrigerios', 0.1]]
      : [['Repas du soir', 0.35], ['Repas du matin/midi', 0.35], ['Troisième repas', 0.2], ['Kiddouch et collations', 0.1]];
    var used = 0;
    return p.map(function (x, i) { var v = i === p.length - 1 ? total - used : r10(total * x[1]); used += v; return [x[0], v]; });
  }

  if (typeof module === 'object' && module.exports) { module.exports = { plan: plan, meals: meals }; return; }

  var $ = function (id) { return document.getElementById(id); };
  var out = $('ks-res'), H = root.HKResult;
  if (!out || !$('kl-sex')) return;
  function num(id) { var v = parseFloat(String($(id).value).replace(',', '.')); return isFinite(v) ? v : NaN; }
  function f(x) { return x.toLocaleString(TR ? TR.loc : ES ? 'es-419' : 'fr-FR'); }
  var IDS = ['ks-goal', 'ks-extra', 'ks-chag'], KEY = 'briut-kaloriot-shavua';
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) IDS.forEach(function (i) { if (sv[i] != null) $(i).value = sv[i]; }); } catch (e) {}

  var last = null;
  function draw() {
    var p = plan({ sex: $('kl-sex').value, age: num('kl-age'), h: num('kl-h'), w: num('kl-w'), act: num('kl-act'),
      goal: $('ks-goal').value, extra: num('ks-extra') || 0, chag: num('ks-chag') });
    last = p;
    if (!p) { out.innerHTML = '<p class="note">' + (TR ? TR.empty : ES ? 'Escriba arriba la edad (desde 18), la estatura y el peso, y el presupuesto semanal aparecerá aquí.' : 'Saisissez l\'âge (18+), la taille et le poids ci-dessus, et votre budget hebdomadaire apparaîtra ici.') + '</p>'; $('ks-bar').textContent = ''; return; }
    var names = p.n > 1 ? 'Chabbat et chaque fête' : 'Chabbat';
    var L = TR ? TR.L(p, f) : ES ? {
      chol: 'En un día de semana', cal: 'calorías', days: 'días', special: p.n > 1 ? 'En Shabat y en cada día de fiesta' : 'En Shabat', one: 'un día',
      total: 'Total de la semana: aproximadamente ', same: ', igual que ', daily: ' cada día.',
      cut: p.extra ? 'Redujimos el extra a ' + f(p.extra) : 'Aquí no hay margen para un extra',
      keep: ', para que los días de semana no bajen de ' + f(p.min) + ' calorías.', diet: ' Conviene consultar con un nutricionista.',
      ex: 'Ejemplo de cómo repartir un día de Shabat o de fiesta', approx: ': aproximadamente '
    } : {
      chol: 'En semaine', cal: 'Calories', days: 'Jours', special: 'ב' + names, one: 'Un jour',
      total: 'Total hebdomadaire : environ ', same: ' – soit ', daily: ' chaque jour.',
      cut: p.extra ? 'Nous avons réduit le supplément à ' + f(p.extra) : 'Il n\'y a pas de place pour un supplément ici',
      keep: ', afin que les jours de semaine ne descendent pas en dessous de ' + f(p.min) + ' calories.', diet: ' Il serait utile de consulter un diététicien.',
      ex: 'Exemple de répartition pour Chabbat ou une fête', approx: ' : environ '
    };
    out.innerHTML = '<div style="border:1px solid var(--line);background:var(--bg-2);border-radius:14px;padding:.9rem 1rem;margin-top:.8rem;color:var(--body)">' +
      '<p style="margin:0">' + L.chol + ': <strong style="color:var(--parchment);font-size:1.3rem">' + f(p.chol) + '</strong> ' + L.cal + ' (' + (7 - p.n) + ' ' + L.days + ')</p>' +
      '<p style="margin:.3rem 0">' + L.special + ': <strong style="color:var(--parchment);font-size:1.3rem">' + f(p.special) + '</strong> ' + L.cal + ' (' + (p.n > 1 ? p.n + ' ' + L.days : L.one) + ')</p>' +
      '<p style="margin:0">' + L.total + f(p.week) + L.same + f(p.day) + L.daily + '</p>' +
      (p.cut ? '<p style="margin:.5rem 0 0"><strong>' + L.cut + '</strong>' + L.keep + (p.extra ? '' : L.diet) + '</p>' : '') +
      '<h3 style="margin:.8rem 0 .3rem;font-family:var(--serif);color:var(--parchment)">' + L.ex + '</h3><ul style="margin:0;padding-inline-start:1.2rem;line-height:1.8">' +
      meals(p.special).map(function (m) { return '<li>' + m[0] + L.approx + f(m[1]) + '</li>'; }).join('') + '</ul></div>';
    if (H) H.bar($('ks-bar'), {
      id: 'kaloriot-shavua', tool: 'briut_kaloriot' + (TR ? '_' + LANG : ''), title: TR ? TR.title : ES ? 'Mi presupuesto semanal de calorías' : 'Mon budget calorique hebdomadaire', text: text,
      sheet: function () { var d = document.createElement('div'); d.style.whiteSpace = 'pre-line'; d.textContent = text(); return d; }
    });
  }
  function text() {
    var p = last;
    if (TR) return TR.text(p, f, meals(p.special).map(function (m) { return m[0] + ': ' + f(m[1]); }).join('\n'));
    if (ES) return 'Mi presupuesto semanal de calorías\nDía de semana: ' + f(p.chol) + ' (' + (7 - p.n) + ' días)\nShabat y fiestas: ' + f(p.special) + ' (' + p.n + ')\nPor semana: aproximadamente ' + f(p.week) +
      '\n' + meals(p.special).map(function (m) { return m[0] + ': ' + f(m[1]); }).join('\n') + '\nEs solo una estimación, no es consejo médico.\nhttps://hakelim.com/kelim/briut/kaloriot/es/';
    return 'Mon budget calorique hebdomadaire\nEn semaine : ' + f(p.chol) + ' (' + (7 - p.n) + ' jours)\nChabbat et fêtes : ' + f(p.special) + ' (' + p.n + ')\nPar semaine : environ ' + f(p.week) +
      '\n' + meals(p.special).map(function (m) { return m[0] + ': ' + f(m[1]); }).join('\n') + '\nEstimation uniquement, ne constitue pas un avis médical.\nhttps://hakelim.com/kelim/briut/kaloriot/';
  }
  function change() {
    draw();
    try { var o = {}; IDS.forEach(function (i) { o[i] = $(i).value; }); localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
  }
  IDS.forEach(function (i) { $(i).addEventListener('input', change); });
  ['kl-sex', 'kl-age', 'kl-h', 'kl-w', 'kl-act'].forEach(function (i) { $(i).addEventListener('input', draw); });
  draw();
})(typeof window !== 'undefined' ? window : this);
