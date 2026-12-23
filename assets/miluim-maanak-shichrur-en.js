/* מחשבון מענק שחרור ופיקדון אישי - הערכה בלבד. הכול מחושב בדפדפן, שום נתון לא נשלח.
   מקור: האגף לחיילים משוחררים ומילואים, משרד הביטחון (hachvana.mod.gov.il), דפי "מענק שחרור" ו"פיקדון אישי עד 5 שנים",
   הסכומים מעודכנים לאוקטובר 2026, נבדק 3.12.2026. עדכון = החלפת הקבועים בראש הקובץ. */
(function (root) {
  /* ש"ח לכל חודש שירות בפועל: [מענק, פיקדון] */
  var RATES = { lochem: [687.61, 994.41], tomech: [572.60, 828.67], acher: [457.58, 662.94],
                beinaim: [343.80, 497.27], mefutzal: [228.79, 331.51] };
  var ORDER = ['lochem', 'tomech', 'acher', 'beinaim', 'mefutzal'];
  var CAP = { m: 32, f: 24 };     /* הפיקדון: עד 32 חודשים לחייל ו-24 לחיילת */
  var MIN_MONTHS = 12;            /* זכאות: 12 חודשי שירות לפחות (או שחרור מטעמי בריאות) */
  /* o: {months:{lochem,...}, sex:'m'|'f', medical} */
  function calc(o) {
    var mo = o.months || {}, total = 0, grant = 0, dep = 0;
    ORDER.forEach(function (k) { total += Math.max(0, +mo[k] || 0); });
    if (!total) return null;
    var cap = CAP[o.sex === 'f' ? 'f' : 'm'], scale = total > cap ? cap / total : 1;
    ORDER.forEach(function (k) { var m = Math.max(0, +mo[k] || 0); grant += m * RATES[k][0]; dep += m * scale * RATES[k][1]; });
    var eligible = total >= MIN_MONTHS || !!o.medical;
    return { months: total, grant: eligible ? grant : 0, deposit: eligible ? dep : 0, eligible: eligible,
             capped: scale < 1, cap: cap, total: eligible ? grant + dep : 0 };
  }
  var api = { calc: calc, RATES: RATES, CAP: CAP };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.MiluimMaanak = api;
  var doc = root.document;
  if (!doc.getElementById('ms-tool')) return;
  function $(i) { return doc.getElementById(i); }
  function num(i) { var v = parseFloat(String($(i).value).replace(/[,\s]/g, '')); return isFinite(v) && v >= 0 ? v : 0; }
  function sh(v) { return '₪' + (Math.round(v * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); }
  var KEY = 'kelim_maanak_shichrur', IDS = ['ms-sex', 'ms-lochem', 'ms-tomech', 'ms-acher', 'ms-beinaim', 'ms-mefutzal'], sent = false, summary = '';
  function run() {
    var months = {}; ORDER.forEach(function (k) { months[k] = num('ms-' + k); });
    var r = calc({ months: months, sex: $('ms-sex').value, medical: $('ms-med').checked }), w = $('ms-warn');
    if (!r) { $('ms-out').hidden = true; w.hidden = true; return; }
    $('ms-out').hidden = false;
    $('ms-grant').textContent = sh(r.grant); $('ms-dep').textContent = sh(r.deposit); $('ms-total').textContent = sh(r.total);
    $('ms-months').textContent = r.months.toLocaleString('en-US');
    var msg = '';
    if (!r.eligible) msg = 'Less than 12 months of service: no entitlement to the grant or deposit, unless you were discharged for health reasons (then tick the box).';
    else if (r.capped) msg = 'The deposit is paid for up to ' + r.cap + ' months of service, so it was calculated for ' + r.cap + ' months out of ' + r.months + '. The grant was calculated on all the months; it is worth checking in your personal area.';
    w.textContent = msg; w.hidden = !msg;
    summary = 'Discharge grant: ' + sh(r.grant) + ', personal deposit: ' + sh(r.deposit) + ' (estimate, from the discharge grant calculator in Gilad Rachamim’s tools)';
    if (!sent && root.toolUsed) { sent = true; root.toolUsed('miluim_maanak_shichrur', { action: 'calc' }); }
    try { localStorage.setItem(KEY, JSON.stringify(IDS.map(function (i) { return $(i).value; }))); } catch (e) {}
  }
  try { var s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s) IDS.forEach(function (i, k) { if (s[k] != null) $(i).value = s[k]; }); } catch (e) {}
  IDS.concat(['ms-med']).forEach(function (i) { $(i).addEventListener('input', run); $(i).addEventListener('change', run); });
  $('ms-copy').addEventListener('click', function () {
    try { navigator.clipboard.writeText(summary); $('ms-copied').textContent = 'Copied'; } catch (e) { $('ms-copied').textContent = summary; }
  });
  run();
})(this);
