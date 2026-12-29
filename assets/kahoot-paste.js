// "מדביקים שאלות, מקבלים קובץ Kahoot" (/limudim/kahoot/): טקסט מוורד או מווטסאפ -> אותה רשימת שאלות ואותו קובץ אקסל.
(function () {
  'use strict';
  var MARK = '(?:\\*|✓|✔|✅|☑|\\(נכון\\)|\\(התשובה הנכונה\\))';
  var HEAD = new RegExp('^\\s*' + MARK + '\\s*'), TAIL = new RegExp('\\s*' + MARK + '\\s*$');
  var BULLET = /^(?:[-–—•▪●○◦·]\s*|\(?([א-ו]|[a-fA-F]|\d{1,2})\s*[.)\]:]\s+|([א-ו]|[a-fA-F])\s*-\s+)/;
  var QWORD = /^שאלה(?:\s*(?:מס(?:פר|')\s*)?\d+)?\s*[.):\-]\s*/;
  var NUM = /^(\d{1,3})\s*[.)\-:]\s+/;
  var ANSLINE = /^(?:ה?תשובה(?:\s+ה?נכונה)?)\s*[:\-]\s*(.+)$/;

  function clean(l) {
    return l.replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFE0F\uFEFF]/g, '').replace(/\u00A0/g, ' ')
      .replace(/^\s*\[\d{1,2}[\/.]\d{1,2}[^\]]*\]\s*[^:]{1,40}:\s*/, '')       // [25/12/2026, 12:03] שם:
      .replace(/^\s*\[\d{1,2}:\d{2}[^\]]*\]\s*[^:]{1,40}:\s*/, '')             // [12:03, 25/12/2026] שם:
      .replace(/^\s*\d{1,2}[\/.]\d{1,2}[\/.]\d{2,4},? \d{1,2}:\d{2}(?::\d{2})? - [^:]{1,40}:\s*/, '') // קובץ ייצוא
      .trim();
  }
  // מסיר סימוני "נכון" ותבליט, בכל סדר ("*ב. ירושלים*", "ב. ✓ ירושלים")
  function strip(l) {
    var ok = false, mark = '', num = 0, again = true;
    while (again) {
      again = false;
      if (HEAD.test(l)) { l = l.replace(HEAD, ''); ok = true; again = true; }
      if (TAIL.test(l)) { l = l.replace(TAIL, ''); ok = true; again = true; }
      var x = /^[✗✘❌☐]\s*/.exec(l); if (x) { l = l.slice(x[0].length); again = true; }
      var b = !mark && BULLET.exec(l);
      if (b && l.length > b[0].length) { var k = b[1] || b[2]; mark = !k ? 'dot' : /\d/.test(k) ? 'num' : 'abc'; if (mark === 'num') num = +k; l = l.slice(b[0].length); again = true; }
    }
    return { s: l.trim(), ok: ok, mark: mark, num: num };
  }
  // מחזיר {qs: [{q, a:[4], c}], notes: [הערות בעברית]}
  function parse(text) {
    var qs = [], notes = [], cur = null, blank = false;
    function start(s, num) { cur = { q: s, a: [], ok: [], marks: [], num: num, key: '' }; qs.push(cur); }
    String(text || '').split(/\r\n|\r|\n/).forEach(function (raw) {
      var l = clean(raw); if (!l) { blank = true; return; }
      var bare = l.replace(HEAD, '').replace(TAIL, '').trim();
      var qw = QWORD.exec(bare), nm = NUM.exec(bare), al = ANSLINE.exec(bare);
      if (al && cur && cur.a.length) { cur.key = al[1].trim(); blank = false; return; }
      var x = strip(l), question = false, num = 0, qtext = bare;
      if (qw && bare.length > qw[0].length) { question = true; qtext = bare.slice(qw[0].length); }
      else {
        if (nm) { num = +nm[1]; qtext = bare.slice(nm[0].length); }
        var endsQ = /[?؟:]$/.test(qtext), lettered = x.mark === 'abc' || x.mark === 'dot';
        if (!cur) question = true;
        else if (lettered) question = false;
        else if (endsQ && !(x.ok && !num)) question = true;
        else if (cur.a.length >= 2) {
          var nextNum = num && cur.num && num === cur.num + 1 && !(cur.marks[cur.marks.length - 1] === 'num' && x.num === cur.lastNum + 1);
          var unmarkedList = cur.marks[0] === 'abc' || cur.marks[0] === 'dot';
          question = !!nextNum || (num && unmarkedList) || (blank && !x.mark && (cur.marks[0] ? true : !x.ok)) || (unmarkedList && !x.mark && !x.ok) || cur.a.length >= 4 && !x.ok;
        }
      }
      blank = false;
      if (question) { start(qtext.replace(HEAD, '').replace(TAIL, '').trim(), num); return; }
      cur.a.push(x.s); cur.ok.push(x.ok); cur.marks.push(x.mark); cur.lastNum = x.num;
    });
    var out = qs.map(function (it, i) {
      var n = i + 1, c = it.ok.indexOf(true);
      if (c < 0 && it.key) {
        var k = it.key.replace(/[.)\s]+$/, ''), at = 'אבגד'.indexOf(k); if (at < 0 || k.length !== 1) at = /^[1-4]$/.test(k) ? +k - 1 : it.a.indexOf(k);
        if (at >= 0 && at < it.a.length) c = at;
      }
      var a = it.a.slice(), many = it.ok.filter(Boolean).length > 1;
      if (a.length > 4) {
        notes.push('בשאלה ' + n + ' יש ' + a.length + ' תשובות, ו-Kahoot מקבל עד 4. נשארו 4, כולל הנכונה.');
        var right = c >= 0 ? a[c] : null; a = a.slice(0, 4);
        if (c >= 4) { a[3] = right; c = 3; }
      }
      if (many) notes.push('בשאלה ' + n + ' סומנו כמה תשובות. נלקחה הראשונה.');
      while (a.length < 4) a.push('');
      return { q: it.q, a: a, c: c };
    });
    return { qs: out, notes: notes };
  }

  if (typeof module !== 'undefined') { module.exports = { parse: parse }; return; }

  var $ = function (id) { return document.getElementById(id); };
  var ta = $('kh-paste-t'); if (!ta) return;
  var DEMO = '1. מהי בירת ישראל?\nא. תל אביב\nב. ירושלים *\nג. חיפה\nד. אילת\n\n2. כמה ימים נמשך חג החנוכה?\n✓ שמונה\nשבעה\nשלושה';
  $('kh-paste-demo').addEventListener('click', function () { ta.value = DEMO; $('kh-paste-msg').textContent = 'זו דוגמה. לוחצים "להפוך לקובץ Kahoot".'; });
  $('kh-paste-go').addEventListener('click', function () {
    var msg = $('kh-paste-msg'), r = parse(ta.value);
    if (!r.qs.length) { msg.textContent = 'עוד אין שאלות. הדביקו אותן בתיבה.'; return; }
    if (!window.__khSet) return;
    var ok = window.__khSet(r.qs);
    var head = (r.qs.length === 1 ? 'נקלטה שאלה אחת. ' : 'נקלטו ' + r.qs.length + ' שאלות. ');
    var clean0 = ok && !r.notes.length;
    msg.textContent = head + (r.notes.length ? r.notes.slice(0, 4).join(' ') + ' ' : '') + (clean0 ? 'הקובץ ירד.' : 'בדקו ותקנו ברשימה שלמטה, ואז לחצו "להוריד קובץ ל-Kahoot".');
    if (clean0) $('kh-xlsx').click();
    $('kh-out').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
})();
