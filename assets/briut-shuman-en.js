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
  var CAT = { m: [[2, 'essential fat'], [6, 'athletes'], [14, 'fitness'], [18, 'average'], [25, 'excess fat']],
              f: [[10, 'essential fat'], [14, 'athletes'], [21, 'fitness'], [25, 'average'], [32, 'excess fat']] };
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
    if (main == null) { $('sh-big').textContent = 'Enter height, weight and measurements'; $('sh-det').innerHTML = ''; return; }
    $('sh-big').textContent = 'Estimated body fat: ' + main.toFixed(1) + '% – ' + cat(sex, main);
    if (navy != null && navy > 1 && navy < 70) out.push('By tape measurements (US Navy method): <b>' + navy.toFixed(1) + '%</b>');
    else out.push('The tape method still needs: neck, waist' + (sex === 'f' ? ', hips' : '') + '.');
    if (bmiP != null) out.push('By BMI and age: <b>' + bmiP.toFixed(1) + '%</b> (BMI ' + bmi.toFixed(1) + ')');
    else if (bmi) out.push('BMI: ' + bmi.toFixed(1) + ' (the BMI method needs age 18 or over)');
    if (w > 0) { out.push('Fat mass: about ' + (w * main / 100).toFixed(1) + ' kg · Lean mass: about ' + (w * (1 - main / 100)).toFixed(1) + ' kg'); }
    var c = CAT[sex];
    out.push('<span class="kd-safe">Ranges (' + (sex === 'm' ? 'men' : 'women') + '): ' + c.map(function (x, i) { return x[1] + ' ' + x[0] + (c[i + 1] ? '–' + (c[i + 1][0] - 1) : '+') + '%'; }).join(' · ') + '</span>');
    $('sh-det').innerHTML = out.join('<br>');
    used('calc');
  }
  $('sh-form').addEventListener('input', calc);
  $('sh-form').addEventListener('change', calc);
  $('sh-form').addEventListener('submit', function (e) { e.preventDefault(); });
  calc();
})();
