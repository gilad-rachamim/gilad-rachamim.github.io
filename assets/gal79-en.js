(function () {
  var root = document.querySelector('[data-g73^="g79"]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var $$ = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var status = function (t) { $('[data-status]').textContent = t; };
  var doc = $('[data-doc]');
  var copy = function () {
    var fail = function () { status('We couldn\'t copy it. Select the text and copy it manually.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(doc.textContent).then(function () { status('Copied.'); }, fail);
  };

  if (root.getAttribute('data-g73') === 'g79-tofes') {
    var boxes = $$('[data-g73-c]');
    var draw = function () {
      var picked = boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.parentNode.textContent.trim(); });
      if (!picked.length) { doc.textContent = ''; status('Check what applies to you.'); return; }
      doc.textContent = ['Tax refund check - what to prepare',
        '- Form 106 from every employer that year',
        '- A copy of your ID card with the appendix (sefach)',
        '- Bank account details',
        '- Documents related to the items you checked:'].concat(picked.map(function (x) { return '  * ' + x; })).join('\n');
      status('You marked ' + picked.length + ' items. It\'s worth checking for a tax refund.');
    };
    boxes.forEach(function (b) { b.addEventListener('change', draw); });
    $('[data-g79-copy]').addEventListener('click', function () {
      if (!doc.textContent) return status('First check at least one item.');
      copy();
    });
    draw();
    return;
  }

  var val = function (k) { return $('[data-g73-' + k + ']').value.trim() || '______________'; };
  var make = function () {
    var heirs = $('[data-g73-heirs]').value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
    if (!heirs.length) { doc.textContent = ''; status('Enter at least one heir.'); return false; }
    var sub = $('[data-g73-sub]').value.trim(), wish = $('[data-g73-wish]').value.trim();
    var lines = ['Will', '',
      'I, ' + val('name') + ', ID no. ' + val('tz') + ', of ' + val('addr') + ', being of sound mind and of my own free will, without pressure or influence from others, hereby direct as follows:', '',
      '1. I hereby revoke any previous will I have made.',
      '2. I bequeath my estate as follows:'];
    heirs.forEach(function (h) { lines.push('   - ' + h); });
    var n = 3;
    if (sub) lines.push(n++ + '. If an heir is not alive at the time of my death, their share will pass to ' + sub + '.');
    if (wish) lines.push(n++ + '. Additional requests: ' + wish);
    lines.push('', 'Date: ______________          Testator\'s signature: ______________', '',
      'Witness confirmation (for a witnessed will only)',
      'We, the undersigned, confirm that on ______________ ' + val('name') + ' declared before us that this is their will and signed it in our presence. Neither we nor our spouses benefit under this will.', '',
      'Witness 1: name ______________ ID no. ______________ signature ______________',
      'Witness 2: name ______________ ID no. ______________ signature ______________');
    doc.textContent = lines.join('\n');
    status('The draft is ready. To be valid: copy all of it by hand, or sign before two witnesses.');
    return true;
  };
  var home = doc.parentNode;
  $('[data-g79-will]').addEventListener('click', make);
  $('[data-g79-copy]').addEventListener('click', function () { if (doc.textContent || make()) copy(); });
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
