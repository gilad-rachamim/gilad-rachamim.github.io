(function () {
  var root = document.querySelector('[data-g73^="g79"]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var $$ = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var status = function (t) { $('[data-status]').textContent = t; };
  var doc = $('[data-doc]');
  var copy = function () {
    var fail = function () { status('לא הצלחנו להעתיק. סמנו את הטקסט והעתיקו ידנית.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(doc.textContent).then(function () { status('הועתק.'); }, fail);
  };

  if (root.getAttribute('data-g73') === 'g79-tofes') {
    var boxes = $$('[data-g73-c]');
    var draw = function () {
      var picked = boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.parentNode.textContent.trim(); });
      if (!picked.length) { doc.textContent = ''; status('סמנו מה מתאים לכם.'); return; }
      doc.textContent = ['בדיקת החזר מס - מה להכין',
        '- טופס 106 מכל מעסיק באותה שנה',
        '- צילום תעודת זהות עם ספח',
        '- פרטי חשבון בנק',
        '- אישורים שקשורים לסעיפים שסימנתם:'].concat(picked.map(function (x) { return '  * ' + x; })).join('\n');
      status('סימנתם ' + picked.length + ' סעיפים. כדאי לבדוק החזר מס.');
    };
    boxes.forEach(function (b) { b.addEventListener('change', draw); });
    $('[data-g79-copy]').addEventListener('click', function () {
      if (!doc.textContent) return status('סמנו קודם לפחות סעיף אחד.');
      copy();
    });
    draw();
    return;
  }

  var val = function (k) { return $('[data-g73-' + k + ']').value.trim() || '______________'; };
  var make = function () {
    var heirs = $('[data-g73-heirs]').value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
    if (!heirs.length) { doc.textContent = ''; status('כתבו לפחות יורש אחד.'); return false; }
    var sub = $('[data-g73-sub]').value.trim(), wish = $('[data-g73-wish]').value.trim();
    var lines = ['צוואה', '',
      'אני, ' + val('name') + ', ת"ז ' + val('tz') + ', מכתובת ' + val('addr') + ', בדעה צלולה ומרצוני החופשי, בלי לחץ ובלי השפעה מאחרים, מצווה כדלקמן:', '',
      '1. אני מבטל/ת בזה כל צוואה קודמת שעשיתי.',
      '2. את עזבוני אני מוריש/ה כך:'];
    heirs.forEach(function (h) { lines.push('   - ' + h); });
    var n = 3;
    if (sub) lines.push(n++ + '. אם יורש/ת לא יהיו בחיים בעת פטירתי, חלקו/ה יעבור אל ' + sub + '.');
    if (wish) lines.push(n++ + '. בקשות נוספות: ' + wish);
    lines.push('', 'תאריך: ______________          חתימת המצווה: ______________', '',
      'אישור עדים (לצוואה בעדים בלבד)',
      'אנו, החתומים מטה, מאשרים שביום ______________ הצהיר/ה ' + val('name') + ' בפנינו שזו צוואתו/ה וחתם/ה עליה בפנינו. אין אנו ובני זוגנו זוכים על פי צוואה זו.', '',
      'עד 1: שם ______________ ת"ז ______________ חתימה ______________',
      'עד 2: שם ______________ ת"ז ______________ חתימה ______________');
    doc.textContent = lines.join('\n');
    status('הטיוטה מוכנה. לתוקף: להעתיק כולה בכתב יד, או לחתום בפני שני עדים.');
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
