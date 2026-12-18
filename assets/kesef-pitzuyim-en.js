/* מחשבון פיצויי פיטורין: חישוב לפי חוק פיצויי פיטורים (1963) וחוק הודעה מוקדמת (2001).
   הליבה (core) נבדקת ב-tools/test_pitzuyim.js. הממשק מתחבר רק אם יש בדף #pz. */
(function (root) {
  'use strict';
  var L = (typeof document !== 'undefined' && document.documentElement.getAttribute('lang') || 'he').slice(0, 2);
  function T(d) { var s = d[L] || d.he; return L === 'fr' ? s.replace(/ :/g, '\u00a0:').replace(/ ([?!;%])/g, '\u202f$1') : s; }
  function N(x) { return L === 'fr' ? String(x).replace('.', ',') : x; }

  // קבועים (נכון ל-2026). לעדכן רק כאן.
  var CONST = {
    TAX_EXEMPT_CEILING: 13750,   // תקרת פטור ממס לכל שנת עבודה (הערכה)
    SEC14_FULL: 8.33,            // אחוז הפרשה שמחליף פיצויים במלואם
    SEC14_MANDATORY: 6,          // הפרשה לפיצויים לפי צו ההרחבה לפנסיית חובה
    MIN_MONTHS: 12               // זכאות לפיצויים: שנת עבודה רצופה אצל אותו מעסיק
  };

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function parseDate(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
    if (!m) return null;
    var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    if (d.getUTCFullYear() !== +m[1] || d.getUTCMonth() !== +m[2] - 1 || d.getUTCDate() !== +m[3]) return null;
    return d;
  }
  function daysInMonth(y, m) { return new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); }

  /* תקופת ההעסקה כולל יום הסיום: שנים, חודשים וימים מלאים */
  function period(startStr, endStr) {
    var s = parseDate(startStr), e = parseDate(endStr);
    if (!s || !e) return { error: T({ he: 'Date is missing', fr: 'Date manquante' }) };
    if (e < s) return { error: T({ he: 'The end date is before the start date', fr: 'La date de fin précède la date de début' }) };
    var e1 = new Date(e.getTime() + 86400000); // סיום כולל
    var y = e1.getUTCFullYear() - s.getUTCFullYear();
    var m = e1.getUTCMonth() - s.getUTCMonth();
    var d = e1.getUTCDate() - s.getUTCDate();
    if (d < 0) {
      m--;
      var pm = e1.getUTCMonth() - 1, py = e1.getUTCFullYear();
      if (pm < 0) { pm = 11; py--; }
      d += daysInMonth(py, pm);
    }
    if (m < 0) { y--; m += 12; }
    var dimBase = (function () {
      var pm = e1.getUTCMonth() - 1, py = e1.getUTCFullYear();
      if (pm < 0) { pm = 11; py--; }
      return daysInMonth(py, pm);
    })();
    var years = y + (m + d / dimBase) / 12;
    return { y: y, m: m, d: d, months: y * 12 + m, years: years, totalDays: Math.round((e1 - s) / 86400000) };
  }

  /* הודעה מוקדמת בימים קלנדריים לפי חוק הודעה מוקדמת לפיטורים ולהתפטרות, התשס"א-2001 */
  function noticeDays(fullMonths, monthlyPaid) {
    var m = Math.max(0, fullMonths);
    if (monthlyPaid) {
      if (m >= 12) return 30;
      if (m <= 6) return m;
      return 6 + 2.5 * (m - 6);
    }
    if (m < 12) return m;            // עד שנה: יום לכל חודש
    if (m < 24) return 14 + Math.floor((m - 12) / 2);
    if (m < 36) return 21 + Math.floor((m - 24) / 2);
    return 30;
  }

  function avg(list) {
    var v = list.filter(function (x) { return typeof x === 'number' && isFinite(x) && x > 0; });
    if (!v.length) return 0;
    return v.reduce(function (a, b) { return a + b; }, 0) / v.length;
  }
  function r2(x) { return Math.round(x * 100) / 100; }
  function nis(x) { if (L === 'fr') return Number(r2(x)).toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + '\u00a0₪'; return '₪' + Number(r2(x)).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); }
  function num(x, d) { return String(N(Number(Number(x).toFixed(d === undefined ? 2 : d)).toString())); }

  /* in: {reason:'fired'|'resign_equiv'|'resign', start, end, payType:'monthly'|'hourly'|'variable',
          salary, hourlyRate, hoursPerMonth, months:[..12], scopeChanged, scopeAvg, scopeLast,
          sec14:'none'|'full'|'six', sec14Start, noticeGiven} */
  function calc(inp) {
    var steps = [], out = { ok: false, steps: steps, notes: [] };
    var p = period(inp.start, inp.end);
    if (p.error) { out.error = p.error; return out; }
    out.period = p;

    // שלב 1: שכר בסיס
    var base = 0;
    if (inp.payType === 'hourly') {
      base = (+inp.hourlyRate || 0) * (+inp.hoursPerMonth || 0);
      steps.push(T({ he: 'Average monthly salary: ' + nis(+inp.hourlyRate || 0) + ' per hour × ' + num(+inp.hoursPerMonth || 0, 1) + ' hours a month = ' + nis(base), fr: 'Salaire mensuel moyen : ' + nis(+inp.hourlyRate || 0) + ' de l’heure × ' + num(+inp.hoursPerMonth || 0, 1) + ' heures par mois = ' + nis(base) }));
    } else if (inp.payType === 'variable') {
      var list = (inp.months || []).map(Number);
      base = avg(list);
      var cnt = list.filter(function (x) { return x > 0; }).length;
      steps.push(T({ he: 'Average monthly salary: average of ' + cnt + ' months with a salary entered = ' + nis(base), fr: 'Salaire mensuel moyen : moyenne des ' + cnt + ' mois saisis = ' + nis(base) }));
    } else {
      base = +inp.salary || 0;
      steps.push(T({ he: 'Last monthly salary: ' + nis(base), fr: 'Dernier salaire mensuel : ' + nis(base) }));
    }
    if (!(base > 0)) { out.error = T({ he: 'Salary is missing', fr: 'Salaire manquant' }); return out; }

    // היקף משרה
    var scopeFactor = 1;
    if (inp.scopeChanged) {
      var sa = +inp.scopeAvg || 0, sl = +inp.scopeLast || 0;
      if (sa > 0 && sl > 0) {
        scopeFactor = sa / sl;
        steps.push(T({ he: 'Job scope changed: average ' + num(sa, 1) + '% versus ' + num(sl, 1) + '% in the last month, so we multiply by ' + num(scopeFactor, 3), fr: 'Le taux d’emploi a changé : ' + num(sa, 1) + ' % en moyenne contre ' + num(sl, 1) + ' % le dernier mois, on multiplie donc par ' + num(scopeFactor, 3) }));
      }
    }
    var basis = base * scopeFactor;
    out.basis = r2(basis);

    // שלב 2: שנות ותק
    steps.push(T({ he: 'Employment period: ' + p.y + ' years, ' + p.m + ' months and ' + p.d + ' days (including the last day) = ' + num(p.years, 4) + ' years of work', fr: 'Durée d’emploi : ' + p.y + ' ans, ' + p.m + ' mois et ' + p.d + ' jours (dernier jour inclus) = ' + num(p.years, 4) + ' années de travail' }));

    // שלב 3: זכאות
    var eligibleReason = inp.reason === 'fired' || inp.reason === 'resign_equiv';
    var eligible = eligibleReason && p.months >= CONST.MIN_MONTHS;
    out.eligible = eligible;
    var full = 0;
    if (!eligibleReason) {
      steps.push(T({ he: 'Regular resignation: under the Severance Pay Law there is no entitlement to severance, unless otherwise set in a contract, a collective agreement or the pension arrangement.', fr: 'Démission ordinaire : d’après la loi sur les indemnités de licenciement, il n’y a pas de droit aux indemnités, sauf disposition contraire du contrat, d’une convention collective ou du dispositif de retraite.' }));
    } else if (!eligible) {
      steps.push(T({ he: 'Less than one year of continuous work with the same employer: usually no entitlement to severance pay (there are exceptions, such as seasonal work and pregnancy).', fr: 'Moins d’une année de travail continue chez le même employeur : en général pas de droit aux indemnités de licenciement (il y a des exceptions, comme le travail saisonnier et la grossesse).' }));
    } else {
      full = basis * p.years;
      steps.push(T({ he: 'Full severance: ' + nis(basis) + ' × ' + num(p.years, 4) + ' years = ' + nis(full), fr: 'Indemnités complètes : ' + nis(basis) + ' × ' + num(p.years, 4) + ' ans = ' + nis(full) }));
    }
    out.full = r2(full);

    // שלב 4: סעיף 14
    var payable = full, deposited = 0;
    if (eligible && inp.sec14 && inp.sec14 !== 'none') {
      var ds = parseDate(inp.sec14Start) ? inp.sec14Start : inp.start;
      var dp = period(ds, inp.end);
      var depYears = dp.error ? 0 : Math.min(p.years, dp.years);
      var rate = inp.sec14 === 'full' ? 1 : CONST.SEC14_MANDATORY / CONST.SEC14_FULL;
      var coveredPart = basis * depYears * rate;
      deposited = coveredPart;
      payable = Math.max(0, full - coveredPart);
      steps.push(inp.sec14 === 'full'
        ? T({ he: 'Section 14: deposits of ' + CONST.SEC14_FULL + '% under a Section 14 agreement cover the severance for ' + num(depYears, 2) + ' years (' + nis(coveredPart) + ')', fr: 'Article 14 : les versements de ' + N(CONST.SEC14_FULL) + ' % convenus au titre de l’article 14 couvrent les indemnités sur ' + num(depYears, 2) + ' ans (' + nis(coveredPart) + ')' })
        : T({ he: 'Section 14: deposits of ' + CONST.SEC14_MANDATORY + '% cover about 72% of the severance for ' + num(depYears, 2) + ' years (' + nis(coveredPart) + '), and the employer pays the balance (about 28%)', fr: 'Article 14 : les versements de ' + CONST.SEC14_MANDATORY + ' % couvrent environ 72 % des indemnités sur ' + num(depYears, 2) + ' ans (' + nis(coveredPart) + '), et l’employeur complète le reste (environ 28 %)' }));
      steps.push(T({ he: 'Remaining for the employer to pay (in addition to the money accumulated in the fund): ' + nis(payable), fr: 'Reste à payer par l’employeur (en plus des sommes accumulées dans la caisse) : ' + nis(payable) }));
    } else if (eligible) {
      steps.push(T({ he: 'There are no Section 14 deposits, so the whole amount is paid by the employer.', fr: 'Pas de versements au titre de l’article 14 : la totalité de la somme est payée par l’employeur.' }));
    }
    out.payable = r2(payable);
    out.deposited = r2(deposited);

    // שלב 5: פטור ממס (הערכה)
    var exempt = 0;
    if (eligible) {
      exempt = Math.min(full, Math.min(base, CONST.TAX_EXEMPT_CEILING) * p.years);
      out.taxExempt = r2(exempt);
      out.taxable = r2(Math.max(0, full - exempt));
      steps.push(T({ he: 'Tax-exempt (estimate): the lower of the last salary and the ceiling (' + nis(CONST.TAX_EXEMPT_CEILING) + ') × years of work = ' + nis(exempt), fr: 'Exonération d’impôt (estimation) : le plus bas entre le dernier salaire et le plafond (' + nis(CONST.TAX_EXEMPT_CEILING) + ') × les années de travail = ' + nis(exempt) }));
    }

    // הודעה מוקדמת
    var monthlyPaid = inp.payType !== 'hourly';
    var nd = noticeDays(p.months, monthlyPaid);
    out.noticeDays = nd;
    var given = Math.max(0, +inp.noticeGiven || 0);
    var missing = Math.max(0, nd - given);
    out.noticeMissingDays = missing;
    out.noticePay = r2(base * missing / 30);
    steps.push(T({ he: 'Advance notice: ' + num(p.months, 0) + ' full months of seniority, ' + (monthlyPaid ? 'monthly salary' : 'hourly or daily pay') + ' = ' + num(nd, 1) + ' calendar days', fr: 'Préavis : ' + num(p.months, 0) + ' mois d’ancienneté complets, ' + (monthlyPaid ? 'salaire mensuel' : 'salaire horaire ou journalier') + ' = ' + num(nd, 1) + ' jours calendaires' }));
    if (missing > 0) steps.push(T({ he: 'Full advance notice was not given: missing ' + num(missing, 1) + ' days × (' + nis(base) + ' ÷ 30) = ' + nis(out.noticePay), fr: 'Préavis incomplet : il manque ' + num(missing, 1) + ' jours × (' + nis(base) + ' ÷ 30) = ' + nis(out.noticePay) }));

    out.ok = true;
    return out;
  }

  var api = { calc: calc, period: period, noticeDays: noticeDays, CONST: CONST, nis: nis };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.PZ = api;

  // ---------- ממשק ----------
  if (typeof document === 'undefined') return;
  var $ = function (i) { return document.getElementById(i); };
  if (!$('pz')) return;
  var PZE = document.getElementById('pz');
  var KEY = (PZE && PZE.getAttribute('data-key')) || 'kelim_pitzuyim';
  var DT = (PZE && PZE.getAttribute('data-type')) || 'monthly';
  var ids = ['pz-reason', 'pz-start', 'pz-end', 'pz-type', 'pz-salary', 'pz-rate', 'pz-hours', 'pz-scope', 'pz-sa', 'pz-sl', 'pz-s14', 'pz-s14d', 'pz-ng'];

  var mbox = $('pz-months');
  for (var i = 1; i <= 12; i++) {
    var l = document.createElement('label');
    l.innerHTML = (i === 1 ? T({ he: 'Last month', fr: 'Dernier mois' }) : T({ he: '' + (i - 1) + ' months ago', fr: 'Il y a ' + (i - 1) + ' mois' })) + '<input type="number" class="pz-m" inputmode="decimal" min="0" step="1" dir="ltr">';
    mbox.appendChild(l);
  }

  function val(id) { return $(id).type === 'checkbox' ? $(id).checked : $(id).value; }
  function toggles() {
    var t = $('pz-type').value;
    $('pz-w-monthly').hidden = t !== 'monthly';
    $('pz-w-hourly').hidden = t !== 'hourly';
    $('pz-w-var').hidden = t !== 'variable';
    $('pz-w-scope').hidden = !$('pz-scope').checked;
    $('pz-w-s14').hidden = $('pz-s14').value === 'none';
  }
  function row(a, b, strong) { return '<tr' + (strong ? ' class="pz-strong"' : '') + '><td>' + a + '</td><td>' + b + '</td></tr>'; }
  function render(r) {
    var res = $('pz-res');
    if (r.error) { res.innerHTML = '<p class="pz-hint">' + (r.error === T({ he: 'Date is missing', fr: 'Date manquante' }) || r.error === T({ he: 'Salary is missing', fr: 'Salaire manquant' }) ? T({ he: 'Enter the dates and salary and see the result.', fr: 'Indiquez les dates et le salaire pour voir le résultat.' }) : r.error) + '</p>'; return; }
    var h = '';
    if (r.eligible) {
      h += T({ he: '<span>Your severance pay comes to</span><br><b class="pz-big">' + nis(r.full) + '</b>', fr: '<span>Vos indemnités de licenciement</span><br><b class="pz-big">' + nis(r.full) + '</b>' });
      if (r.deposited > 0) h += T({ he: '<small>Of which ' + nis(r.deposited) + ' has already been deposited in the fund (Section 14). Remaining for the employer to pay: ' + nis(r.payable) + '</small>', fr: '<small>Dont ' + nis(r.deposited) + ' déjà versés à la caisse (article 14). Reste à payer par l’employeur : ' + nis(r.payable) + '</small>' });
    } else {
      h += T({ he: '<span>Based on the data, there is no entitlement to severance pay</span><br><b class="pz-big">₪0</b>', fr: '<span>D’après ces données, pas de droit aux indemnités de licenciement</span><br><b class="pz-big">0 ₪</b>' });
    }
    h += '<table class="ns-tbl"><tbody>';
    h += row(T({ he: 'Employment period', fr: 'Durée d’emploi' }), T({ he: r.period.y + ' years, ' + r.period.m + ' months, ' + r.period.d + ' days', fr: r.period.y + ' ans, ' + r.period.m + ' mois, ' + r.period.d + ' jours' }));
    h += row(T({ he: 'Severance base salary', fr: 'Salaire de base des indemnités' }), nis(r.basis));
    if (r.eligible) {
      h += row(T({ he: 'Full severance pay', fr: 'Indemnités complètes' }), nis(r.full), true);
      h += row(T({ he: 'Tax-exempt portion (estimate)', fr: 'Part exonérée d’impôt (estimation)' }), nis(r.taxExempt));
      h += row(T({ he: 'Taxable portion (estimate)', fr: 'Part imposable (estimation)' }), nis(r.taxable));
    }
    h += row(T({ he: 'Advance notice owed', fr: 'Préavis dû' }), T({ he: num(r.noticeDays, 1) + ' days', fr: num(r.noticeDays, 1) + ' jours' }));
    if (r.noticeMissingDays > 0) h += row(T({ he: 'Payment for advance notice not given', fr: 'Paiement du préavis non donné' }), nis(r.noticePay), true);
    h += '</tbody></table>';
    h += T({ he: '<details class="pz-steps" open><summary>How we calculated, step by step</summary><ol>', fr: '<details class="pz-steps" open><summary>Le calcul, étape par étape</summary><ol>' }) + r.steps.map(function (s) { return '<li>' + s.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</li>'; }).join('') + '</ol></details>';
    h += T({ he: '<p class="pz-hint">A general estimate, not legal advice. A collective agreement, a personal contract or an extension order may change the result.</p>', fr: '<p class="pz-hint">Estimation générale, ce n’est pas un conseil juridique. Une convention collective, un contrat individuel ou un ordre d’extension peuvent changer le résultat.</p>' });
    res.innerHTML = h;
  }
  function run() {
    toggles();
    var months = [].map.call(document.querySelectorAll('.pz-m'), function (x) { return parseFloat(x.value) || 0; });
    var r = calc({
      reason: $('pz-reason').value, start: $('pz-start').value, end: $('pz-end').value, payType: $('pz-type').value,
      salary: parseFloat($('pz-salary').value), hourlyRate: parseFloat($('pz-rate').value), hoursPerMonth: parseFloat($('pz-hours').value),
      months: months, scopeChanged: $('pz-scope').checked, scopeAvg: parseFloat($('pz-sa').value), scopeLast: parseFloat($('pz-sl').value),
      sec14: $('pz-s14').value, sec14Start: $('pz-s14d').value, noticeGiven: parseFloat($('pz-ng').value) || 0
    });
    render(r);
    try {
      var st = {}; ids.forEach(function (id) { st[id] = val(id); });
      st.m = [].map.call(document.querySelectorAll('.pz-m'), function (x) { return x.value; });
      localStorage.setItem(KEY, JSON.stringify(st));
      if (window.gtag && r.ok && !run.sent) { run.sent = 1; window.gtag('event', 'calc_result', { tool: L === 'fr' ? 'pitzuyim_fr' : 'pitzuyim' }); }
    } catch (e) {}
  }
  try {
    $('pz-type').value = DT;
    var sv = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (sv) {
      ids.forEach(function (id) { if (sv[id] !== undefined) { if ($(id).type === 'checkbox') $(id).checked = !!sv[id]; else $(id).value = sv[id]; } });
      (sv.m || []).forEach(function (v, j) { var x = document.querySelectorAll('.pz-m')[j]; if (x) x.value = v; });
    }
  } catch (e) {}
  $('pz').addEventListener('input', run);
  $('pz').addEventListener('change', run);
  $('pz-clear').addEventListener('click', function () {
    [].forEach.call($('pz').querySelectorAll('input'), function (x) { if (x.type === 'checkbox') x.checked = false; else x.value = ''; });
    $('pz-type').value = DT; $('pz-reason').value = 'fired'; $('pz-s14').value = 'none';
    run();
  });
  run();
})(typeof window !== 'undefined' ? window : globalThis);
