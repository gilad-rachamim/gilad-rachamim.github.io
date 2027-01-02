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
    ee1: .0104, ee2: .07,
    donMin: 207, donMax: 10354816, donRate: .35, donShare: .30,
    eilatRate: .10, eilatCap: 268560,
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

  /* בסיס ביטוח לאומי לעסק: הרווח (אחרי ניכוי פנסיה) פחות 52% מדמי הביטוח הלאומי על אותו בסיס (בלי בריאות).
     כשיש גם משכורת, היא תופסת קודם את המדרגה המופחתת ואת תקרת ההכנסה. */
  function bituach(income, salary) {
    var s = Math.max(0, salary || 0), B = Math.max(0, Y.niLow - s), cap = Math.max(0, Y.niMax - s);
    if (income <= 0 || !cap) return { base: 0, ni: 0, health: 0 };
    var k = Y.niDeduct, x = income / (1 + k * Y.ni1);
    if (x > B) x = (income + k * B * (Y.ni2 - Y.ni1)) / (1 + k * Y.ni2);
    x = Math.max(x, Y.niMin - s);
    x = Math.min(x, cap);
    var low = Math.min(x, B), high = Math.max(0, x - B);
    return { base: x, ni: low * Y.ni1 + high * Y.ni2, health: low * Y.he1 + high * Y.he2 };
  }

  /* חלק העובד בביטוח לאומי ובריאות על משכורת (יורד בתלוש) */
  function bituachSachir(salary) {
    var x = Math.min(Math.max(0, salary || 0), Y.niMax), low = Math.min(x, Y.niLow), high = x - low;
    return { ni: low * Y.ee1 + high * Y.ee2, health: low * Y.he1 + high * Y.he2 };
  }

  /* מס אחרי זיכויים, לפי הסדר: נקודות, יישוב מזכה, פנסיה, תרומות. הזיכוי לא עובר את המס. */
  function taxFor(taxable, c, pensionDep) {
    var gross = incomeTax(taxable), left = gross;
    function take(v) { var t = Math.max(0, Math.min(left, v)); left -= t; return t; }
    var pointsVal = take(c.points * Y.point);
    var settle = take(c.settleRate * Math.min(taxable, c.settleCap));
    var pen = take(pensionDep * Y.penCreditRate);
    var don = c.donation >= Y.donMin ? take(Y.donRate * Math.min(c.donation, Y.donShare * taxable, Y.donMax)) : 0;
    return { gross: gross, pointsValue: pointsVal, settlementCredit: settle, pensionCredit: pen, donationCredit: don, tax: left };
  }

  /* חישוב לחלוקה נתונה של ההפקדה לפנסיה: ded = החלק שמנוכה, השאר מקבל זיכוי. */
  function once(c, ded) {
    var b = bituach(c.profit - ded, c.salary), sal = bituachSachir(c.salary);
    var ks = Math.min(c.keren, Y.ksRate * Math.min(c.profit, Y.ksIncome));
    var niDed = Y.niDeduct * b.ni;
    var taxable = Math.max(0, c.salary + c.profit - ded - ks - niDed);
    var creditDep = Math.max(0, Math.min(c.pension - ded, Y.penCredit * Math.min(c.profit, Y.penIncome), Y.penCreditCap));
    var t = taxFor(taxable, c, creditDep);
    /* המס שהמעסיק מוריד: על המשכורת לבדה, בלי תרומות */
    var salTax = c.salary ? taxFor(c.salary, { points: c.points, settleRate: c.settleRate, settleCap: c.settleCap, donation: 0 }, 0).tax : 0;
    var bizTax = t.tax - salTax;
    return {
      taxable: taxable, gross: t.gross, pointsValue: t.pointsValue, settlementCredit: t.settlementCredit,
      pensionCredit: t.pensionCredit, donationCredit: t.donationCredit, pensionDeduction: ded, kerenDeduction: ks,
      niDeduction: niDed, tax: t.tax, ni: b.ni, health: b.health, niBase: b.base,
      salaryTax: salTax, salaryNi: sal.ni, salaryHealth: sal.health, bizTax: bizTax,
      bizTotal: bizTax + b.ni + b.health, salaryTotal: salTax + sal.ni + sal.health,
      total: t.tax + b.ni + b.health + sal.ni + sal.health
    };
  }

  function clean(o) {
    function n(v) { return Math.max(0, +v || 0); }
    return { profit: n(o.profit), points: n(o.points), pension: n(o.pension), keren: n(o.keren), salary: n(o.salary),
      donation: n(o.donation), settleRate: n(o.settleRate), settleCap: n(o.settleCap), advTax: n(o.advTax), advNi: n(o.advNi) };
  }

  function calc(o) {
    var c = clean(o), profit = c.profit, i;
    var maxDed = Math.min(c.pension, Y.penDed * Math.min(profit, Y.penIncome));
    var cands = [maxDed, Math.max(0, Math.min(maxDed, c.pension - Math.min(Y.penCredit * Math.min(profit, Y.penIncome), Y.penCreditCap)))];
    for (i = 0; i <= 400; i++) cands.push(maxDed * i / 400);
    var best = null;
    for (i = 0; i < cands.length; i++) {
      var r = once(c, cands[i]);
      if (!best || r.total < best.total - 1e-9) best = r;
    }
    var income = profit + c.salary;
    best.profit = profit; best.salary = c.salary; best.pension = c.pension; best.keren = c.keren;
    best.netAfterTax = income - best.total;
    best.net = best.netAfterTax - c.pension - c.keren;
    best.effective = income ? best.total / income : 0;
    best.dueTax = best.bizTax - c.advTax;
    best.dueNi = best.ni + best.health - c.advNi;
    return best;
  }

  function assign(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }

  /* ההפקדה המרבית שעוד נותנת הטבת מס, וכמה היא חוסכת לעומת בלי הפקדות. */
  function maxBenefit(profit, points, extra) {
    var p = Math.max(0, +profit || 0), inc = Math.min(p, Y.penIncome);
    var pension = Y.penDed * inc + Math.min(Y.penCredit * inc, Y.penCreditCap);
    var keren = Y.ksRate * Math.min(p, Y.ksIncome);
    var base = assign(extra || {}, { profit: p, points: points, pension: 0, keren: 0 });
    var none = calc(base), full = calc(assign(base, { pension: pension, keren: keren }));
    var onlyKs = calc(assign(base, { keren: keren }));
    return { pension: pension, keren: keren, saving: none.total - full.total, savingKeren: none.total - onlyKs.total };
  }

  /* כמה מהשקל הבא של רווח הולך למס וביטוח לאומי */
  function marginal(o) {
    var a = calc(o), b = calc(assign(o, { profit: (+o.profit || 0) + 1000 }));
    return Math.max(0, (b.total - a.total) / 1000);
  }

  var api = { Y: Y, incomeTax: incomeTax, bituach: bituach, bituachSachir: bituachSachir, calc: calc, maxBenefit: maxBenefit, marginal: marginal };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.MasAtzmai = api;

  var doc = root.document, el = doc.getElementById('ma-profit');
  if (!el) return;
  function $(i) { return doc.getElementById(i); }
  function num(i) { var v = parseFloat(String($(i).value).replace(/[,\s₪]/g, '')); return isFinite(v) && v > 0 ? v : 0; }
  function sh(v) { return Math.round(v).toLocaleString('fr-FR') + ' ₪'; }
  function pct(v) { return String(Math.round(v * 1000) / 10).replace('.', ',') + ' %'; }
  var KEY = 'kelim_mas_atzmai', IDS = ['ma-profit', 'ma-points', 'ma-pension', 'ma-keren', 'ma-revenue', 'ma-salary', 'ma-yishuv', 'ma-don', 'ma-adv-tax', 'ma-adv-ni'];
  var MONEY = ['ma-profit', 'ma-pension', 'ma-keren', 'ma-revenue', 'ma-salary', 'ma-don', 'ma-adv-tax', 'ma-adv-ni'];
  var period = 'year', summary = '';
  root.hkResult = function () { return summary; };  /* תמצית לכפתור הווטסאפ בדף ממותג */

  var yish = {}, list = $('ma-yishuv-list');
  function norm(v) { return String(v).toLowerCase().replace(/["'״׳()\-\s]/g, '').replace(/יי/g, 'י').replace(/וו/g, 'ו'); }
  (root.MasAtzmaiYishuvim || []).concat([['Eilat', Y.eilatRate * 100, Y.eilatCap]]).forEach(function (r) {
    yish[norm(r[0])] = r;
    var op = doc.createElement('option'); op.value = r[0]; list.appendChild(op);
  });
  function settlement() {
    var typed = $('ma-yishuv').value.trim(), r = typed ? yish[norm(typed)] : null;
    $('ma-yishuv-h').textContent = !typed ? 'Commencez à taper et choisissez dans la liste. Si la localité n’apparaît pas, elle ne donne droit à aucun crédit.'
      : r ? r[0] + ' : crédit de ' + r[1] + ' % d’impôt sur le revenu jusqu’à ' + sh(r[2]) + ' par an' + (r[0] === 'Eilat' ? ', pour les revenus gagnés dans la région d’Eilat.' : '.')
        : 'Introuvable dans la liste. Choisissez un nom dans la liste.';
    return r ? { settleRate: r[1] / 100, settleCap: r[2] } : { settleRate: 0, settleCap: 0 };
  }

  function pressed(group, attr, val) {
    [].forEach.call(doc.querySelectorAll('#' + group + ' button'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute(attr) === val)); });
  }

  function run() {
    var m = period === 'month' ? 12 : 1, st = settlement();
    var o = { profit: num('ma-profit') * m, points: num('ma-points'), pension: num('ma-pension') * m, keren: num('ma-keren') * m,
      salary: num('ma-salary') * m, donation: num('ma-don') * m, advTax: num('ma-adv-tax') * m, advNi: num('ma-adv-ni') * m,
      settleRate: st.settleRate, settleCap: st.settleCap };
    if (!o.profit) { $('ma-out').hidden = true; summary = ''; return; }
    var r = calc(o), revenue = num('ma-revenue') * m || o.profit;
    var share = Math.max(0, r.bizTotal) / Math.max(revenue, o.profit);
    $('ma-net-m').textContent = sh(r.net / 12);
    $('ma-net-y').textContent = sh(r.net) + ' par an' + (o.salary ? ', salaire et activité confondus' : '');
    $('ma-total').textContent = sh(r.total);
    $('ma-eff').textContent = pct(r.effective);
    $('ma-marg').textContent = pct(marginal(o));
    var rows = [['tax', r.tax], ['ni', r.ni + r.salaryNi], ['he', r.health + r.salaryHealth], ['sum', r.total], ['pen', r.pension], ['ks', r.keren], ['net', r.net]];
    rows.forEach(function (x) { $('ma-' + x[0] + '-y').textContent = sh(x[1]); $('ma-' + x[0] + '-m').textContent = sh(x[1] / 12); });
    $('ma-ni52').textContent = 'Déduction Bitouah Leoumi : ' + sh(r.niDeduction) + ' par an (52 % des cotisations Bitouah Leoumi de l’activité, hors cotisation santé) déjà déduits du revenu imposable.';
    $('ma-split').hidden = !o.salary;
    $('ma-s-slip').textContent = sh(r.salaryTotal);
    $('ma-s-tax').textContent = sh(r.bizTax);
    $('ma-s-ni').textContent = sh(r.ni + r.health);
    $('ma-s-biz').textContent = sh(r.bizTotal);
    $('ma-due').hidden = !(o.advTax || o.advNi);
    [['tax', r.dueTax], ['ni', r.dueNi], ['sum', r.dueTax + r.dueNi]].forEach(function (x) {
      $('ma-due-' + x[0]).textContent = (x[1] < -0.5 ? 'Remboursement de ' : '') + sh(Math.abs(x[1]));
    });
    var whole = o.profit + o.salary || 1;
    [['tax', r.tax], ['bl', r.ni + r.health + r.salaryNi + r.salaryHealth], ['save', r.pension + r.keren], ['net', Math.max(0, r.net)]].forEach(function (x) {
      $('ma-bar-' + x[0]).style.width = Math.max(0, Math.min(100, x[1] / whole * 100)) + '%';
    });
    $('ma-aside').textContent = Math.ceil(share * 100) + ' %';
    $('ma-aside-ex').textContent = 'Sur 1 000 ₪ encaissés (hors TVA), mettez de côté environ ' + sh(Math.ceil(share * 100) * 10) + ' pour l’impôt et le Bitouah Leoumi.';
    $('ma-aside-m').textContent = 'En moyenne ' + sh(r.total / 12) + ' par mois.';
    $('ma-d-taxable').textContent = sh(r.taxable);
    $('ma-d-gross').textContent = sh(r.gross);
    $('ma-d-points').textContent = sh(r.pointsValue);
    $('ma-d-pcredit').textContent = sh(r.pensionCredit);
    $('ma-d-pded').textContent = sh(r.pensionDeduction);
    $('ma-d-ksded').textContent = sh(r.kerenDeduction);
    $('ma-d-nibase').textContent = sh(r.niBase);
    $('ma-d-nided').textContent = sh(r.niDeduction);
    $('ma-d-settle').textContent = sh(r.settlementCredit);
    $('ma-d-don').textContent = sh(r.donationCredit);

    var mb = maxBenefit(o.profit, o.points, o), now = r.total, none = calc(assign(o, { pension: 0, keren: 0 })).total;
    var full = calc(assign(o, { pension: Math.max(o.pension, mb.pension), keren: Math.max(o.keren, mb.keren) })).total;
    var extra = now - full, tip = $('ma-tip');
    if (extra >= 50) {
      var addP = Math.max(0, mb.pension - o.pension), addK = Math.max(0, mb.keren - o.keren), parts = [];
      if (addP >= 1) parts.push('encore ' + sh(addP) + ' pour la retraite');
      if (addK >= 1) parts.push('encore ' + sh(addK) + ' pour le keren hishtalmout');
      tip.textContent = 'Vous pouvez économiser jusqu’à ' + sh(extra) + ' par an : ' + parts.join(' et ') + '. Les versements doivent être effectués avant le 31 décembre, et l’argent reste le vôtre, épargné.';
    } else if (none - now >= 50) {
      tip.textContent = 'Bravo : vos versements vous font déjà économiser ' + sh(none - now) + ' par an, et vous profitez de presque tout l’avantage.';
    } else {
      tip.textContent = 'Avec ce bénéfice, un versement retraite ou keren hishtalmout ne réduit presque pas vos paiements, mais cela reste de l’épargne, et les indépendants ont aussi l’obligation de cotiser pour la retraite.';
    }
    var op = $('ma-patur');
    op.hidden = !(num('ma-revenue') * m > Y.osekPatur);
    summary = 'Impôts indépendant 2026 (estimation) : bénéfice ' + sh(o.profit) + ' par an' + (o.salary ? ', salaire ' + sh(o.salary) : '') + ', impôt sur le revenu ' + sh(r.tax) + ', Bitouah Leoumi et santé ' + sh(r.ni + r.health + r.salaryNi + r.salaryHealth) + ', net ' + sh(r.net / 12) + ' par mois.';
    $('ma-out').hidden = false;
    try { root.localStorage.setItem(KEY, JSON.stringify({ per: period, v: IDS.map(function (i) { return $(i).value; }) })); } catch (e) {}
  }

  function setPeriod(p, convert) {
    if (p === period) return;
    if (convert) MONEY.forEach(function (i) {
      var v = num(i); if (v) $(i).value = String(Math.round(p === 'month' ? v / 12 : v * 12));
    });
    period = p; pressed('ma-period', 'data-p', p);
    [].forEach.call(doc.querySelectorAll('.ma-per'), function (s) { s.textContent = p === 'month' ? 'par mois' : 'par an'; });
  }

  try {
    var s = JSON.parse(root.localStorage.getItem(KEY) || 'null');
    if (s && s.v) {
      if (s.v.slice(5).some(Boolean)) $('ma-more').open = true; setPeriod(s.per === 'month' ? 'month' : 'year', false); IDS.forEach(function (i, n) { $(i).value = s.v[n] || ''; }); pressed('ma-pts', 'data-v', s.v[1]); }
  } catch (e) {}
  IDS.forEach(function (i) { $(i).addEventListener('input', function () { if (i === 'ma-points') pressed('ma-pts', 'data-v', $(i).value); run(); }); });
  [].forEach.call(doc.querySelectorAll('#ma-period button'), function (b) { b.addEventListener('click', function () { setPeriod(b.getAttribute('data-p'), true); run(); }); });
  [].forEach.call(doc.querySelectorAll('#ma-pts button'), function (b) { b.addEventListener('click', function () { $('ma-points').value = b.getAttribute('data-v'); pressed('ma-pts', 'data-v', $('ma-points').value); run(); }); });
  [].forEach.call(doc.querySelectorAll('#ma-quick button'), function (b) { b.addEventListener('click', function () { setPeriod('year', true); $('ma-profit').value = b.getAttribute('data-v'); $('ma-revenue').value = ''; run(); }); });
  var copy = $('ma-copy');
  if (copy) copy.addEventListener('click', function () {
    var text = summary + (doc.body.getAttribute('data-brand') ? '' : ' https://hakelim.com/kesef/mas-atzmai/fr/');
    var done = function (msg) { $('ma-copied').textContent = msg; };
    if (root.navigator.clipboard) root.navigator.clipboard.writeText(text).then(function () { done('Copié ✓'); }, function () { done('La copie a échoué'); });
    else done('Le navigateur ne permet pas de copier');
  });
  run();
})(typeof window !== 'undefined' ? window : this);
