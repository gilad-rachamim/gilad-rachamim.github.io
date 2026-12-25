(function () {
  var root = document.querySelector('[data-g73="g83-161"]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var status = function (t) { $('[data-status]').textContent = t; };
  var doc = $('[data-doc]');
  var CAP = 13750;
  var num = function (k) { var v = parseFloat($('[data-g73-' + k + ']').value); return isFinite(v) && v >= 0 ? v : 0; };
  var nis = function (v) { return Math.round(v).toLocaleString('he-IL') + ' ₪'; };
  var run = function () {
    var salary = num('salary'), years = num('years'), sum = num('sum');
    if (!salary || !years || !sum) { doc.textContent = ''; status('ממלאים שכר, שנות עבודה וסכום פיצויים.'); return; }
    var perYear = Math.min(salary * 1.5, CAP);
    var exempt = Math.min(sum, perYear * years);
    doc.textContent = [
      'הערכה לפטור ממס על פיצויים (נכון ל-2026)',
      'תקרה לשנת עבודה: ' + nis(perYear),
      'פטור משוער: ' + nis(exempt),
      'חלק שעשוי להתחייב במס: ' + nis(sum - exempt),
      '',
      'זו הערכה בלבד ואינה ייעוץ מס. ההכרעה בטופס 161 ואצל פקיד השומה.'
    ].join('\n');
    status('חושב.');
  };
  $('[data-g83-calc]').addEventListener('click', run);
  $('[data-g83-copy]').addEventListener('click', function () {
    if (!doc.textContent) run();
    if (!doc.textContent) return;
    var fail = function () { status('לא הצלחנו להעתיק. סמנו את הטקסט והעתיקו ידנית.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(doc.textContent).then(function () { status('הועתק.'); }, fail);
  });
})();
