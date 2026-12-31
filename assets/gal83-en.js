(function () {
  var root = document.querySelector('[data-g73="g83-161"]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var status = function (t) { $('[data-status]').textContent = t; };
  var doc = $('[data-doc]');
  var CAP = 13750;
  var num = function (k) { var v = parseFloat($('[data-g73-' + k + ']').value); return isFinite(v) && v >= 0 ? v : 0; };
  var nis = function (v) { return Math.round(v).toLocaleString('en-US') + ' ₪'; };
  var run = function () {
    var salary = num('salary'), years = num('years'), sum = num('sum');
    if (!salary || !years || !sum) { doc.textContent = ''; status('Fill in salary, years of employment and severance amount.'); return; }
    var perYear = Math.min(salary * 1.5, CAP);
    var exempt = Math.min(sum, perYear * years);
    doc.textContent = [
      'Estimated tax exemption on severance pay (as of 2026)',
      'Cap per year of employment: ' + nis(perYear),
      'Estimated exemption: ' + nis(exempt),
      'Portion that may be taxable: ' + nis(sum - exempt),
      '',
      'This is only an estimate and is not tax advice. The decision is made on Form 161 and by the tax assessor.'
    ].join('\n');
    status('Calculated.');
  };
  $('[data-g83-calc]').addEventListener('click', run);
  $('[data-g83-copy]').addEventListener('click', function () {
    if (!doc.textContent) run();
    if (!doc.textContent) return;
    var fail = function () { status('We couldn\'t copy it. Select the text and copy it manually.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(doc.textContent).then(function () { status('Copied.'); }, fail);
  });
})();
