/* מחשבון קצבת זקנה 2026 - הערכה בלבד. הכול מחושב בדפדפן, שום נתון לא נשלח.
   מקור: אתר המוסד לביטוח לאומי, דפי קצבת זקנה (סכומים החל מ-1.1.2026, תוספות, תוספת ותק, קצבה יחסית,
   הכנסות מעבודה), נבדק 3.12.2026. עדכון שנתי = החלפת הקבועים בראש הקובץ. */
(function (root) {
  var BASE = 1838;              /* קצבה בסיסית ליחיד */
  var AGE80 = 103;              /* יחיד מגיל 80: 1,941 במקום 1,838 */
  var SPOUSE = 924, CHILD = 581, MAX_KIDS = 2;
  var VETEK_PCT = 2, VETEK_MAX = 50;   /* 2% לכל שנת ביטוח מלאה, עד 50% מהקצבה הבסיסית */
  var DEFER_PCT = 5;                   /* 5% מהקצבה המלאה כולל ותק, לכל שנת דחייה */
  var INC = { single: [10113, 14402], couple: [13484, 20082] };  /* הכנסה מעבודה: מלאה / חלקית */
  var CUT = 0.6, MIN_PART = 184;       /* קצבה חלקית: מפחיתים 60% מההכנסה שמעל הסף; מינימום 184 */
  function vetekPct(years) { years = Math.max(0, Math.floor(years || 0)); return Math.min(VETEK_MAX, years * VETEK_PCT); }
  /* o: {couple, kids, years, age80, under70, income, defer} */
  function calc(o) {
    var vp = vetekPct(o.years), vetek = BASE * vp / 100, age = o.age80 ? AGE80 : 0;
    var defer = Math.max(0, Math.floor(o.defer || 0)), deferAmt = (BASE + vetek) * DEFER_PCT / 100 * defer;
    var spouse = o.couple ? SPOUSE : 0, kids = Math.min(MAX_KIDS, Math.max(0, Math.floor(o.kids || 0))) * CHILD;
    var full = BASE + age + vetek + deferAmt + spouse + kids;
    var status = 'full', total = full, th = INC[o.couple ? 'couple' : 'single'], inc = o.income || 0;
    if (o.under70 && inc > th[0]) {
      if (inc >= th[1]) { status = 'none'; total = 0; }
      else { status = 'part'; total = full - CUT * (inc - th[0]); if (total < MIN_PART) total = MIN_PART; }
    }
    return { base: BASE, age: age, vetekPct: vp, vetek: vetek, defer: deferAmt, spouse: spouse, kids: kids,
             full: full, status: status, total: total, th: th };
  }
  var api = { calc: calc, vetekPct: vetekPct, BASE: BASE, INC: INC };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.KesefZikna = api;
  var doc = root.document;
  if (!doc.getElementById('kz-tool')) return;
  function $(i) { return doc.getElementById(i); }
  function num(i) { var v = parseFloat(String($(i).value).replace(/[,\s₪]/g, '')); return isFinite(v) && v >= 0 ? v : 0; }
  function sh(v) { return '₪' + (Math.round(v * 100) / 100).toLocaleString('ru-RU', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); }
  var KEY = 'kelim_kitzbat_zikna', sent = false, summary = '';
  function run() {
    var age = $('kz-age').value, under70 = age === 'u70';
    $('kz-inc-f').hidden = !under70;
    var r = calc({ couple: $('kz-status').value === 'couple', kids: +$('kz-kids').value, years: num('kz-years'),
      age80: age === '80', under70: under70, income: num('kz-inc'), defer: num('kz-defer') });
    var rows = [['Базовое пособие', r.base]];
    if (r.age) rows.push(['Надбавка с 80 лет', r.age]);
    rows.push(['Надбавка за стаж (' + r.vetekPct + '%)', r.vetek]);
    if (r.defer) rows.push(['Надбавка за отсрочку', r.defer]);
    if (r.spouse) rows.push(['Надбавка на супруга', r.spouse]);
    if (r.kids) rows.push(['Надбавка на детей', r.kids]);
    $('kz-rows').innerHTML = rows.map(function (x) { return '<tr><th scope="row">' + x[0] + '</th><td>' + sh(x[1]) + '</td></tr>'; }).join('');
    $('kz-full').textContent = sh(r.full);
    $('kz-total').textContent = sh(r.total);
    var n = $('kz-note');
    if (r.status === 'none') n.textContent = 'Доход от работы ' + sh(num('kz-inc')) + ' и выше (свыше ' + sh(r.th[1]) + ') до 70 лет: пособие не выплачивается. Его можно отсрочить и получить надбавку за отсрочку, а с 70 лет платят независимо от дохода.';
    else if (r.status === 'part') n.textContent = 'Частичное пособие: доход от работы выше ' + sh(r.th[0]) + ', поэтому из полного пособия вычитают 60% разницы.';
    else n.textContent = under70 ? 'Доход от работы ниже ' + sh(r.th[0]) + ', поэтому пособие выплачивается полностью.' : 'С 70 лет пособие выплачивается полностью независимо от дохода.';
    summary = 'Ориентировочное пособие по старости: ' + sh(r.total) + ' в месяц (по калькулятору пособия по старости 2026 из проекта инструментов Гилада Рахамима)';
    if (!sent && root.toolUsed) { sent = true; root.toolUsed('kesef_kitzbat_zikna', { action: 'calc' }); }
    try { localStorage.setItem(KEY, JSON.stringify(['kz-status', 'kz-kids', 'kz-age', 'kz-years', 'kz-defer', 'kz-inc'].map(function (i) { return $(i).value; }))); } catch (e) {}
  }
  try { var s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s) ['kz-status', 'kz-kids', 'kz-age', 'kz-years', 'kz-defer', 'kz-inc'].forEach(function (i, k) { if (s[k] != null) $(i).value = s[k]; }); } catch (e) {}
  ['kz-status', 'kz-kids', 'kz-age', 'kz-years', 'kz-defer', 'kz-inc'].forEach(function (i) { $(i).addEventListener('input', run); $(i).addEventListener('change', run); });
  $('kz-copy').addEventListener('click', function () {
    try { navigator.clipboard.writeText(summary); $('kz-copied').textContent = 'Скопировано'; } catch (e) { $('kz-copied').textContent = summary; }
  });
  run();
})(this);
