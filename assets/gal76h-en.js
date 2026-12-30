(function () {
  var root = document.querySelector('[data-g73="briut"]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var status = function (t) { $('[data-status]').textContent = t; };
  var doc = $('[data-doc]'), home = doc.parentNode;
  var val = function (k, blank) { return $('[data-g73-' + k + ']').value.trim() || blank || '______________'; };
  var make = function () {
    var born = $('[data-g73-birth]').value;
    doc.textContent = [
      'Health declaration', '',
      'Name: ' + val('name'),
      'ID number: ' + val('tz'),
      'Date of birth: ' + (born ? new Date(born + 'T12:00:00').toLocaleDateString('en-US') : '______________'),
      'Parent / guardian (for a minor): ' + val('parent'),
      'Emergency phone: ' + val('phone'),
      'Activity: ' + val('act'), '',
      'Allergies: ' + val('allergy', 'None'),
      'Regular medications: ' + val('meds', 'None'),
      'Limitation or medical condition: ' + val('cond', 'None'), '',
      'I declare that the details I wrote are true and that I know of no other health reason that prevents participation in the activity. I will notify the organizers of any change.', '',
      'Date: ______________          Signature: ______________'
    ].join('\n');
    status('The declaration is ready. Read it, print it and sign.');
  };
  $('[data-g76-make]').addEventListener('click', make);
  $('[data-g76-copy]').addEventListener('click', function () {
    if (!doc.textContent) make();
    var fail = function () { status('We couldn\'t copy it. Select the text and copy it manually.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(doc.textContent).then(function () { status('Copied.'); }, fail);
  });
  // בהדפסה יוצאת רק ההצהרה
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
