/* גל 98: הכל נשאר בדפדפן, בלי שמירה */
(function () {
  var box = document.querySelector('[data-gal98]');
  if (!box) return;
  var q = function (n) { return box.querySelector('[data-gal98-' + n + ']'); };
  var val = function (n) { return q(n).value.trim(); };
  var out = q('out'), status = q('status');
  var say = function (t) { status.textContent = t; };
  var kind = box.getAttribute('data-gal98');
  var example = { since: 'לפני כשבועיים', what: 'כאן כותבים במילים שלכם מה שמתם לב אליו, מתי זה קורה ומה משפיע על זה', meds: 'שם התרופה או התוסף ומתי לוקחים', own: 'האם צריך בדיקות?' };

  function visit() {
    var lines = ['דף לביקור אצל איש מקצוע – ' + box.getAttribute('data-topic'), ''];
    lines.push('ממתי: ' + (val('since') || '—'));
    lines.push('מה שמתי לב אליו: ' + (val('what') || '—'));
    lines.push('תרופות ותוספים: ' + (val('meds') || '—'));
    lines.push('', 'שאלות שאני רוצה לשאול:');
    var n = 0;
    box.querySelectorAll('[data-gal98-q]').forEach(function (c) { if (c.checked) lines.push(++n + '. ' + c.value); });
    if (val('own')) lines.push(++n + '. ' + val('own'));
    if (!n) lines.push('—');
    return lines.join('\n');
  }

  function cost() {
    var v = {}, bad = false;
    ['people', 'nights', 'bed', 'days', 'food', 'guide', 'extra'].forEach(function (k) {
      v[k] = Number(q(k).value || 0);
      if (!isFinite(v[k]) || v[k] < 0) bad = true;
    });
    if (bad || v.people < 1) return 'כתבו מספר משתתפים (לפחות 1) וסכומים שאינם שליליים.';
    var bed = v.people * v.nights * v.bed, food = v.people * v.days * v.food, total = bed + food + v.guide + v.extra;
    var f = function (x) { return Math.round(x).toLocaleString('he-IL') + ' ₪'; };
    return ['לינה: ' + f(bed), 'אוכל: ' + f(food), 'הנחיה: ' + f(v.guide), 'הוצאות נוספות: ' + f(v.extra), '',
      'סך הכל: ' + f(total), 'לכל משתתף (' + v.people + '): ' + f(total / v.people)].join('\n');
  }

  var make = kind === 'cost' ? cost : visit;
  q('make').addEventListener('click', function () { out.textContent = make(); say('הדף מעודכן.'); });
  q('copy').addEventListener('click', function () {
    var t = out.textContent;
    if (!navigator.clipboard) { say('אפשר לסמן את הטקסט ולהעתיק ידנית.'); return; }
    navigator.clipboard.writeText(t).then(function () { say('הועתק.'); }, function () { say('אפשר לסמן את הטקסט ולהעתיק ידנית.'); });
  });
  q('print').addEventListener('click', function () {
    document.body.classList.add('g98-print');
    window.print();
    document.body.classList.remove('g98-print');
  });
  q('clear').addEventListener('click', function () {
    box.querySelectorAll('input, textarea').forEach(function (e) { if (e.type === 'checkbox') e.checked = false; else e.value = ''; });
    out.textContent = '';
    say('נוקה.');
  });
  var ex = q('example');
  ex.addEventListener('click', function () {
    if (kind === 'cost') {
      var d = { people: 20, nights: 2, bed: 250, days: 3, food: 120, guide: 4000, extra: 1000 };
      Object.keys(d).forEach(function (k) { q(k).value = d[k]; });
    } else {
      Object.keys(example).forEach(function (k) { q(k).value = example[k]; });
      box.querySelectorAll('[data-gal98-q]').forEach(function (c, i) { c.checked = i < 3; });
    }
    out.textContent = make();
    say('זו דוגמה. מחליפים בפרטים שלכם.');
  });
  ex.click();
})();
