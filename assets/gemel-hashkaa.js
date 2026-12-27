(function () {
  'use strict';
  var root = document.querySelector('[data-g108a]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var all = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
  var CAP = 83641, AGE_FREE = 60, MAX_FEE = 1.05, MAX_DEPFEE = 4;
  var way = 'lump';
  var shek = function (n) { return '\u200E' + Math.round(n).toLocaleString('he-IL') + ' ₪'; };

  /* [מפתח, שם, מינימום, מקסימום] */
  var FIELDS = [
    ['month', 'הפקדה חודשית', 0, 10000000], ['once', 'הפקדה חד-פעמית', 0, 100000000], ['bal', 'צבירה קיימת', 0, 100000000],
    ['years', 'מספר השנים', 1, 60], ['ret', 'תשואה שנתית', -20, 30], ['fee', 'דמי ניהול מהצבירה', 0, 5],
    ['dfee', 'דמי ניהול מהפקדה', 0, 20], ['inf', 'אינפלציה שנתית', 0, 30], ['age', 'הגיל היום', 0, 120], ['coef', 'מקדם הקצבה', 100, 400]
  ];

  function read() {
    var v = {}, bad = [];
    FIELDS.forEach(function (f) {
      var el = $('[data-g108a-' + f[0] + ']');
      var s = String(el.value).replace(/[,\s₪%]/g, '');
      var n = s === '' ? NaN : Number(s);
      var ok = isFinite(n) && n >= f[2] && n <= f[3];
      el.setAttribute('aria-invalid', String(!ok));
      if (!ok) bad.push(f[1] + (s === '' ? ' (ריק)' : ' (בין ' + f[2] + ' ל-' + f[3].toLocaleString('he-IL') + ')'));
      v[f[0]] = n;
    });
    var c = $('[data-g108a-cost]');
    var cs = String(c.value).replace(/[,\s₪]/g, '');
    v.cost = cs === '' ? v.bal : Number(cs);
    var okc = isFinite(v.cost) && v.cost >= 0;
    c.setAttribute('aria-invalid', String(!okc));
    if (!okc) bad.push('כמה מהצבירה הפקדתם (מספר חיובי, או ריק)');
    if (!bad.length && v.month + v.once + v.bal === 0) bad.push('הזינו לפחות סכום אחד: הפקדה חודשית, חד-פעמית או צבירה');
    return { v: v, bad: bad };
  }

  function clear() {
    $('[data-g108a-rows]').textContent = '';
    ['cap', 'note'].forEach(function (k) { $('[data-g108a-' + k + ']').textContent = ''; });
    $('[data-g108a-sub]').textContent = '';
  }

  function run() {
    var r = read(), v = r.v;
    var out = $('[data-g108a-total]');
    if (r.bad.length) {
      clear();
      out.textContent = '—';
      $('[data-g108a-err]').textContent = 'בדקו את השדות: ' + r.bad.join(' · ');
      return;
    }
    $('[data-g108a-err]').textContent = '';
    var n = Math.round(v.years * 12);
    var g = Math.pow(1 + (v.ret - v.fee) / 100, 1 / 12), p = Math.pow(1 + v.inf / 100, 1 / 12);
    var keep = 1 - v.dfee / 100;
    var bal = v.bal + v.once * keep, basis = v.cost + v.once;
    for (var i = 0; i < n; i++) {
      bal = bal * g + v.month * keep;
      basis = basis * p + v.month;
    }
    var put = v.cost + v.once + v.month * n;
    var tax = Math.max(bal - basis, 0) * 0.25;
    var net = bal - tax;
    var endAge = v.age + v.years;
    var wait = Math.max(AGE_FREE - endAge, 0);
    var pot = bal * Math.pow(g, Math.round(wait * 12));
    var pension = pot / v.coef;
    var rows = [['סך ההפקדות שלכם', put], ['שווי בקופה בסוף התקופה (לפני מס)', bal]];
    if (way === 'lump') {
      out.textContent = shek(net);
      $('[data-g108a-sub]').textContent = 'בסכום אחד, בגיל ' + Math.round(endAge) + ', אחרי מס';
      rows.push(['רווח ריאלי לצורך מס', Math.max(bal - basis, 0)], ['מס רווחי הון 25%', tax], ['נשאר לכם אחרי מס', net]);
    } else {
      out.textContent = shek(pension) + ' בחודש';
      $('[data-g108a-sub]').textContent = 'קצבה פטורה ממס מגיל ' + Math.round(Math.max(endAge, AGE_FREE)) + ' (אומדן)';
      if (wait > 0) rows.push(['שווי בגיל 60, בלי הפקדות נוספות', pot]);
      rows.push(['קצבה חודשית משוערת', pension], ['מס שנחסך לעומת משיכה בסכום אחד היום', tax]);
    }
    var tbody = $('[data-g108a-rows]');
    tbody.textContent = '';
    rows.forEach(function (x) {
      var tr = document.createElement('tr'), th = document.createElement('th'), td = document.createElement('td');
      th.scope = 'row'; th.textContent = x[0]; td.textContent = shek(x[1]);
      tr.appendChild(th); tr.appendChild(td); tbody.appendChild(tr);
    });

    var yearly = v.month * 12, first = yearly + v.once, warn = [];
    if (first > CAP) warn.push('ההפקדות בשנה הראשונה (' + shek(first) + ') עוברות את התקרה השנתית, ' + shek(CAP) + '. אי אפשר להפקיד את העודף: פצלו לשתי שנים או הקטינו.');
    if (yearly > CAP) warn.push('גם ההפקדה החודשית לבדה (' + shek(yearly) + ' בשנה) גבוהה מהתקרה, ולכן התוצאה גבוהה ממה שאפשר בפועל.');
    if (v.fee > MAX_FEE) warn.push('דמי הניהול מהצבירה גבוהים מהמקסימום המותר, 1.05%.');
    if (v.dfee > MAX_DEPFEE) warn.push('דמי הניהול מההפקדה גבוהים מהמקסימום המותר, 4%.');
    $('[data-g108a-cap]').textContent = warn.join(' ');

    var note;
    if (way === 'lump') note = endAge >= AGE_FREE ? 'כבר תהיו מעל גיל 60: בדקו את לשונית הקצבה, שם אין מס.' : 'אפשר למשוך בכל גיל. אם תמתינו לגיל 60 ותמשכו כקצבה, לא יהיה מס.';
    else note = (wait > 0 ? 'בסוף התקופה תהיו בני ' + Math.round(endAge) + ', ולכן חישבנו המתנה של ' + Math.round(wait) + ' שנים עד גיל 60. ' : '') + 'הקצבה = השווי חלקי המקדם (' + v.coef + '). המקדם בפועל נקבע בקופה שמשלמת את הקצבה.';
    $('[data-g108a-note]').textContent = note;
  }

  function setWay(w) {
    way = w;
    all('[data-g108a-way]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-g108a-way') === w)); });
    run();
  }

  root.addEventListener('input', run);
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-g108a-way')) setWay(b.getAttribute('data-g108a-way'));
    if (b.hasAttribute('data-g108a-copy')) {
      var st = $('[data-status]');
      if ($('[data-g108a-err]').textContent) { st.textContent = 'תקנו את השדות לפני ההעתקה'; return; }
      var rows = all('[data-g108a-rows] tr').map(function (tr) { return tr.cells[0].textContent + ': ' + tr.cells[1].textContent; });
      var text = 'מחשבון קופת גמל להשקעה\n' + $('[data-g108a-total]').textContent + ' – ' + $('[data-g108a-sub]').textContent + '\n' + rows.join('\n') + '\nhttps://hakelim.com/kesef/kupat-gemel-lehashkaa/';
      var fail = function () { st.textContent = 'ההעתקה לא הצליחה בדפדפן הזה'; };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { st.textContent = 'הסיכום הועתק'; }, fail);
      else fail();
    }
    if (b.hasAttribute('data-g108a-print')) window.print();
  });
  run();
})();
