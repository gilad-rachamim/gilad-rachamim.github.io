/* "אישור שליחה שלי" (בדף החלופה לפקס): רישום אישי של מה שנשלח, לאן ומתי. נשמר רק בטלפון (HKResult.log).
   זה לא אישור קבלה. תעודת הזהות לא נרשמת, ואם הוקלדה גם בשדה אחר היא מוסרת משם. */
(function (root) {
  'use strict';
  var ID = 'fax-ishur', PAGE = 'https://hakelim.com/kelim/machshev/fax/';
  var NOTE = 'רישום אישי, לא אישור קבלה.';
  var LABELS = [['dest', 'אל'], ['fax', 'מספר פקס'], ['email', 'מייל'], ['subj', 'נושא'], ['ref', 'מספר תיק או פנייה'], ['way', 'דרך שליחה'], ['num', 'אסמכתא'], ['file', 'הקובץ']];

  // מוציא את ת"ז (כפי שהוקלדה, גם עם מקפים או רווחים, עם או בלי אפסים בהתחלה) מטקסט חופשי
  function scrub(s, id) {
    var d = String(id || '').replace(/\D/g, '').replace(/^0+/, '');
    s = String(s || '').trim();
    if (d.length < 5) return s;
    return s.replace(new RegExp('(^|\\D)(?:0[ \\-]?)*' + d.split('').join('[ \\-]?') + '(?!\\d)', 'g'), '$1(ת״ז הוסרה)');
  }
  function record(f, id) {
    var d = {};
    LABELS.forEach(function (l) { var v = scrub(f[l[0]], id); if (v) d[l[0]] = v; });
    // שדה החיפוש של הפקס מקבל גם שם של משרד: נרשם רק אם זה מספר
    if (d.fax && d.fax.replace(/\D/g, '').length < 5) delete d.fax;
    if (d.file) d.file = d.file.replace(/^הקובץ מוכן:\s*/, '');
    return d.dest || d.fax || d.email ? d : null;
  }
  function lines(d) { return LABELS.filter(function (l) { return d[l[0]]; }).map(function (l) { return [l[1], d[l[0]]]; }); }

  if (typeof module === 'object' && module.exports) { module.exports = { scrub: scrub, record: record, lines: lines }; return; }

  var $ = function (id) { return document.getElementById(id); };
  var H = root.HKResult, go = $('fx-log-go'), box = $('fx-log-list');
  if (!go || !box || !H) return;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function val(id) { var e = $(id); return e ? (e.value !== undefined ? e.value : e.textContent) : ''; }
  function text(x) { return 'אישור שליחה שלי – ' + H.date(x.at) + '\n' + lines(x.d).map(function (l) { return l[0] + ': ' + l[1]; }).join('\n') + '\n' + NOTE + '\n' + PAGE; }
  function html(x) {
    return lines(x.d).map(function (l) { return '<li><b>' + esc(l[0]) + ':</b> <bdi>' + esc(l[1]) + '</bdi></li>'; }).join('');
  }
  function draw() {
    var all = H.list(ID);
    box.textContent = '';
    all.forEach(function (x) {
      var el = document.createElement('div'); el.className = 'pd-box';
      el.style.overflowWrap = 'anywhere';
      el.innerHTML = '<p class="pd-big">' + esc(H.date(x.at)) + '</p><ul style="list-style:none;padding:0;margin:0">' + html(x) + '</ul><div></div>';
      H.bar(el.lastChild, {
        id: ID, tool: 'machshev_fax', title: 'אישור שליחה שלי', text: function () { return text(x); },
        sheet: function () { return '<h1>אישור שליחה שלי</h1><p>' + esc(H.date(x.at)) + '</p><ul>' + html(x) + '</ul><p><b>' + NOTE + '</b></p><p>' + PAGE + '</p>'; }
      });
      box.appendChild(el);
    });
    if (all.length) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-line btn-sm'; b.textContent = 'למחוק את כל הרישומים'; b.style.marginTop = '.8rem';
      b.addEventListener('click', function () { if (window.confirm('למחוק את כל רישומי השליחה מהטלפון?')) { H.remove(ID + ':log'); $('fx-log-msg').textContent = ''; draw(); } });
      box.appendChild(b);
    }
  }
  go.addEventListener('click', function () {
    var d = record({
      dest: val('fx-dest'), fax: val('fx-fax'), email: val('fx-email'), subj: val('fx-subj'), ref: val('fx-ref'),
      way: val('fx-log-way'), num: val('fx-log-num'), file: $('fx-out') && !$('fx-out').hidden ? val('fx-size') : ''
    }, val('fx-id'));
    var m = $('fx-log-msg');
    if (!d) { m.className = 'pd-err'; m.textContent = 'כתבו למעלה לאן שלחתם: שם המשרד (בשדה "אל"), מספר הפקס או המייל.'; return; }
    if (!H.log(ID, d)) { m.className = 'pd-err'; m.textContent = 'הדפדפן לא מאפשר לשמור. צלמו את המסך כדי לזכור את הפרטים.'; return; }
    m.className = 'pd-ok'; m.textContent = 'נרשם ✓ ' + NOTE;
    $('fx-log-num').value = '';
    draw();
    if (window.toolUsed) window.toolUsed('machshev_fax', { how: 'ishur' });
  });
  draw();
})(typeof window !== 'undefined' ? window : this);
