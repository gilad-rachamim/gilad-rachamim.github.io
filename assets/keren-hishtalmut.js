(function () {
  'use strict';
  var root = document.querySelector('[data-g105]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var num = function (s) { var v = parseFloat(String($(s).value).replace(/,/g, '')); return isFinite(v) && v >= 0 ? v : NaN; };
  var shek = function (n) { return '‎' + Math.round(n).toLocaleString('he-IL') + ' ₪'; };
  var MONTHS = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];
  var CEIL_SAL = 15712, CEIL_SELF_DEP = 20566, CEIL_SELF_INC = 293397;
  var kind = 'emp';

  function setKind(k) {
    kind = k;
    Array.prototype.forEach.call(root.querySelectorAll('[data-kind]'), function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-kind') === k));
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-only]'), function (e) { e.hidden = e.getAttribute('data-only') !== k; });
    run();
  }

  function freeDate(value) {
    var m = /^(\d{4})-(\d{2})$/.exec(value || '');
    if (!m) return null;
    var y = +m[1], mo = +m[2]; /* ותק נספר מסוף חודש ההפקדה הראשונה */
    return function (years) { var d = new Date(y + years, mo, 1); return MONTHS[d.getMonth()] + ' ' + d.getFullYear(); };
  }

  function run() {
    var years = num('[data-years]'), start = num('[data-start]'), ret = num('[data-ret]'), fee = num('[data-fee]');
    var out = $('[data-total]'), tbody = $('[data-rows]'), note = $('[data-note]'), liquid = $('[data-liquid]');
    var month, exempt, extra = '', boss = 0;
    if (kind === 'emp') {
      var sal = num('[data-sal]'), pe = num('[data-pe]'), pm = num('[data-pm]');
      month = sal * (pe + pm) / 100;
      exempt = sal > 0 ? Math.min(sal, CEIL_SAL) / sal : 1;
      boss = sal * pm / 100;
      if (sal > CEIL_SAL) extra = 'השכר מעל התקרה (15,712 ₪): הפקדת המעסיק על החלק העודף חייבת במס בתלוש, והרווחים עליה חייבים במס 25%.';
      if (pm > 3 * pe) extra += ' חלק המעסיק גדול מפי 3 מחלק העובד, וזה מעבר למותר.';
    } else {
      var dep = num('[data-dep]'), inc = num('[data-inc]'), rate = num('[data-rate]');
      month = dep / 12;
      exempt = dep > 0 ? Math.min(dep, CEIL_SELF_DEP) / dep : 1;
      var ded = Math.min(dep, 0.045 * Math.min(inc, CEIL_SELF_INC));
      if (ded > 0) extra = 'ניכוי מוכר השנה: ' + shek(ded) + '. חיסכון במס משוער לפי מדרגה ' + rate + '%: ' + shek(ded * rate / 100) + '.';
      if (dep > CEIL_SELF_DEP) extra += ' ההפקדה מעל 20,566 ₪ בשנה: הרווחים על העודף חייבים במס 25%.';
    }
    if (isNaN(month) || isNaN(years) || isNaN(start) || isNaN(ret) || isNaN(fee) || years <= 0 || years > 60) {
      out.textContent = 'מלאו את כל השדות (שנים בין 1 ל-60)';
      tbody.textContent = ''; note.textContent = ''; liquid.textContent = '';
      return;
    }
    var n = Math.round(years * 12), r = Math.pow(1 + (ret - fee) / 100, 1 / 12) - 1;
    var bal = start;
    for (var i = 0; i < n; i++) bal = bal * (1 + r) + month;
    var put = start + month * n, gain = bal - put;
    var tax = Math.max(gain, 0) * (1 - exempt) * 0.25;
    out.textContent = shek(bal - tax);
    var rows = [['סך ההפקדות (כולל היתרה של היום)', put]];
    if (kind === 'emp') rows.push(['מתוכן מהמעסיק', boss * n]);
    rows.push(['רווחים אחרי דמי ניהול', gain], ['מס על רווחים מעל התקרה', tax], ['בסוף התקופה, אחרי מס', bal - tax]);
    tbody.textContent = '';
    rows.forEach(function (x) {
      var tr = document.createElement('tr'), th = document.createElement('th'), td = document.createElement('td');
      th.scope = 'row'; th.textContent = x[0]; td.textContent = shek(x[1]);
      tr.appendChild(th); tr.appendChild(td); tbody.appendChild(tr);
    });
    note.textContent = extra;
    var d = freeDate($('[data-first]').value);
    liquid.textContent = d ? 'נזילה לכל מטרה מתחילת ' + d(6) + ' (6 שנים). ללימודים, או בגיל פרישה: מתחילת ' + d(3) + '.' : '';
  }

  root.addEventListener('input', run);
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-kind')) setKind(b.getAttribute('data-kind'));
    if (b.hasAttribute('data-copy')) {
      var rows = Array.prototype.map.call(root.querySelectorAll('[data-rows] tr'), function (tr) {
        return tr.cells[0].textContent + ': ' + tr.cells[1].textContent;
      });
      var text = 'מחשבון קרן השתלמות\n' + rows.join('\n') + '\n' + $('[data-liquid]').textContent + '\nhttps://hakelim.com/kesef/keren-hishtalmut/';
      var st = $('[data-status]');
      navigator.clipboard.writeText(text).then(function () { st.textContent = 'הסיכום הועתק'; }, function () { st.textContent = 'ההעתקה לא הצליחה בדפדפן הזה'; });
    }
    if (b.hasAttribute('data-print')) window.print();
  });
  setKind('emp');
})();
