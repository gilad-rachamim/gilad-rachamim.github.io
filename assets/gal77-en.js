(function () {
  var root = document.querySelector('[data-g73="tvia"]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var status = function (t) { $('[data-status]').textContent = t; };
  var doc = $('[data-doc]'), home = doc.parentNode;
  var val = function (k) { return $('[data-g73-' + k + ']').value.trim() || '______________'; };
  var nis = function (n) { return n.toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' ₪'; };
  var fee = function () {
    var n = parseFloat($('[data-g73-sum]').value);
    var out = $('[data-fee]');
    if (!(n > 0)) { out.textContent = ''; return 0; }
    if (n > 39900) { out.textContent = 'The amount is above the limit (₪39,900). You can reduce the amount or file in the Magistrate\'s Court.'; return n; }
    out.textContent = 'Estimated fee: ' + nis(Math.max(50, n * 0.01));
    return n;
  };
  var make = function () {
    var n = fee(), d = $('[data-g73-date]').value;
    doc.textContent = [
      'Statement of claim - small claim (draft)', '',
      'Plaintiff: ' + val('name') + ', ID no. ' + val('tz'),
      'Plaintiff\'s address and phone: ' + val('addr'),
      'Defendant: ' + val('def'),
      'Defendant\'s address: ' + val('defaddr'),
      'Claim amount: ' + (n > 0 ? nis(n) : '______________'), '',
      'What happened:',
      'On ' + (d ? new Date(d + 'T12:00:00').toLocaleDateString('en-US') : '______________') + ':',
      val('story'), '',
      'Relief sought: to order the defendant to pay the plaintiff the claim amount, plus legal costs.',
      'Evidence attached: ' + val('proof'), '',
      'I declare that the details are true.', '',
      'Date: ______________          Signature: ______________'
    ].join('\n');
    status(n > 39900 ? 'Note: the amount is above the small claims limit.' : 'The draft is ready. Read it, make corrections and copy it into the filing form.');
  };
  $('[data-g73-sum]').addEventListener('input', fee);
  $('[data-g77-make]').addEventListener('click', make);
  $('[data-g77-copy]').addEventListener('click', function () {
    if (!doc.textContent) make();
    var fail = function () { status('We couldn\'t copy it. Select the text and copy it manually.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(doc.textContent).then(function () { status('Copied.'); }, fail);
  });
  window.addEventListener('beforeprint', function () {
    if (!doc.textContent) return;
    document.body.appendChild(doc);
    document.body.classList.add('g74-printing');
  });
  window.addEventListener('afterprint', function () {
    home.appendChild(doc);
    document.body.classList.remove('g74-printing');
  });
})();
