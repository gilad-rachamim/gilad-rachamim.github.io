// מחשבון אחוז שומן (/kelim/briut/shuman/).
// שיטת ההיקפים של הצי האמריקאי (Hodgdon & Beckett, 1984), בס"מ:
//   גברים: 495 / (1.0324 − 0.19077·log10(מותן − צוואר) + 0.15456·log10(גובה)) − 450
//   נשים:  495 / (1.29579 − 0.35004·log10(מותן + ירכיים − צוואר) + 0.22100·log10(גובה)) − 450
// שיטת BMI וגיל (Deurenberg, 1991): 1.20·BMI + 0.23·גיל − 10.8·מין(גבר=1) − 5.4
// טווחים: American Council on Exercise (ACE). הערכה בלבד, לא אבחון. הכול בדפדפן.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('sh-form')) return;
  var done = {};
  function used(x) { if (done[x]) return; done[x] = 1; try { if (window.toolUsed) window.toolUsed('briut_shuman', { action: x }); else if (window.gtag) gtag('event', 'tool_action', { tool: 'briut_shuman', action: x }); } catch (e) {} }
  function n(id) { var v = parseFloat(String($(id).value).replace(',', '.')); return isFinite(v) ? v : 0; }
  var CAT = { m: [[2, 'Необходимый жир'], [6, 'Спортсмены'], [14, 'Хорошая форма'], [18, 'Средний уровень'], [25, 'Избыток жира']],
              f: [[10, 'Необходимый жир'], [14, 'Спортсменки'], [21, 'Хорошая форма'], [25, 'Средний уровень'], [32, 'Избыток жира']] };
  function cat(sex, p) { var c = CAT[sex], r = c[0][1]; c.forEach(function (x) { if (p >= x[0]) r = x[1]; }); return r; }
  function calc() {
    var sex = document.querySelector('input[name="sh-sex"]:checked').value, h = n('sh-h'), w = n('sh-w'), ne = n('sh-neck'), wa = n('sh-waist'), hip = n('sh-hip'), age = n('sh-age');
    $('sh-hipf').hidden = sex !== 'f';
    var out = [], navy = null, bmiP = null, bmi = null;
    if (h > 100 && ne > 20 && wa > 40) {
      if (sex === 'm' && wa - ne > 0) navy = 495 / (1.0324 - 0.19077 * Math.log10(wa - ne) + 0.15456 * Math.log10(h)) - 450;
      if (sex === 'f' && hip > 40 && wa + hip - ne > 0) navy = 495 / (1.29579 - 0.35004 * Math.log10(wa + hip - ne) + 0.22100 * Math.log10(h)) - 450;
    }
    if (h > 100 && w > 20) { bmi = w / Math.pow(h / 100, 2); if (age >= 18) bmiP = 1.2 * bmi + 0.23 * age - 10.8 * (sex === 'm' ? 1 : 0) - 5.4; }
    var main = navy != null && navy > 1 && navy < 70 ? navy : bmiP;
    if (main == null) { $('sh-big').textContent = 'Введите рост, вес и обхваты'; $('sh-det').innerHTML = ''; return; }
    $('sh-big').textContent = 'Расчётный процент жира: ' + main.toFixed(1) + '% – ' + cat(sex, main);
    if (navy != null && navy > 1 && navy < 70) out.push('По обхватам (метод ВМС США): <b>' + navy.toFixed(1) + '%</b>');
    else out.push('Для расчёта по обхватам укажите обхват шеи' + (sex === 'f' ? ', талии и бёдер' : ' и талии') + '.');
    if (bmiP != null) out.push('По ИМТ и возрасту: <b>' + bmiP.toFixed(1) + '%</b> (ИМТ ' + bmi.toFixed(1) + ')');
    else if (bmi) out.push('ИМТ: ' + bmi.toFixed(1) + ' (для метода по ИМТ нужен возраст от 18 лет)');
    if (w > 0) { out.push('Масса жира: около ' + (w * main / 100).toFixed(1) + ' кг · безжировая масса: около ' + (w * (1 - main / 100)).toFixed(1) + ' кг'); }
    var c = CAT[sex];
    out.push('<span class="kd-safe">Диапазоны (' + (sex === 'm' ? 'мужчины' : 'женщины') + '): ' + c.map(function (x, i) { return x[1] + ' ' + x[0] + (c[i + 1] ? '–' + (c[i + 1][0] - 1) : '+') + '%'; }).join(' · ') + '</span>');
    $('sh-det').innerHTML = out.join('<br>');
    used('calc');
  }
  $('sh-form').addEventListener('input', calc);
  $('sh-form').addEventListener('change', calc);
  $('sh-form').addEventListener('submit', function (e) { e.preventDefault(); });
  calc();
})();
