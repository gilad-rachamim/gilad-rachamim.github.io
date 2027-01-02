/* מחשבון BMI ומחשבון קלוריות – הכלים של גילעד רחמים. הערכה בלבד */
(function () {
  var FR = (document.documentElement.getAttribute('lang') || 'he').slice(0, 2) === 'fr';
  function t(o) { return FR ? o.fr : o.he; }
  var LOC = FR ? 'fr-FR' : 'en-US';
  function $(id) { return document.getElementById(id); }
  function num(id) { var v = parseFloat(String($(id).value).replace(',', '.')); return isFinite(v) ? v : NaN; }
  function used(t, how) { try { window.toolUsed && window.toolUsed(t, { how: how }); } catch (e) {} }
  function keep(k, ids) {
    try { var o = JSON.parse(localStorage.getItem(k) || 'null'); if (o) ids.forEach(function (i) { if (o[i] != null && $(i)) $(i).value = o[i]; }); } catch (e) {}
    return function () { try { var o = {}; ids.forEach(function (i) { o[i] = $(i).value; }); localStorage.setItem(k, JSON.stringify(o)); } catch (e) {} };
  }
  /* BMI */
  if ($('bmi-go')) {
    var save1 = keep('briut-bmi', ['bmi-h', 'bmi-w']), n1 = 0;
    function bmi() {
      var h = num('bmi-h'), w = num('bmi-w'), out = $('bmi-res');
      if (!(h > 80 && h < 250 && w > 20 && w < 350)) { out.hidden = false; out.innerHTML = '<p>' + t({ he: 'Enter your height in centimeters (for example 170) and your weight in kilos (for example 70).', fr: 'Indiquez la taille en centimètres (par exemple 170) et le poids en kilos (par exemple 70).' }) + '</p>'; return; }
      var m = h / 100, b = w / (m * m), cat, cls;
      if (b < 18.5) { cat = t({ he: 'Underweight', fr: 'Insuffisance pondérale' }); cls = 'lo'; } else if (b < 25) { cat = t({ he: 'Healthy weight', fr: 'Poids normal' }); cls = 'ok'; } else if (b < 30) { cat = t({ he: 'Overweight', fr: 'Surpoids' }); cls = 'mid'; } else { cat = t({ he: 'Obesity', fr: 'Obésité' }); cls = 'hi'; }
      var lo = 18.5 * m * m, hi = 24.9 * m * m, pos = Math.max(0, Math.min(100, (b - 15) / (40 - 15) * 100));
      out.hidden = false;
      out.innerHTML = '<h2>' + t({ he: 'Your BMI', fr: 'Votre IMC' }) + '</h2><p class="big">' + (FR ? b.toFixed(1).replace('.', ',') : b.toFixed(1)) + ' <span class="bm-cat ' + cls + '">' + cat + '</span></p>' +
        '<div class="bm-scale" aria-hidden="true"><i style="inset-inline-start:' + pos + '%"></i></div>' +
        '<div class="bm-legend" aria-hidden="true"><span>' + t({ he: 'Underweight', fr: 'Maigreur' }) + '</span><span>' + t({ he: 'Healthy', fr: 'Normal' }) + '</span><span>' + t({ he: 'Over', fr: 'Surpoids' }) + '</span><span>' + t({ he: 'Obesity', fr: 'Obésité' }) + '</span></div>' +
        '<ul><li>' + t({ he: 'At a height of ' + h + ' cm, the weight range considered healthy is about <b>' + Math.round(lo) + '–' + Math.round(hi) + ' kg</b>.', fr: 'Pour une taille de ' + h + ' cm, la plage de poids considérée comme normale est d’environ <b>' + Math.round(lo) + ' à ' + Math.round(hi) + ' kg</b>.' }) + '</li>' +
        '<li>' + t({ he: 'BMI below 18.5 = underweight · 18.5 to 24.9 = healthy · 25 to 29.9 = overweight · 30 and above = obesity.', fr: 'IMC inférieur à 18,5 = insuffisance pondérale · 18,5 à 24,9 = normal · 25 à 29,9 = surpoids · 30 et plus = obésité.' }) + '</li></ul>';
      save1(); if (n1++ === 0) used('briut_bmi', 'calc');
    }
    $('bmi-go').addEventListener('click', bmi);
    ['bmi-h', 'bmi-w'].forEach(function (i) { $(i).addEventListener('keydown', function (e) { if (e.key === 'Enter') bmi(); }); });
    if (!$('bmi-h').value) { $('bmi-h').value = 170; $('bmi-w').value = 70; }
    bmi(); n1 = 0;
  }
  /* קלוריות: נוסחת מיפלין-סנט ג'ור */
  if ($('kl-go')) {
    var save2 = keep('briut-kaloriot', ['kl-sex', 'kl-age', 'kl-h', 'kl-w', 'kl-act']), n2 = 0;
    function kal() {
      var sex = $('kl-sex').value, a = num('kl-age'), h = num('kl-h'), w = num('kl-w'), act = parseFloat($('kl-act').value), out = $('kl-res');
      if (!(a >= 18 && a < 100 && h > 120 && h < 230 && w > 35 && w < 300)) { out.hidden = false; out.innerHTML = '<p>' + t({ he: 'This calculator is for adults aged 18 and over. Enter your age, height in cm and weight in kg.', fr: 'Ce calculateur s’adresse aux adultes de 18 ans et plus. Indiquez l’âge, la taille en cm et le poids en kg.' }) + '</p>'; return; }
      var bmr = 10 * w + 6.25 * h - 5 * a + (sex === 'f' ? -161 : 5), tdee = bmr * act, r = function (x) { return Math.round(x / 10) * 10; };
      var minK = sex === 'f' ? 1200 : 1500, lose = Math.max(minK, tdee - 500);
      out.hidden = false;
      out.innerHTML = '<h2>' + t({ he: 'Calories per day', fr: 'Combien de calories par jour' }) + '</h2><p class="big">' + r(tdee).toLocaleString(LOC) + ' <span class="g">' + t({ he: 'calories to maintain your weight', fr: 'calories pour maintenir votre poids' }) + '</span></p>' +
        '<ul><li>' + t({ he: 'For gradual weight loss (about half a kilo, or 1 lb, per week): <b>' + r(lose).toLocaleString(LOC) + '</b> calories per day.', fr: 'Pour perdre du poids progressivement (environ 500 g par semaine) : <b>' + r(lose).toLocaleString(LOC) + '</b> par jour.' }) + '</li>' +
        '<li>' + t({ he: 'For gradual weight gain: <b>' + r(tdee + 300).toLocaleString(LOC) + '</b> calories per day.', fr: 'Pour prendre du poids progressivement : <b>' + r(tdee + 300).toLocaleString(LOC) + '</b> par jour.' }) + '</li>' +
        '<li>' + t({ he: 'Your body burns about <b>' + r(bmr).toLocaleString(LOC) + '</b> calories per day at complete rest (BMR).', fr: 'Au repos complet, le corps brûle environ <b>' + r(bmr).toLocaleString(LOC) + '</b> par jour (métabolisme de base).' }) + '</li></ul>';
      save2(); if (n2++ === 0) used('briut_kaloriot', 'calc');
    }
    $('kl-go').addEventListener('click', kal);
    if (!$('kl-age').value) { $('kl-age').value = 35; $('kl-h').value = 170; $('kl-w').value = 70; }
    kal(); n2 = 0;
  }
})();
