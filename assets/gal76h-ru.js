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
      'הצהרת בריאות', '',
      'שם: ' + val('name'),
      'תעודת זהות: ' + val('tz'),
      'תאריך לידה: ' + (born ? new Date(born + 'T12:00:00').toLocaleDateString('he-IL') : '______________'),
      'הורה / אפוטרופוס (לקטין): ' + val('parent'),
      'טלפון לשעת חירום: ' + val('phone'),
      'הפעילות: ' + val('act'), '',
      'אלרגיות: ' + val('allergy', 'אין'),
      'תרופות קבועות: ' + val('meds', 'אין'),
      'מגבלה או מצב רפואי: ' + val('cond', 'אין'), '',
      'אני מצהיר/ה שהפרטים שכתבתי נכונים ושלא ידוע לי על סיבה בריאותית נוספת שמונעת השתתפות בפעילות. אעדכן את המארגנים על כל שינוי.', '',
      'תאריך: ______________          חתימה: ______________'
    ].join('\n');
    status('Декларация готова. Прочитайте, распечатайте и подпишите.');
  };
  $('[data-g76-make]').addEventListener('click', make);
  $('[data-g76-copy]').addEventListener('click', function () {
    if (!doc.textContent) make();
    var fail = function () { status('Не удалось скопировать. Выделите текст и скопируйте вручную.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(doc.textContent).then(function () { status('Скопировано.'); }, fail);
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
