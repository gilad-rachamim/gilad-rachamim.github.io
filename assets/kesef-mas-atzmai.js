/* מחשבון מס לעצמאי 2026 - הערכה בלבד. הכול מחושב בדפדפן, שום נתון לא נשלח. */
(function (root) {
  /* נתוני 2026 (לוח ניכויים של רשות המסים, ביטוח לאומי, כל-זכות). עדכון שנתי = החלפת הטבלה הזו. */
  var Y = {
    brackets: [[84120, .10], [120720, .14], [228000, .20], [301200, .31], [560280, .35], [Infinity, .47]],
    surFrom: 721560, sur: .03,
    point: 2904,
    niLow: 92436, niMax: 622920, niMin: 41304,
    ni1: .0447, ni2: .1283, he1: .0323, he2: .0517, niDeduct: .52,
    penIncome: 232800, penDed: .11, penCredit: .055, penCreditCap: 11640, penCreditRate: .35,
    ksIncome: 293397, ksRate: .045,
    osekPatur: 122833
  };

  function incomeTax(x) {
    var t = 0, prev = 0, i;
    for (i = 0; i < Y.brackets.length; i++) {
      if (x > prev) t += (Math.min(x, Y.brackets[i][0]) - prev) * Y.brackets[i][1];
      prev = Y.brackets[i][0];
    }
    if (x > Y.surFrom) t += (x - Y.surFrom) * Y.sur;
    return t;
  }

  /* בסיס ביטוח לאומי: הרווח (אחרי ניכוי פנסיה) פחות 52% מדמי הביטוח הלאומי על אותו בסיס (בלי בריאות). */
  function bituach(income) {
    if (income <= 0) return { base: 0, ni: 0, health: 0 };
    var B = Y.niLow, k = Y.niDeduct, x = income / (1 + k * Y.ni1);
    if (x > B) x = (income + k * B * (Y.ni2 - Y.ni1)) / (1 + k * Y.ni2);
    x = Math.max(Y.niMin, Math.min(x, Y.niMax));
    var low = Math.min(x, B), high = Math.max(0, x - B);
    return { base: x, ni: low * Y.ni1 + high * Y.ni2, health: low * Y.he1 + high * Y.he2 };
  }

  /* חישוב לחלוקה נתונה של ההפקדה לפנסיה: ded = החלק שמנוכה, השאר מקבל זיכוי. */
  function once(profit, points, pension, keren, ded) {
    var b = bituach(profit - ded);
    var ks = Math.min(keren, Y.ksRate * Math.min(profit, Y.ksIncome));
    var taxable = Math.max(0, profit - ded - ks - Y.niDeduct * b.ni);
    var gross = incomeTax(taxable);
    var pointsVal = Math.min(gross, points * Y.point);
    var creditDep = Math.max(0, Math.min(pension - ded, Y.penCredit * Math.min(profit, Y.penIncome), Y.penCreditCap));
    var penVal = Math.min(gross - pointsVal, creditDep * Y.penCreditRate);
    var tax = gross - pointsVal - penVal;
    return {
      taxable: taxable, gross: gross, pointsValue: pointsVal, pensionCredit: penVal,
      pensionDeduction: ded, kerenDeduction: ks, tax: tax, ni: b.ni, health: b.health, niBase: b.base,
      total: tax + b.ni + b.health
    };
  }

  function calc(o) {
    var profit = Math.max(0, +o.profit || 0), points = Math.max(0, +o.points || 0);
    var pension = Math.max(0, +o.pension || 0), keren = Math.max(0, +o.keren || 0);
    if (!profit) return { profit: 0, tax: 0, ni: 0, health: 0, total: 0, netAfterTax: 0, net: 0, pension: pension, keren: keren, effective: 0, taxable: 0, gross: 0, pointsValue: 0, pensionCredit: 0, pensionDeduction: 0, kerenDeduction: 0, niBase: 0 };
    var maxDed = Math.min(pension, Y.penDed * Math.min(profit, Y.penIncome));
    var cands = [maxDed, Math.max(0, Math.min(maxDed, pension - Math.min(Y.penCredit * Math.min(profit, Y.penIncome), Y.penCreditCap)))], i;
    for (i = 0; i <= 400; i++) cands.push(maxDed * i / 400);
    var best = null;
    for (i = 0; i < cands.length; i++) {
      var r = once(profit, points, pension, keren, cands[i]);
      if (!best || r.total < best.total - 1e-9) best = r;
    }
    best.profit = profit; best.pension = pension; best.keren = keren;
    best.netAfterTax = profit - best.total;
    best.net = best.netAfterTax - pension - keren;
    best.effective = best.total / profit;
    return best;
  }

  /* ההפקדה המרבית שעוד נותנת הטבת מס, וכמה היא חוסכת לעומת בלי הפקדות. */
  function maxBenefit(profit, points) {
    var p = Math.max(0, +profit || 0), inc = Math.min(p, Y.penIncome);
    var pension = Y.penDed * inc + Math.min(Y.penCredit * inc, Y.penCreditCap);
    var keren = Y.ksRate * Math.min(p, Y.ksIncome);
    var none = calc({ profit: p, points: points }), full = calc({ profit: p, points: points, pension: pension, keren: keren });
    var onlyKs = calc({ profit: p, points: points, keren: keren });
    return { pension: pension, keren: keren, saving: none.total - full.total, savingKeren: none.total - onlyKs.total };
  }

  /* כמה מהשקל הבא הולך למס וביטוח לאומי */
  function marginal(o) {
    var a = calc(o), b = calc({ profit: (+o.profit || 0) + 1000, points: o.points, pension: o.pension, keren: o.keren });
    return Math.max(0, (b.total - a.total) / 1000);
  }

  var api = { Y: Y, incomeTax: incomeTax, bituach: bituach, calc: calc, maxBenefit: maxBenefit, marginal: marginal };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.MasAtzmai = api;

  var doc = root.document, el = doc.getElementById('ma-profit');
  if (!el) return;
  function $(i) { return doc.getElementById(i); }
  function num(i) { var v = parseFloat(String($(i).value).replace(/[,\s₪]/g, '')); return isFinite(v) && v > 0 ? v : 0; }
  function sh(v) { return '₪' + Math.round(v).toLocaleString('he-IL'); }
  function pct(v) { return (Math.round(v * 1000) / 10) + '%'; }
  var KEY = 'kelim_mas_atzmai', IDS = ['ma-profit', 'ma-points', 'ma-pension', 'ma-keren', 'ma-revenue'];
  var period = 'year', summary = '';
  root.hkResult = function () { return summary; };  /* תמצית לכפתור הווטסאפ בדף ממותג */

  function pressed(group, attr, val) {
    [].forEach.call(doc.querySelectorAll('#' + group + ' button'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute(attr) === val)); });
  }

  function run() {
    var m = period === 'month' ? 12 : 1;
    var o = { profit: num('ma-profit') * m, points: num('ma-points'), pension: num('ma-pension') * m, keren: num('ma-keren') * m };
    if (!o.profit) { $('ma-out').hidden = true; summary = ''; return; }
    var r = calc(o), revenue = num('ma-revenue') * m || o.profit;
    var share = r.total / Math.max(revenue, o.profit);
    $('ma-net-m').textContent = sh(r.net / 12);
    $('ma-net-y').textContent = sh(r.net) + ' בשנה';
    $('ma-total').textContent = sh(r.total);
    $('ma-eff').textContent = pct(r.effective);
    $('ma-marg').textContent = pct(marginal(o));
    var rows = [['tax', r.tax], ['ni', r.ni], ['he', r.health], ['sum', r.total], ['pen', r.pension], ['ks', r.keren], ['net', r.net]];
    rows.forEach(function (x) { $('ma-' + x[0] + '-y').textContent = sh(x[1]); $('ma-' + x[0] + '-m').textContent = sh(x[1] / 12); });
    var whole = o.profit || 1;
    [['tax', r.tax], ['bl', r.ni + r.health], ['save', r.pension + r.keren], ['net', Math.max(0, r.net)]].forEach(function (x) {
      $('ma-bar-' + x[0]).style.width = Math.max(0, Math.min(100, x[1] / whole * 100)) + '%';
    });
    $('ma-aside').textContent = Math.ceil(share * 100) + '%';
    $('ma-aside-ex').textContent = 'מכל 1,000 ₪ שנכנסים (בלי מע״מ) לשים בצד בערך ' + sh(Math.ceil(share * 100) * 10) + ' למס ולביטוח לאומי.';
    $('ma-aside-m').textContent = 'בממוצע ' + sh(r.total / 12) + ' בחודש.';
    $('ma-d-taxable').textContent = sh(r.taxable);
    $('ma-d-gross').textContent = sh(r.gross);
    $('ma-d-points').textContent = sh(r.pointsValue);
    $('ma-d-pcredit').textContent = sh(r.pensionCredit);
    $('ma-d-pded').textContent = sh(r.pensionDeduction);
    $('ma-d-ksded').textContent = sh(r.kerenDeduction);
    $('ma-d-nibase').textContent = sh(r.niBase);

    var mb = maxBenefit(o.profit, o.points), now = r.total, none = calc({ profit: o.profit, points: o.points }).total;
    var full = calc({ profit: o.profit, points: o.points, pension: Math.max(o.pension, mb.pension), keren: Math.max(o.keren, mb.keren) }).total;
    var extra = now - full, tip = $('ma-tip');
    if (extra >= 50) {
      var addP = Math.max(0, mb.pension - o.pension), addK = Math.max(0, mb.keren - o.keren), parts = [];
      if (addP >= 1) parts.push('עוד ' + sh(addP) + ' לפנסיה');
      if (addK >= 1) parts.push('עוד ' + sh(addK) + ' לקרן השתלמות');
      tip.textContent = 'אפשר לחסוך עד ' + sh(extra) + ' בשנה: ' + parts.join(' ו') + '. ההפקדות צריכות להיכנס עד 31 בדצמבר, והכסף נשאר שלכם בחיסכון.';
    } else if (none - now >= 50) {
      tip.textContent = 'כל הכבוד: ההפקדות שלכם כבר חוסכות ' + sh(none - now) + ' בשנה, וניצלתם כמעט את כל ההטבה.';
    } else {
      tip.textContent = 'ברווח הזה הפקדה לפנסיה או לקרן השתלמות כמעט לא מקטינה את התשלום, אבל היא עדיין חיסכון, ולעצמאי יש גם חובת הפקדה לפנסיה.';
    }
    var op = $('ma-patur');
    op.hidden = !(num('ma-revenue') * m > Y.osekPatur);
    summary = 'מס לעצמאי 2026 (הערכה): רווח ' + sh(o.profit) + ' בשנה, מס הכנסה ' + sh(r.tax) + ', ביטוח לאומי ובריאות ' + sh(r.ni + r.health) + ', נטו ' + sh(r.net / 12) + ' בחודש.';
    $('ma-out').hidden = false;
    try { root.localStorage.setItem(KEY, JSON.stringify({ per: period, v: IDS.map(function (i) { return $(i).value; }) })); } catch (e) {}
  }

  function setPeriod(p, convert) {
    if (p === period) return;
    if (convert) ['ma-profit', 'ma-pension', 'ma-keren', 'ma-revenue'].forEach(function (i) {
      var v = num(i); if (v) $(i).value = String(Math.round(p === 'month' ? v / 12 : v * 12));
    });
    period = p; pressed('ma-period', 'data-p', p);
    [].forEach.call(doc.querySelectorAll('.ma-per'), function (s) { s.textContent = p === 'month' ? 'לחודש' : 'לשנה'; });
  }

  try {
    var s = JSON.parse(root.localStorage.getItem(KEY) || 'null');
    if (s && s.v) { setPeriod(s.per === 'month' ? 'month' : 'year', false); IDS.forEach(function (i, n) { $(i).value = s.v[n] || ''; }); pressed('ma-pts', 'data-v', s.v[1]); }
  } catch (e) {}
  IDS.forEach(function (i) { $(i).addEventListener('input', function () { if (i === 'ma-points') pressed('ma-pts', 'data-v', $(i).value); run(); }); });
  [].forEach.call(doc.querySelectorAll('#ma-period button'), function (b) { b.addEventListener('click', function () { setPeriod(b.getAttribute('data-p'), true); run(); }); });
  [].forEach.call(doc.querySelectorAll('#ma-pts button'), function (b) { b.addEventListener('click', function () { $('ma-points').value = b.getAttribute('data-v'); pressed('ma-pts', 'data-v', $('ma-points').value); run(); }); });
  [].forEach.call(doc.querySelectorAll('#ma-quick button'), function (b) { b.addEventListener('click', function () { setPeriod('year', true); $('ma-profit').value = b.getAttribute('data-v'); $('ma-revenue').value = ''; run(); }); });
  var copy = $('ma-copy');
  if (copy) copy.addEventListener('click', function () {
    var text = summary + (doc.body.getAttribute('data-brand') ? '' : ' https://hakelim.com/kesef/mas-atzmai/');
    var done = function (msg) { $('ma-copied').textContent = msg; };
    if (root.navigator.clipboard) root.navigator.clipboard.writeText(text).then(function () { done('הועתק ✓'); }, function () { done('לא הצלחנו להעתיק'); });
    else done('הדפדפן לא תומך בהעתקה');
  });
  run();
})(typeof window !== 'undefined' ? window : this);
