/* מחשבון דמי אבטלה 2026 - הערכה בלבד, ברוטו לפני ניכויים. הכול מחושב בדפדפן, שום נתון לא נשלח.
   מקור: אתר המוסד לביטוח לאומי (סכומים מ-1.1.2026, חוזר הקצבאות 2026; תקופת זכאות; תקופת אכשרה).
   עדכון שנתי = החלפת הקבועים בראש הקובץ. */
(function (root) {
  var BASE = 415;            /* סכום יומי בסיסי */
  var CAP1 = 550.76;         /* תקרת קצבה יומית ל-125 ימי התשלום הראשונים */
  var CAP2 = 367.17;         /* תקרת קצבה יומית מיום 126 */
  var CAP_DAYS = 125;
  var DIV = 25;              /* שכר חודשי ממוצע של 6 חודשים חלקי 25 = סך 6 חודשים חלקי 150 */
  /* מדרגות לפי חלק מהשכר היומי (בכפולות של הסכום הבסיסי): [עד, 28 ומעלה, מתחת ל-28] */
  var TIERS = [[0.5, .80, .60], [0.75, .50, .40], [1, .45, .35], [5, .30, .25]];
  /* ימי זכאות מרביים: [מתחת ל-25, 25 עד 28, 28 עד 35, 35 עד 45, 45 ומעלה] x [עד 2 תלויים, 3 ומעלה] */
  var DAYS = [[50, 138], [67, 138], [100, 138], [138, 175], [175, 175]];

  function band(age) { return age < 25 ? 0 : age < 28 ? 1 : age < 35 ? 2 : age < 45 ? 3 : 4; }
  function maxDays(age, deps3) { return DAYS[band(age)][deps3 ? 1 : 0]; }

  /* קצבה יומית לפי הנוסחה, לפני התקרה: age28 = בן 28 ומעלה. שכר יומי מעל 5 פעמים הסכום הבסיסי לא נספר. */
  function formula(daily, age28) {
    var d = Math.min(daily, BASE * TIERS[TIERS.length - 1][0]), prev = 0, t = 0, i, to;
    for (i = 0; i < TIERS.length; i++) {
      to = BASE * TIERS[i][0];
      if (d > prev) t += (Math.min(d, to) - prev) * TIERS[i][age28 ? 1 : 2];
      prev = to;
    }
    return t;
  }

  /* שכר יומי: ממוצע חודשי ברוטו ב-6 החודשים האחרונים חלקי 25 */
  function daily(monthlyAvg) { return monthlyAvg / DIV; }

  function calc(o) {
    var age = o.age, avg = o.monthly;
    if (!isFinite(age) || !isFinite(avg) || avg <= 0 || age < 0) return null;
    var d = daily(avg), age28 = age >= 28, f = formula(d, age28);
    var r1 = Math.min(f, CAP1), r2 = Math.min(f, CAP2), n = maxDays(age, !!o.deps3);
    var d1 = Math.min(n, CAP_DAYS), d2 = Math.max(0, n - CAP_DAYS);
    var res = { daily: d, formula: f, rate1: r1, rate2: r2, days: n, days1: d1, days2: d2, total: d1 * r1 + d2 * r2,
      capped: f > CAP1, age28: age28, eligible: true, reason: '' };
    if (age < 20) { res.eligible = false; res.reason = 'age'; }
    else if (age >= 67) { res.eligible = false; res.reason = 'age'; }
    else if (isFinite(o.months) && o.months < 12) { res.eligible = false; res.reason = 'months'; }
    return res;
  }

  var api = { calc: calc, formula: formula, daily: daily, maxDays: maxDays, BASE: BASE, CAP1: CAP1, CAP2: CAP2 };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.KesefDmeyAvtala = api;

  var doc = root.document;
  if (!doc.getElementById('av-monthly')) return;
  function $(i) { return doc.getElementById(i); }
  function num(i) { var v = parseFloat(String($(i).value).replace(/[,\s₪]/g, '')); return isFinite(v) && v >= 0 ? v : 0; }
  function sh(v) { return '₪' + (Math.round(v * 100) / 100).toLocaleString('he-IL', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); }
  var KEY = 'kelim_dmey_avtala', sent = {}, summary = '', deps3 = false;
  function used(a) { if (sent[a]) return; sent[a] = 1; if (root.toolUsed) root.toolUsed('kesef_dmey_avtala', { action: a }); }
  function pressed() {
    [].forEach.call(doc.querySelectorAll('#av-deps button'), function (b) { b.setAttribute('aria-pressed', (b.getAttribute('data-d') === '3') === deps3 ? 'true' : 'false'); });
  }

  function run() {
    var avg = num('av-monthly'), age = num('av-age'), mo = $('av-months').value === '' ? 12 : num('av-months'), out = $('av-out');
    var r = avg && age ? calc({ age: age, monthly: avg, deps3: deps3, months: mo }) : null;
    if (!r) { out.hidden = true; return; }
    out.hidden = false;
    var msg = $('av-warn');
    if (!r.eligible) {
      msg.hidden = false;
      msg.textContent = r.reason === 'months' ? 'La règle exige au moins 12 mois de travail sur les 18 derniers mois. Les montants ci-dessous ne sont donnés qu\'à titre d\'exemple.' : 'Les indemnités de chômage sont versées à partir de 20 ans et avant 67 ans. Les montants ci-dessous ne sont donnés qu\'à titre d\'exemple.';
    } else { msg.hidden = true; msg.textContent = ''; }
    $('av-day').textContent = sh(r.rate1);
    $('av-day-sub').textContent = r.capped ? 'Vous avez atteint le plafond journalier. La formule aurait donné ' + sh(r.formula) + ' par jour.' : 'Brut, avant retenues, pour chaque jour de chômage.';
    $('av-wage').textContent = sh(r.daily);
    $('av-days').textContent = String(r.days);
    $('av-total').textContent = sh(r.total);
    $('av-month').textContent = sh(r.rate1 * 25);
    var late = $('av-late');
    if (r.days2 > 0) { late.hidden = false; late.textContent = 'À partir du 126e jour, le plafond baisse : les ' + r.days2 + ' derniers jours sont payés ' + sh(r.rate2) + ' par jour.'; }
    else { late.hidden = true; late.textContent = ''; }
    summary = 'Indemnités de chômage 2026 (estimation, brut) : salaire mensuel ' + sh(avg) + ', âge ' + age + ', ' + sh(r.rate1) + ' par jour et au total jusqu\'à ' + sh(r.total) + ' pour ' + r.days + ' jours.';
    try { root.localStorage.setItem(KEY, JSON.stringify({ m: $('av-monthly').value, a: $('av-age').value, mo: $('av-months').value, d: deps3 })); } catch (e) {}
    used('calc');
  }

  try {
    var st = JSON.parse(root.localStorage.getItem(KEY) || 'null');
    if (st) { $('av-monthly').value = st.m || ''; $('av-age').value = st.a || ''; $('av-months').value = st.mo || ''; deps3 = !!st.d; }
  } catch (e) {}
  pressed();
  ['av-monthly', 'av-age', 'av-months'].forEach(function (i) { $(i).addEventListener('input', run); });
  [].forEach.call(doc.querySelectorAll('#av-deps button'), function (b) { b.addEventListener('click', function () { deps3 = b.getAttribute('data-d') === '3'; pressed(); run(); }); });
  [].forEach.call(doc.querySelectorAll('#av-quick button'), function (b) { b.addEventListener('click', function () { $('av-monthly').value = b.getAttribute('data-v'); run(); }); });
  var copy = $('av-copy');
  if (copy) copy.addEventListener('click', function () {
    var text = summary + ' https://hakelim.com/kesef/dmey-avtala/';
    var done = function (m) { $('av-copied').textContent = m; used('copy'); };
    if (root.navigator.clipboard) root.navigator.clipboard.writeText(text).then(function () { done('Copié ✓'); }, function () { done('La copie a échoué'); });
    else done('Le navigateur ne permet pas de copier');
  });
  run();
})(typeof window !== 'undefined' ? window : this);
