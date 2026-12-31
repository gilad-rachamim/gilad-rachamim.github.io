// "הפרטים שהמוהל צריך": בונה הודעת ווטסאפ מסודרת. שום דבר לא נשמר ולא נשלח לשרת,
// והפרטים מופיעים רק בקישור wa.me שנפתח אצל ההורה (לא בכתובת הדף ולא ב-href).
(function () {
  var form = document.getElementById('pt-form');
  if (!form) return;
  var calc = document.getElementById('pt-calc');
  var err = document.getElementById('pt-err');
  var moed = document.getElementById('pt-moed');
  var bw = document.getElementById('pt-bw'), lw = document.getElementById('pt-lw');
  // שפת הדף (he/ru/en/fr): בעברית הכול נשאר בדיוק כמו קודם
  var L = (document.documentElement.getAttribute('lang') || 'he').slice(0, 2);
  var T = function (d) { return d[L] || d.he; };
  // תוויות השדות (data-d נשאר בעברית ב-HTML) בשפת הדף
  var KEYS = {
    'Date de naissance': { ru: 'Дата родов', en: 'Date of birth', fr: 'Date de naissance' },
    'Heure de la naissance': { ru: 'Время родов', en: 'Time of birth', fr: 'Heure de naissance' },
    'Proche du coucher du soleil': { ru: 'Близко к закату', en: 'Close to sunset', fr: 'Proche du coucher du soleil' },
    'Type d\'accouchement': { ru: 'Тип родов', en: 'Type of birth', fr: 'Type d’accouchement' },
    'Semaine de la naissance': { ru: 'Неделя родов', en: 'Week of birth', fr: 'Semaine de naissance' },
    'Poids à la naissance': { ru: 'Вес при рождении', en: 'Birth weight', fr: 'Poids de naissance' },
    'Dernier poids': { ru: 'Последний вес', en: 'Latest weight', fr: 'Dernier poids' },
    'Alimentation': { ru: 'Питание', en: 'Feeding', fr: 'Alimentation' },
    'Ictère': { ru: 'Желтуха', en: 'Jaundice', fr: 'Jaunisse' },
    'Remarques': { ru: 'Заметки', en: 'Notes', fr: 'Remarques' },
    'Ville': { ru: 'Город', en: 'City', fr: 'Ville' },
    'Prénom': { ru: 'Имя', en: 'Name', fr: 'Nom' }
  };
  function key(k) { return KEYS[k] ? T({ he: k, ru: KEYS[k].ru, en: KEYS[k].en, fr: KEYS[k].fr }) : k; }
  function dec(n) { var t = (Math.round(n * 10) / 10).toString(); return L === 'en' ? t : t.replace('.', ','); }

  var sep = L === 'fr' ? '\u00a0: ' : ': ';

  function num(el) { var n = parseFloat(el.value); return isFinite(n) && n > 0 ? n : 0; }

  function weightText() {
    var a = num(bw), b = num(lw);
    if (!a || !b) return '';
    var pct = (a - b) * 100 / a;
    if (pct <= 0) return T({ he: 'Le dernier poids est égal ou supérieur au poids de naissance. Excellent.', ru: 'Последний вес равен весу при рождении или больше него. Отлично.', en: 'The latest weight is equal to or above the birth weight. Excellent.', fr: 'Le dernier poids est égal ou supérieur au poids de naissance. Excellent.' });
    var p = dec(pct);
    var s = T({ he: 'Une perte de ' + p + ' % depuis la naissance. Une perte allant jusqu\'à environ 7 % les premiers jours est généralement normale ; la consultation de nourrissons (Tipat Chalav) et le médecin en assurent le suivi.', ru: 'Снижение на ' + p + '% с момента рождения. Снижение примерно до 7% в первые дни обычно нормально; за весом следят врач и детская консультация (Типат халав).', en: 'A drop of ' + p + '% since birth. A drop of up to about 7% in the first days is usually normal; the doctor and the well-baby clinic (Tipat Chalav) follow it.', fr: 'Baisse de ' + p + '\u00a0% depuis la naissance. Une baisse allant jusqu’à environ 7\u00a0% les premiers jours est généralement normale\u00a0; le médecin et la Tipat Chalav (PMI) la surveillent.' });
    if (pct > 7) s = T({ he: 'Une perte de ' + p + ' % depuis la naissance. Pas de souci : le médecin et la consultation de nourrissons (Tipat Chalav) suivent le poids, et je serai ravi de voir le courrier et de me concerter avec eux.', ru: 'Снижение на ' + p + '% с момента рождения. Не волнуйтесь: за весом следят врач и Типат халав, а я с радостью посмотрю выписку и посоветуюсь с ними.', en: 'A drop of ' + p + '% since birth. No need to worry: the doctor and Tipat Chalav follow the weight, and I will gladly look at the letter and consult with them.', fr: 'Baisse de ' + p + '\u00a0% depuis la naissance. Pas d’inquiétude\u00a0: le médecin et la Tipat Chalav surveillent le poids, et je regarderai volontiers la lettre de sortie pour les consulter.' });
    return s;
  }

  function showCalc() {
    calc.textContent = weightText();
    moed.hidden = !document.getElementById('pt-date').value;
  }

  function fmtDate(v) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
    return m ? m[3] + '.' + m[2] + '.' + m[1] : v;
  }

  function build() {
    var lines = [], seen = {};
    form.querySelectorAll('[data-d]').forEach(function (el) {
      var k = el.getAttribute('data-d'), v = '';
      if (el.type === 'radio') { if (!el.checked) return; v = el.value; }
      else v = (el.value || '').trim();
      if (!v || seen[k]) return;
      seen[k] = 1;
      if (el.type === 'date') v = fmtDate(v);
      if (el.id === 'pt-bw' || el.id === 'pt-lw') v += T({ he: ' g', ru: ' г', en: ' g', fr: ' g' });
      lines.push(key(k) + sep + v);
    });
    var w = weightText();
    if (w && num(bw) && num(lw)) {
      var pct = (num(bw) - num(lw)) * 100 / num(bw);
      if (pct > 0) lines.push(T({ he: 'Perte de poids', ru: 'Снижение веса', en: 'Weight drop', fr: 'Perte de poids' }) + sep + dec(pct) + (L === 'fr' ? '\u00a0%' : '%'));
    }
    return { count: lines.length, text: T({ he: 'Bonjour Gilad Rachamim 🙂 Voici les détails avant le brit :', ru: 'Здравствуйте, Гилад Рахамим 🙂 Вот данные перед брит-милой:', en: 'Hi Gilad Rachamim 🙂 Here are the details before the brit:', fr: 'Bonjour Gilad Rachamim 🙂 Voici les informations avant la brit\u00a0:' }) + '\n' + lines.join('\n') };
  }

  form.addEventListener('input', showCalc);
  form.addEventListener('change', showCalc);

  document.getElementById('pt-send').addEventListener('click', function () {
    var m = build();
    this.setAttribute('data-ready', m.count ? '1' : '0');
    this.setAttribute('data-count', String(m.count));
    if (!m.count) { err.textContent = T({ he: 'Vous n\'avez encore rempli aucun détail.', ru: 'Вы пока не заполнили ни одного поля.', en: "You haven't filled in any details yet.", fr: 'Vous n’avez encore rempli aucune information.' }); return; }
    err.textContent = '';
    var url = 'https://wa.me/972584049049?text=' + encodeURIComponent(m.text);
    var w = window.open(url, '_blank');
    if (w) w.opener = null; else location.href = url;
  });
  showCalc();
})();
